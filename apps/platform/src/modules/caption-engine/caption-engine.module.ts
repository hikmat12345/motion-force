import { Module } from '@nestjs/common';
import { CaptionEngineService } from './caption-engine.service';
import { CaptionEngineController } from './caption-engine.controller';
import { RenderQueueModule } from '../render-queue/render-queue.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [RenderQueueModule, UsersModule],
  controllers: [CaptionEngineController],
  providers: [CaptionEngineService],
  exports: [CaptionEngineService],
})
export class CaptionEngineModule {}
