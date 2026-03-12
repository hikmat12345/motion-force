import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Story } from '../entities/story.entity';
import { ImageGenerationService } from '../../ai/image/image-generation.service';
import { VideoGenerationService } from '../../ai/video/video-generation.service';

export interface ShotData {
  id: string;
  number: number;
  imagePrompt: string;
  videoPrompt: string;
  imageUrl?: string;
  videoUrl?: string;
  status: 'pending' | 'generating_image' | 'generating_video' | 'completed' | 'failed';
  imageTaskId?: string;
  videoTaskId?: string;
}

@Injectable()
export class StoryGenerationService {
  private readonly logger = new Logger(StoryGenerationService.name);

  constructor(
    @InjectRepository(Story)
    private readonly storyRepository: Repository<Story>,
    private readonly imageService: ImageGenerationService,
    private readonly videoService: VideoGenerationService,
  ) {}

  /**
   * Start generating all shots in a story asynchronously.
   * Each shot: generate image → generate video from image.
   */
  async startGeneration(storyId: string): Promise<void> {
    const story = await this.storyRepository.findOneBy({ id: storyId });
    if (!story) throw new NotFoundException('Story not found');

    const shots: ShotData[] = (story.generationData?.shots as ShotData[]) ?? [];

    story.status = 'generating';
    await this.storyRepository.save(story);

    // Run shot generation in background (non-blocking)
    this.processShots(story, shots).catch((err) => {
      this.logger.error(`Story ${storyId} generation error: ${err.message}`);
    });
  }

  private async processShots(story: Story, shots: ShotData[]): Promise<void> {
    let completedCount = 0;

    for (const shot of shots) {
      try {
        shot.status = 'generating_image';
        await this.saveShots(story, shots);

        // 1. Generate image
        const imageResult = await this.imageService.generateImage({
          prompt: shot.imagePrompt,
          model: (story.imageModel as any) ?? 'imagen4',
          aspectRatio: story.aspectRatio as any,
        });
        shot.imageTaskId = imageResult.taskId;

        // 2. Poll image until done
        const imageUrl = await this.pollImage(story.imageModel ?? 'imagen4', imageResult.taskId);
        shot.imageUrl = imageUrl;
        shot.status = 'generating_video';
        await this.saveShots(story, shots);

        // 3. Generate video from image
        const videoResult = await this.videoService.generateVideo({
          prompt: shot.videoPrompt,
          model: (story.videoModel as any) ?? 'veo-3.1-fast',
          durationSeconds: 5,
          aspectRatio: story.aspectRatio as any,
          startImageUrl: imageUrl,
        });
        shot.videoTaskId = videoResult.taskId;

        // 4. Poll video until done
        const videoUrl = await this.pollVideo(story.videoModel ?? 'veo-3.1-fast', videoResult.taskId);
        shot.videoUrl = videoUrl;
        shot.status = 'completed';
        completedCount++;

        story.completedShots = completedCount;
        await this.saveShots(story, shots);
      } catch (err) {
        this.logger.warn(`Shot ${shot.number} failed for story ${story.id}: ${err.message}`);
        shot.status = 'failed';
        await this.saveShots(story, shots);
      }
    }

    const allDone = shots.every((s) => s.status === 'completed');
    story.status = allDone ? 'completed' : 'failed';
    story.errorMessage = allDone ? undefined : 'One or more shots failed to generate';
    await this.storyRepository.save(story);
  }

  private async pollImage(model: string, taskId: string, maxAttempts = 60): Promise<string> {
    for (let i = 0; i < maxAttempts; i++) {
      await this.sleep(5000);
      const result = await this.imageService.getStatus(model as any, taskId);
      if (result.status === 'completed' && result.imageUrl) return result.imageUrl;
      if (result.status === 'failed') throw new Error('Image generation failed');
    }
    throw new Error('Image generation timed out');
  }

  private async pollVideo(model: string, taskId: string, maxAttempts = 120): Promise<string> {
    for (let i = 0; i < maxAttempts; i++) {
      await this.sleep(5000);
      const result = await this.videoService.getStatus(model as any, taskId);
      if (result.status === 'completed' && result.videoUrl) return result.videoUrl;
      if (result.status === 'failed') throw new Error('Video generation failed');
    }
    throw new Error('Video generation timed out');
  }

  private async saveShots(story: Story, shots: ShotData[]): Promise<void> {
    story.generationData = { ...story.generationData, shots };
    await this.storyRepository.save(story);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
