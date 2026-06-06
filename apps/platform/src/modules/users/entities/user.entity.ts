import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export type UserRole = 'user' | 'admin';
export type PlanName = 'free' | 'creator' | 'pro' | 'agency';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @Column({ name: 'password_hash' })
  passwordHash: string;

  @Column({ type: 'varchar', default: 'user' })
  role: UserRole;

  @Column({ name: 'avatar_url', nullable: true })
  avatarUrl?: string;

  // ─── Subscription & Credits ──────────────────────────────────────

  @Column({ name: 'plan_name', type: 'varchar', default: 'free' })
  planName: PlanName;

  @Column({ name: 'credits_remaining', type: 'int', default: 50 })
  creditsRemaining: number;

  @Column({ name: 'credits_monthly', type: 'int', default: 50 })
  creditsMonthly: number;

  @Column({ name: 'stripe_customer_id', nullable: true })
  stripeCustomerId?: string;

  @Column({ name: 'stripe_subscription_id', nullable: true })
  stripeSubscriptionId?: string;

  @Column({ name: 'subscription_status', type: 'varchar', default: 'inactive' })
  subscriptionStatus: 'active' | 'inactive' | 'canceled' | 'past_due';

  @Column({ name: 'subscription_end', type: 'timestamptz', nullable: true })
  subscriptionEnd?: Date;

  @Column({ name: 'credits_reset_at', type: 'timestamptz', nullable: true })
  creditsResetAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
