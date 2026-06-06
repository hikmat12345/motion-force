/**
 * MotionForce Credit Pricing Constants
 * 1 credit ≈ $0.0115 USD
 * Conversion: 1 USD = ~87 credits
 */

export const USD_TO_CREDITS = 87;

// ─── Image Generation ────────────────────────────────────────────────────────

export const IMAGE_MODEL_PRICING: Record<string, { usd: number; label: string }> = {
  'flux-pro': { usd: 1.495, label: 'Flux Pro' },
  'imagen4': { usd: 0.966, label: 'Imagen 4' },
  'seedream': { usd: 0.725, label: 'Seedream 4.5' },
  'nano-banana-pro': { usd: 1.242, label: 'Nano Banana Pro' },
};

// ─── Video Generation ─────────────────────────────────────────────────────────

export const VIDEO_MODEL_PRICING: Record<string, { usdPerSecond: number; label: string }> = {
  'sora-2': { usdPerSecond: 0.19, label: 'Sora 2' },
  'kling-3.0': { usdPerSecond: 1.38, label: 'Kling 3.0 Pro' },
  'veo-3.1-fast': { usdPerSecond: 0.285, label: 'VEO 3.1 Fast' },
  'veo-3.1-quality': { usdPerSecond: 0.76, label: 'VEO 3.1 Quality' },
};

// ─── Audio ────────────────────────────────────────────────────────────────────

export const AUDIO_PRICING = {
  TTS_PER_CHAR_USD: 0.001656,       // ElevenLabs TTS
  MUSIC_PER_GENERATION_USD: 1.656,  // Suno music generation (~144 credits)
  SFX_PER_GENERATION_USD: 0.345,    // ElevenLabs SFX
  VOICE_CLONE_USD: 3.45,            // Voice cloning setup
  VOICE_ISOLATOR_USD: 0.69,         // Voice isolation per minute
};

// ─── Content Tools ────────────────────────────────────────────────────────────

export const TOOL_PRICING = {
  UPSCALE_2X_USD: 0.345,
  UPSCALE_4X_USD: 0.69,
  WATERMARK_REMOVE_USD: 0.345,
};

// ─── Render Credits (flat credit costs) ──────────────────────────────────────

export const RENDER_CREDITS = {
  STANDARD_RENDER: 10,      // Template render < 60s
  LONG_RENDER: 50,          // Template render 1–5 min
  AI_SCRIPT: 20,            // AI script generation
  VIRAL_CLIP: 30,           // Per viral clip extracted
  CAPTION_BAKE: 15,         // Caption bake-in per video
  AVATAR_PER_MIN: 100,      // Avatar video per minute
  BROLL_SCENE: 25,          // B-roll per scene
  AI_THUMBNAIL: 15,         // AI thumbnail generation
  FINANCE_RENDER: 20,       // Finance/chart data video
};

// ─── Plans ────────────────────────────────────────────────────────────────────

export type PlanName = 'free' | 'creator' | 'pro' | 'agency';

export const PLANS: Record<
  PlanName,
  { creditsMonthly: number; priceUsd: number; label: string; unlimited?: boolean }
> = {
  free:    { creditsMonthly: 100,   priceUsd: 0,   label: 'Free' },
  creator: { creditsMonthly: 1000,  priceUsd: 29,  label: 'Creator' },
  pro:     { creditsMonthly: 5000,  priceUsd: 79,  label: 'Pro' },
  agency:  { creditsMonthly: 999999, priceUsd: 199, label: 'Agency', unlimited: true },
};

export const PLAN_LIMITS: Record<
  PlanName,
  {
    concurrentRenders: number;
    maxResolution: string;
    priorityQueue: boolean;
    apiAccess: boolean;
    whiteLabelOutput: boolean;
    teamSeats: number;
  }
> = {
  free: {
    concurrentRenders: 1,
    maxResolution: '1080p',
    priorityQueue: false,
    apiAccess: false,
    whiteLabelOutput: false,
    teamSeats: 1,
  },
  creator: {
    concurrentRenders: 3,
    maxResolution: '1080p',
    priorityQueue: false,
    apiAccess: false,
    whiteLabelOutput: false,
    teamSeats: 1,
  },
  pro: {
    concurrentRenders: 10,
    maxResolution: '4K',
    priorityQueue: true,
    apiAccess: false,
    whiteLabelOutput: true,
    teamSeats: 3,
  },
  agency: {
    concurrentRenders: 50,
    maxResolution: '4K',
    priorityQueue: true,
    apiAccess: true,
    whiteLabelOutput: true,
    teamSeats: 10,
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function usdToCredits(usd: number): number {
  return Math.ceil(usd * USD_TO_CREDITS);
}

export function imageCredits(model: string, resolutionMultiplier = 1): number {
  const pricing = IMAGE_MODEL_PRICING[model];
  if (!pricing) return 100;
  return usdToCredits(pricing.usd * resolutionMultiplier);
}

export function videoCredits(model: string, durationSeconds: number): number {
  const pricing = VIDEO_MODEL_PRICING[model];
  if (!pricing) return 200;
  return usdToCredits(pricing.usdPerSecond * durationSeconds);
}

export function ttsCredits(charCount: number): number {
  return usdToCredits(charCount * AUDIO_PRICING.TTS_PER_CHAR_USD);
}
