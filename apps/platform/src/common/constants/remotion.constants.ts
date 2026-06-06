export const SITE_NAME = "sams-site";
export const LAMBDA_FUNCTION_NAME = "remotion-render-4-0-272-mem2048mb-disk2048mb-120sec";
export const REGION = "us-east-1";

export const LAMBDA_CONFIG = {
    FUNCTION_NAME: LAMBDA_FUNCTION_NAME,
    FRAMES_PER_LAMBDA: 100,
    MAX_RETRIES: 2,
    CODEC: "h264" as const,
} as const;
