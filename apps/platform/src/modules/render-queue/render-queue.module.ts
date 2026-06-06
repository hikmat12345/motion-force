import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { RenderJob } from './render-job.entity';
import { RenderQueueService, RENDER_QUEUE_NAME } from './render-queue.service';
import { RenderQueueController } from './render-queue.controller';
import { RenderQueueProcessor } from './render-queue.processor';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([RenderJob]),
    BullModule.registerQueue({ name: RENDER_QUEUE_NAME }),
    UsersModule,
  ],
  controllers: [RenderQueueController],
  providers: [RenderQueueService, RenderQueueProcessor],
  exports: [RenderQueueService],
})
export class RenderQueueModule {}
