import { Module } from '@nestjs/common';
import { FalClientService } from './common/fal-client.service';
import { ImageGenerationController } from './image/image-generation.controller';
import { ImageGenerationService } from './image/image-generation.service';
import { VideoGenerationController } from './video/video-generation.controller';
import { VideoGenerationService } from './video/video-generation.service';
import { MusicController } from './music/music.controller';
import { MusicService } from './music/music.service';
import { VoiceController } from './voice/voice.controller';
import { VoiceService } from './voice/voice.service';
import { CreditsModule } from '../credits/credits.module';

@Module({
  imports: [CreditsModule],
  controllers: [
    ImageGenerationController,
    VideoGenerationController,
    MusicController,
    VoiceController,
  ],
  providers: [
    FalClientService,
    ImageGenerationService,
    VideoGenerationService,
    MusicService,
    VoiceService,
  ],
  exports: [
    FalClientService,
    ImageGenerationService,
    VideoGenerationService,
    MusicService,
    VoiceService,
  ],
})
export class AiModule {}
