import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BrandKit } from './brand-kit.entity';
import { UpsertBrandKitDto } from './dto/upsert-brand-kit.dto';

@Injectable()
export class BrandKitService {
  constructor(
    @InjectRepository(BrandKit)
    private readonly repo: Repository<BrandKit>,
  ) {}

  async getOrCreate(userId: string): Promise<BrandKit> {
    let kit = await this.repo.findOne({ where: { userId } });
    if (!kit) {
      kit = this.repo.create({ userId });
      await this.repo.save(kit);
    }
    return kit;
  }

  async upsert(userId: string, dto: UpsertBrandKitDto): Promise<BrandKit> {
    let kit = await this.repo.findOne({ where: { userId } });
    if (!kit) {
      kit = this.repo.create({ userId });
    }
    Object.assign(kit, dto);
    return this.repo.save(kit);
  }

  /**
   * Merges brand kit props into a render payload.
   * Called by the template-engine / render-queue when applyBrandKit=true.
   */
  async mergeIntoPayload(
    userId: string,
    payload: Record<string, any>,
  ): Promise<Record<string, any>> {
    const kit = await this.repo.findOne({ where: { userId } });
    if (!kit) return payload;

    return {
      ...payload,
      __brandKit: {
        logoUrl: kit.logoUrl,
        primaryColor: kit.primaryColor,
        secondaryColor: kit.secondaryColor,
        accentColor: kit.accentColor,
        fontFamily: kit.fontFamily,
        introUrl: kit.introUrl,
        outroUrl: kit.outroUrl,
        watermarkUrl: kit.watermarkUrl,
        watermarkPosition: kit.watermarkPosition,
        watermarkOpacity: kit.watermarkOpacity,
      },
    };
  }
}
