import {
  Injectable,
  PaymentRequiredException,
  NotFoundException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import {
  IMAGE_MODEL_PRICING,
  VIDEO_MODEL_PRICING,
  AUDIO_PRICING,
  TOOL_PRICING,
  PLANS,
  imageCredits,
  videoCredits,
  ttsCredits,
  usdToCredits,
} from '../../common/constants/pricing.constants';

@Injectable()
export class CreditsService {
  constructor(private readonly usersService: UsersService) {}

  async getBalance(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    return {
      creditsRemaining: user.creditsRemaining,
      creditsMonthly: user.creditsMonthly,
      planName: user.planName,
    };
  }

  async checkAndDeduct(
    userId: string,
    requiredCredits: number,
    reason: string,
  ): Promise<void> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    if (user.creditsRemaining < requiredCredits) {
      throw new PaymentRequiredException(
        `Insufficient credits. Required: ${requiredCredits}, Available: ${user.creditsRemaining}`,
      );
    }

    await this.usersService.deductCredits(userId, requiredCredits);
  }

  async deduct(userId: string, amount: number, reason: string) {
    await this.checkAndDeduct(userId, amount, reason);
    return this.getBalance(userId);
  }

  async refund(userId: string, amount: number): Promise<void> {
    await this.usersService.addCredits(userId, amount);
  }

  // ─── Cost Calculators ─────────────────────────────────────────────────────

  calculateImageCost(model: string, resolutionMultiplier = 1): number {
    return imageCredits(model, resolutionMultiplier);
  }

  calculateVideoCost(model: string, durationSeconds: number): number {
    return videoCredits(model, durationSeconds);
  }

  calculateTtsCost(charCount: number): number {
    return ttsCredits(charCount);
  }

  calculateMusicCost(): number {
    return usdToCredits(AUDIO_PRICING.MUSIC_PER_GENERATION_USD);
  }

  calculateSfxCost(): number {
    return usdToCredits(AUDIO_PRICING.SFX_PER_GENERATION_USD);
  }

  calculateUpscaleCost(scale: '2x' | '4x'): number {
    const usd = scale === '4x' ? TOOL_PRICING.UPSCALE_4X_USD : TOOL_PRICING.UPSCALE_2X_USD;
    return usdToCredits(usd);
  }

  // ─── Pricing Info (for frontend display) ─────────────────────────────────

  getPricingInfo() {
    return {
      images: Object.entries(IMAGE_MODEL_PRICING).map(([id, p]) => ({
        model: id,
        label: p.label,
        credits: imageCredits(id),
      })),
      videos: Object.entries(VIDEO_MODEL_PRICING).map(([id, p]) => ({
        model: id,
        label: p.label,
        creditsPerSecond: usdToCredits(p.usdPerSecond),
      })),
      audio: {
        ttsPerChar: Math.ceil(AUDIO_PRICING.TTS_PER_CHAR_USD * 87),
        musicPerGeneration: usdToCredits(AUDIO_PRICING.MUSIC_PER_GENERATION_USD),
        sfxPerGeneration: usdToCredits(AUDIO_PRICING.SFX_PER_GENERATION_USD),
        voiceClone: usdToCredits(AUDIO_PRICING.VOICE_CLONE_USD),
      },
      tools: {
        upscale2x: usdToCredits(TOOL_PRICING.UPSCALE_2X_USD),
        upscale4x: usdToCredits(TOOL_PRICING.UPSCALE_4X_USD),
        watermarkRemove: usdToCredits(TOOL_PRICING.WATERMARK_REMOVE_USD),
      },
      plans: PLANS,
    };
  }
}
