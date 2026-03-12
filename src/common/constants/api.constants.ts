/**
 * External API configuration constants.
 * All values are read from environment variables at runtime.
 */

export const FAL_AI_BASE_URL = 'https://fal.run';
export const FAL_AI_QUEUE_URL = 'https://queue.fal.run';

export const FAL_AI_MODELS = {
  // Image
  FLUX_PRO: 'fal-ai/flux-pro',
  IMAGEN4: 'fal-ai/imagen4/preview',
  SEEDREAM: 'fal-ai/seedream-3',
  NANO_BANANA: 'fal-ai/gemini-flash-edit',

  // Video
  SORA_2: 'fal-ai/sora',
  KLING_PRO: 'fal-ai/kling-video/v2.1/pro/image-to-video',
  VEO_FAST: 'fal-ai/veo3/fast',
  VEO_QUALITY: 'fal-ai/veo3',
} as const;

export const ELEVENLABS_BASE_URL = 'https://api.elevenlabs.io/v1';

export const ELEVENLABS_VOICES = {
  SARAH: '21m00Tcm4TlvDq8ikWAM',
  ROGER: 'CwhRBWXzGAHq8TQ4Fs17',
  LAURA: 'FGY2WhTYpPnrIDTdsKH5',
  CHARLIE: 'IKne3meq5aSn9XLyUdCD',
  ALICE: 'Xb7hH8MSUJpSbSDYk0k2',
  JAMES: 'ZQe5CZNOzWyzPSCn5a3c',
} as const;

export const SUNO_BASE_URL = 'https://api.sunoapi.org/api/v1';

export const S3_BUCKET_PREFIX = 'motionforce';
