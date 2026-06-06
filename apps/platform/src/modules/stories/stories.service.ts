import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Story } from './entities/story.entity';
import { CreateStoryDto } from './dto/create-story.dto';
import { StoryGenerationService } from './orchestration/story-generation.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class StoriesService {
  constructor(
    @InjectRepository(Story)
    private readonly storyRepository: Repository<Story>,
    private readonly generationService: StoryGenerationService,
  ) {}

  async create(userId: string, dto: CreateStoryDto): Promise<Story> {
    const shots = (dto.shots ?? []).map((s, i) => ({
      id: uuidv4(),
      number: s.number ?? i + 1,
      imagePrompt: s.imagePrompt,
      videoPrompt: s.videoPrompt,
      status: 'pending' as const,
    }));

    const story = this.storyRepository.create({
      userId,
      title: dto.title,
      source: dto.source,
      aspectRatio: dto.aspectRatio ?? '9:16',
      imageModel: dto.imageModel,
      videoModel: dto.videoModel,
      style: dto.style,
      shotCount: shots.length,
      completedShots: 0,
      status: 'draft',
      generationData: { shots },
    });

    return this.storyRepository.save(story);
  }

  async startGeneration(userId: string, storyId: string): Promise<{ message: string }> {
    const story = await this.findOne(userId, storyId);
    if (story.status !== 'draft') {
      return { message: 'Generation already started or completed' };
    }

    await this.generationService.startGeneration(storyId);
    return { message: 'Generation started' };
  }

  async findAllByUser(userId: string): Promise<Story[]> {
    return this.storyRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(userId: string, storyId: string): Promise<Story> {
    const story = await this.storyRepository.findOneBy({ id: storyId });
    if (!story) throw new NotFoundException('Story not found');
    if (story.userId !== userId) throw new ForbiddenException();
    return story;
  }

  async delete(userId: string, storyId: string): Promise<void> {
    const story = await this.findOne(userId, storyId);
    await this.storyRepository.remove(story);
  }
}
