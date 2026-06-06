import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { RenderJob, RenderJobStatus } from './render-job.entity';
import { CreateRenderJobDto } from './dto/create-render-job.dto';
import { UsersService } from '../users/users.service';
import { RENDER_CREDITS } from '../../common/constants/pricing.constants';

export const RENDER_QUEUE_NAME = 'render';

@Injectable()
export class RenderQueueService {
  constructor(
    @InjectRepository(RenderJob)
    private readonly repo: Repository<RenderJob>,
    @InjectQueue(RENDER_QUEUE_NAME)
    private readonly queue: Queue,
    private readonly usersService: UsersService,
  ) {}

  async create(userId: string, dto: CreateRenderJobDto): Promise<RenderJob> {
    const isLong = (dto.estimatedDurationS ?? 0) > 60;
    const credits = isLong ? RENDER_CREDITS.LONG_RENDER : RENDER_CREDITS.STANDARD_RENDER;

    await this.usersService.deductCredits(userId, credits);

    const job = this.repo.create({
      userId,
      status: 'queued',
      templateId: dto.templateId,
      payload: dto.payload,
      webhookUrl: dto.webhookUrl ?? null,
      estimatedDurationS: dto.estimatedDurationS ?? null,
      creditsCharged: credits,
    });
    await this.repo.save(job);

    // Enqueue BullMQ job
    const queueJob = await this.queue.add(
      'render',
      { jobId: job.id, templateId: dto.templateId, payload: dto.payload },
      { jobId: job.id, removeOnComplete: 500, removeOnFail: 500 },
    );

    job.queueJobId = String(queueJob.id);
    await this.repo.save(job);

    return job;
  }

  findAllByUser(userId: string): Promise<RenderJob[]> {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 100,
    });
  }

  async findOne(userId: string, jobId: string): Promise<RenderJob> {
    const job = await this.repo.findOne({ where: { id: jobId } });
    if (!job) throw new NotFoundException('Render job not found');
    if (job.userId !== userId) throw new ForbiddenException();
    return job;
  }

  async cancel(userId: string, jobId: string): Promise<RenderJob> {
    const job = await this.findOne(userId, jobId);
    if (!['queued', 'rendering'].includes(job.status)) {
      throw new ForbiddenException('Job cannot be cancelled in current state');
    }

    // Remove from BullMQ queue if still queued
    if (job.queueJobId) {
      const qJob = await this.queue.getJob(job.queueJobId);
      if (qJob) await qJob.remove();
    }

    job.status = 'cancelled';
    await this.repo.save(job);

    // Refund credits
    await this.usersService.addCredits(userId, job.creditsCharged);

    return job;
  }

  /** Called by the render worker to update job state */
  async updateStatus(
    jobId: string,
    status: RenderJobStatus,
    data: {
      outputUrl?: string;
      thumbnailUrl?: string;
      errorMessage?: string;
      progress?: number;
    } = {},
  ): Promise<void> {
    await this.repo.update(jobId, {
      status,
      ...(data.outputUrl && { outputUrl: data.outputUrl }),
      ...(data.thumbnailUrl && { thumbnailUrl: data.thumbnailUrl }),
      ...(data.errorMessage && { errorMessage: data.errorMessage }),
      ...(data.progress !== undefined && { progress: data.progress }),
    });
  }
}
