import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { UsersService } from '../users/users.service';
import { PLANS, PlanName } from '../../common/constants/pricing.constants';

@Injectable()
export class SubscriptionsService {
  private readonly stripe: Stripe;
  private readonly logger = new Logger(SubscriptionsService.name);

  // Map plan names → Stripe price IDs (set in environment)
  private readonly priceIds: Record<PlanName, string | undefined>;

  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    this.stripe = new Stripe(
      this.configService.getOrThrow<string>('STRIPE_SECRET_KEY'),
      { apiVersion: '2025-02-24.acacia' },
    );

    this.priceIds = {
      free:    undefined,
      creator: this.configService.get('STRIPE_PRICE_CREATOR'),
      pro:     this.configService.get('STRIPE_PRICE_PRO'),
      agency:  this.configService.get('STRIPE_PRICE_AGENCY'),
    };
  }

  // ─── Checkout ─────────────────────────────────────────────────────────────

  async createCheckoutSession(
    userId: string,
    planName: PlanName,
    successUrl: string,
    cancelUrl: string,
  ): Promise<{ url: string }> {
    if (planName === 'free') throw new BadRequestException('Cannot checkout free plan');

    const priceId = this.priceIds[planName];
    if (!priceId) {
      throw new BadRequestException(`Stripe price not configured for plan: ${planName}`);
    }

    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    // Reuse existing customer or create new one
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await this.stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId },
      });
      customerId = customer.id;
      await this.usersService.updateSubscription(userId, { stripeCustomerId: customerId });
    }

    const session = await this.stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: { userId, planName },
    });

    return { url: session.url! };
  }

  async createTopUpCheckoutSession(
    userId: string,
    credits: number,
    successUrl: string,
    cancelUrl: string,
  ): Promise<{ url: string }> {
    const pricePerCredit = 0.012; // $0.012 per credit
    const amountCents = Math.round(credits * pricePerCredit * 100);

    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const session = await this.stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: user.stripeCustomerId ? undefined : user.email,
      customer: user.stripeCustomerId ?? undefined,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: `${credits} MotionForce Credits` },
            unit_amount: amountCents,
          },
          quantity: 1,
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: { userId, credits: credits.toString(), type: 'topup' },
    });

    return { url: session.url! };
  }

  async createCustomerPortal(userId: string, returnUrl: string): Promise<{ url: string }> {
    const user = await this.usersService.findById(userId);
    if (!user?.stripeCustomerId) throw new BadRequestException('No Stripe customer found');

    const portal = await this.stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: returnUrl,
    });

    return { url: portal.url };
  }

  // ─── Webhooks ─────────────────────────────────────────────────────────────

  constructEvent(payload: Buffer, signature: string): Stripe.Event {
    const secret = this.configService.getOrThrow<string>('STRIPE_WEBHOOK_SECRET');
    return this.stripe.webhooks.constructEvent(payload, signature, secret);
  }

  async handleWebhookEvent(event: Stripe.Event): Promise<void> {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdate(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await this.handleSubscriptionCanceled(event.data.object as Stripe.Subscription);
        break;

      case 'checkout.session.completed':
        await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      default:
        this.logger.debug(`Unhandled Stripe event: ${event.type}`);
    }
  }

  private async handleSubscriptionUpdate(subscription: Stripe.Subscription): Promise<void> {
    const user = await this.usersService.findByStripeCustomerId(subscription.customer as string);
    if (!user) return;

    const priceId = subscription.items.data[0]?.price.id;
    const planName = this.resolvePlanFromPriceId(priceId);

    await this.usersService.updateSubscription(user.id, {
      planName,
      creditsMonthly: PLANS[planName].creditsMonthly,
      stripeSubscriptionId: subscription.id,
      subscriptionStatus: subscription.status as any,
      subscriptionEnd: new Date(subscription.current_period_end * 1000),
    });
  }

  private async handleSubscriptionCanceled(subscription: Stripe.Subscription): Promise<void> {
    const user = await this.usersService.findByStripeCustomerId(subscription.customer as string);
    if (!user) return;

    await this.usersService.updateSubscription(user.id, {
      planName: 'free',
      creditsMonthly: PLANS.free.creditsMonthly,
      subscriptionStatus: 'canceled',
    });
  }

  private async handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
    if (session.metadata?.type === 'topup') {
      const userId = session.metadata.userId;
      const credits = parseInt(session.metadata.credits, 10);
      if (userId && credits > 0) {
        await this.usersService.addCredits(userId, credits);
      }
    }
  }

  private resolvePlanFromPriceId(priceId: string): PlanName {
    for (const [plan, id] of Object.entries(this.priceIds)) {
      if (id === priceId) return plan as PlanName;
    }
    return 'free';
  }
}
