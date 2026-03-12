import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';

export interface CreateUserData {
  email: string;
  name: string;
  passwordHash: string;
  role: string;
  planName: string;
  creditsRemaining: number;
  creditsMonthly: number;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(data: CreateUserData): Promise<User> {
    const user = this.userRepository.create(data as Partial<User>);
    return this.userRepository.save(user);
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOneBy({ id });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOneBy({ email });
  }

  async findByStripeCustomerId(customerId: string): Promise<User | null> {
    return this.userRepository.findOneBy({ stripeCustomerId: customerId });
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<User> {
    const user = await this.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    Object.assign(user, dto);
    return this.userRepository.save(user);
  }

  async updateSubscription(
    userId: string,
    data: Partial<Pick<User, 'planName' | 'creditsMonthly' | 'creditsRemaining' | 'stripeCustomerId' | 'stripeSubscriptionId' | 'subscriptionStatus' | 'subscriptionEnd'>>,
  ): Promise<User> {
    const user = await this.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    Object.assign(user, data);
    return this.userRepository.save(user);
  }

  async deductCredits(userId: string, amount: number): Promise<{ creditsRemaining: number }> {
    const user = await this.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    user.creditsRemaining = Math.max(0, user.creditsRemaining - amount);
    await this.userRepository.save(user);

    return { creditsRemaining: user.creditsRemaining };
  }

  async addCredits(userId: string, amount: number): Promise<{ creditsRemaining: number }> {
    const user = await this.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    user.creditsRemaining += amount;
    await this.userRepository.save(user);

    return { creditsRemaining: user.creditsRemaining };
  }

  async resetMonthlyCredits(userId: string): Promise<void> {
    const user = await this.findById(userId);
    if (!user) return;

    user.creditsRemaining = user.creditsMonthly;
    user.creditsResetAt = new Date();
    await this.userRepository.save(user);
  }
}
