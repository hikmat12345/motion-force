import { Module } from '@nestjs/common';
import { FinanceTemplatesService } from './finance-templates.service';
import { FinanceTemplatesController } from './finance-templates.controller';
import { RenderQueueModule } from '../render-queue/render-queue.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [RenderQueueModule, UsersModule],
  controllers: [FinanceTemplatesController],
  providers: [FinanceTemplatesService],
  exports: [FinanceTemplatesService],
})
export class FinanceTemplatesModule {}
