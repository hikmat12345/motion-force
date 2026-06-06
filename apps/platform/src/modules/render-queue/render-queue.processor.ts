import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { RenderQueueService, RENDER_QUEUE_NAME } from './render-queue.service';
import axios from 'axios';

interface RenderJobData {
  jobId: string;
  templateId: string;
  payload: Record<string, any>;
}

@Processor(RENDER_QUEUE_NAME)
export class RenderQueueProcessor extends WorkerHost {
  private readonly logger = new Logger(RenderQueueProcessor.name);

  constructor(private readonly renderQueueService: RenderQueueService) {
    super();
  }

  async process(job: Job<RenderJobData>): Promise<void> {
    const { jobId, templateId, payload } = job.data;
    this.logger.log(`Processing render job ${jobId} (template: ${templateId})`);

    try {
      await this.renderQueueService.updateStatus(jobId, 'rendering', { progress: 5 });

      // Delegate to Remotion Lambda render
      // The actual render is triggered via the existing rendering module
      const apiBase = process.env.INTERNAL_API_URL ?? 'http://localhost:3001';
      const response = await axios.post<{ outputUrl: string; thumbnailUrl?: string }>(
        `${apiBase}/internal/render/execute`,
        { templateId, payload },
        { timeout: 300_000 },
      );

      await this.renderQueueService.updateStatus(jobId, 'done', {
        outputUrl: response.data.outputUrl,
        thumbnailUrl: response.data.thumbnailUrl,
        progress: 100,
      });

      // Fire webhook if configured
      await this.fireWebhook(jobId, 'done', response.data.outputUrl);
    } catch (err: any) {
      this.logger.error(`Render job ${jobId} failed: ${err.message}`);
      await this.renderQueueService.updateStatus(jobId, 'failed', {
        errorMessage: err.message ?? 'Unknown render error',
        progress: 0,
      });
      await this.fireWebhook(jobId, 'failed');
      throw err; // re-throw so BullMQ marks job as failed
    }
  }

  private async fireWebhook(
    jobId: string,
    status: string,
    outputUrl?: string,
  ): Promise<void> {
    try {
      // Reload job to get webhookUrl
      const apiBase = process.env.INTERNAL_API_URL ?? 'http://localhost:3001';
      const jobResp = await axios.get<{ webhookUrl?: string }>(
        `${apiBase}/internal/render/job/${jobId}`,
      );
      const webhookUrl = jobResp.data?.webhookUrl;
      if (!webhookUrl) return;

      await axios.post(webhookUrl, { jobId, status, outputUrl }, { timeout: 10_000 });
    } catch {
      // Webhook delivery failure is non-fatal
    }
  }
}
