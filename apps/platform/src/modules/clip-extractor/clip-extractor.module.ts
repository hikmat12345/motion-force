import { Module } from '@nestjs/common';
import { ClipExtractorService } from './clip-extractor.service';
import { ClipExtractorController } from './clip-extractor.controller';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [UsersModule],
  controllers: [ClipExtractorController],
  providers: [ClipExtractorService],
  exports: [ClipExtractorService],
})
export class ClipExtractorModule {}
