import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandKit } from './brand-kit.entity';
import { BrandKitService } from './brand-kit.service';
import { BrandKitController } from './brand-kit.controller';

@Module({
  imports: [TypeOrmModule.forFeature([BrandKit])],
  controllers: [BrandKitController],
  providers: [BrandKitService],
  exports: [BrandKitService],
})
export class BrandKitModule {}
