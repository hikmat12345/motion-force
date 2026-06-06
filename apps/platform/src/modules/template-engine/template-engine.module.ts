import { Module } from '@nestjs/common';
import { TemplateEngineService } from './template-engine.service';
import { TemplateEngineController } from './template-engine.controller';
import { RenderQueueModule } from '../render-queue/render-queue.module';

@Module({
  imports: [RenderQueueModule],
  controllers: [TemplateEngineController],
  providers: [TemplateEngineService],
  exports: [TemplateEngineService],
})
export class TemplateEngineModule {}
