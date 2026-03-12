import { Module } from '@nestjs/common';
import { ContentToolsController } from './content-tools.controller';
import { ContentToolsService } from './content-tools.service';
import { CreditsModule } from '../credits/credits.module';

@Module({
  imports: [CreditsModule],
  controllers: [ContentToolsController],
  providers: [ContentToolsService],
})
export class ContentToolsModule {}
