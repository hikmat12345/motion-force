import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Story } from './entities/story.entity';
import { StoriesController } from './stories.controller';
import { StoriesService } from './stories.service';
import { StoryGenerationService } from './orchestration/story-generation.service';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [TypeOrmModule.forFeature([Story]), AiModule],
  controllers: [StoriesController],
  providers: [StoriesService, StoryGenerationService],
  exports: [StoriesService],
})
export class StoriesModule {}
