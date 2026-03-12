import { Injectable, InternalServerErrorException, NotFoundException, BadRequestException } from '@nestjs/common';
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition, RenderMediaOnProgress } from "@remotion/renderer";
import { renderMediaOnLambda, getRenderProgress, AwsRegion } from "@remotion/lambda/client";
import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { LAMBDA_CONFIG, REGION, SITE_NAME } from '../../common/constants/remotion.constants';

@Injectable()
export class RenderingService {
    private readonly videosDir = path.join(process.cwd(), 'public', 'rendered-videos');
    private readonly remotionEntry = path.join(process.cwd(), 'remotion', 'index.ts');

    // SSR state tracking
    private renderProgress = new Map<string, number>();
    private renderStatus = new Map<string, "rendering" | "done" | "error">();
    private renderErrors = new Map<string, string>();
    private renderUrls = new Map<string, string>();
    private renderSizes = new Map<string, number>();

    constructor() {
        if (!fs.existsSync(this.videosDir)) {
            fs.mkdirSync(this.videosDir, { recursive: true });
        }
    }

    async startSsrRender(compositionId: string, inputProps: Record<string, any>) {
        const renderId = uuidv4();

        this.renderStatus.set(renderId, "rendering");
        this.renderProgress.set(renderId, 0);

        // Run rendering in background
        this.runSsrRender(renderId, compositionId, inputProps);

        return renderId;
    }

    private async runSsrRender(renderId: string, compositionId: string, inputProps: Record<string, any>) {
        try {
            console.log(`Starting SSR render ${renderId} for ${compositionId}`);

            // Bundle the Remotion project
            // Note: We expect the remotion project to be in /remotion directory of the backend
            if (!fs.existsSync(this.remotionEntry)) {
                throw new Error(`Remotion entry point not found at ${this.remotionEntry}`);
            }

            const bundleLocation = await bundle(this.remotionEntry, undefined, {
                webpackOverride: (config) => ({
                    ...config,
                    resolve: {
                        ...config.resolve,
                        fallback: {
                            ...config.resolve?.fallback,
                            "@remotion/compositor": false,
                        },
                    },
                }),
            });

            const composition = await selectComposition({
                serveUrl: bundleLocation,
                id: compositionId,
                inputProps,
            });

            const outputLocation = path.join(this.videosDir, `${renderId}.mp4`);

            await renderMedia({
                codec: "h264",
                composition,
                serveUrl: bundleLocation,
                outputLocation,
                inputProps,
                chromiumOptions: {
                    headless: true,
                },
                onProgress: ((progress) => {
                    this.renderProgress.set(renderId, progress.progress);
                }) as RenderMediaOnProgress,
            });

            const stats = fs.statSync(outputLocation);
            this.renderStatus.set(renderId, "done");
            this.renderProgress.set(renderId, 1);
            this.renderUrls.set(renderId, `/rendered-videos/${renderId}.mp4`);
            this.renderSizes.set(renderId, stats.size);

            console.log(`Render ${renderId} completed`);
        } catch (error) {
            console.error(`Render ${renderId} failed:`, error);
            this.renderStatus.set(renderId, "error");
            this.renderErrors.set(renderId, error.message);
        }
    }

    getSsrProgress(renderId: string) {
        if (!this.renderStatus.has(renderId)) {
            throw new NotFoundException(`No render found with ID: ${renderId}`);
        }

        return {
            renderId,
            progress: this.renderProgress.get(renderId) || 0,
            status: this.renderStatus.get(renderId),
            error: this.renderErrors.get(renderId),
            url: this.renderUrls.get(renderId),
            size: this.renderSizes.get(renderId),
        };
    }

    async startLambdaRender(compositionId: string, inputProps: Record<string, any>) {
        this.validateAwsCredentials();

        try {
            const result = await renderMediaOnLambda({
                codec: LAMBDA_CONFIG.CODEC,
                functionName: LAMBDA_CONFIG.FUNCTION_NAME,
                region: REGION as AwsRegion,
                serveUrl: SITE_NAME,
                composition: compositionId,
                inputProps,
                framesPerLambda: LAMBDA_CONFIG.FRAMES_PER_LAMBDA,
                downloadBehavior: {
                    type: "download",
                    fileName: "video.mp4",
                },
                maxRetries: LAMBDA_CONFIG.MAX_RETRIES,
            });

            return result;
        } catch (error) {
            console.error("Error in renderMediaOnLambda:", error);
            throw new InternalServerErrorException(error.message);
        }
    }

    async getLambdaProgress(renderId: string, bucketName: string) {
        this.validateAwsCredentials();

        try {
            const progress = await getRenderProgress({
                renderId,
                bucketName,
                region: REGION as AwsRegion,
            });

            return progress;
        } catch (error) {
            console.error("Error getting lambda progress:", error);
            throw new InternalServerErrorException(error.message);
        }
    }

    private validateAwsCredentials() {
        if (!process.env.AWS_ACCESS_KEY_ID && !process.env.REMOTION_AWS_ACCESS_KEY_ID) {
            throw new BadRequestException("AWS_ACCESS_KEY_ID is missing");
        }
        if (!process.env.AWS_SECRET_ACCESS_KEY && !process.env.REMOTION_AWS_SECRET_ACCESS_KEY) {
            throw new BadRequestException("AWS_SECRET_ACCESS_KEY is missing");
        }
    }
}
