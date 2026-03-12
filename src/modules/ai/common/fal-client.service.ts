import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { FAL_AI_QUEUE_URL } from '../../../common/constants/api.constants';

export interface FalQueueResponse {
  request_id: string;
  status: 'IN_QUEUE' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  response_url?: string;
}

export interface FalStatusResponse {
  status: 'IN_QUEUE' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  logs?: Array<{ message: string }>;
  output?: {
    images?: Array<{ url: string; width: number; height: number }>;
    video?: { url: string };
    audio?: { url: string };
  };
  error?: string;
}

@Injectable()
export class FalClientService {
  private readonly http: AxiosInstance;
  private readonly logger = new Logger(FalClientService.name);

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.getOrThrow<string>('FAL_AI_API_KEY');

    this.http = axios.create({
      baseURL: FAL_AI_QUEUE_URL,
      headers: {
        Authorization: `Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Submit a job to Fal.ai queue (async). Returns request_id for polling.
   */
  async submit(modelId: string, input: Record<string, unknown>): Promise<{ requestId: string }> {
    try {
      const response = await this.http.post<FalQueueResponse>(
        `/${modelId}`,
        { input },
      );
      return { requestId: response.data.request_id };
    } catch (error) {
      this.logger.error(`Fal.ai submit failed for ${modelId}: ${error.message}`);
      throw new InternalServerErrorException('AI generation failed to start');
    }
  }

  /**
   * Poll the status of a Fal.ai queued job.
   */
  async getStatus(modelId: string, requestId: string): Promise<FalStatusResponse> {
    try {
      const response = await this.http.get<FalStatusResponse>(
        `/${modelId}/requests/${requestId}/status`,
      );
      return response.data;
    } catch (error) {
      this.logger.error(`Fal.ai status check failed: ${error.message}`);
      throw new InternalServerErrorException('Failed to get generation status');
    }
  }

  /**
   * Get the final result of a completed Fal.ai job.
   */
  async getResult(modelId: string, requestId: string): Promise<FalStatusResponse> {
    try {
      const response = await this.http.get<FalStatusResponse>(
        `/${modelId}/requests/${requestId}`,
      );
      return response.data;
    } catch (error) {
      this.logger.error(`Fal.ai result fetch failed: ${error.message}`);
      throw new InternalServerErrorException('Failed to get generation result');
    }
  }
}
