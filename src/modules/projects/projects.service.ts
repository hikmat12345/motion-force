import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectItem } from './entities/project-item.entity';

export interface CreateProjectItemData {
  userId: string;
  mode: ProjectItem['mode'];
  model: string;
  prompt: string;
  url: string;
  thumbnailUrl?: string;
  aspectRatio?: string;
  resolution?: string;
  durationMs?: number;
}

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(ProjectItem)
    private readonly itemRepository: Repository<ProjectItem>,
  ) {}

  async create(data: CreateProjectItemData): Promise<ProjectItem> {
    const item = this.itemRepository.create(data);
    return this.itemRepository.save(item);
  }

  async findAllByUser(
    userId: string,
    options?: { mode?: string; isFavorite?: boolean; page?: number; limit?: number },
  ): Promise<{ items: ProjectItem[]; total: number }> {
    const page = options?.page ?? 1;
    const limit = Math.min(options?.limit ?? 20, 100);

    const qb = this.itemRepository.createQueryBuilder('item')
      .where('item.userId = :userId', { userId })
      .orderBy('item.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (options?.mode) {
      qb.andWhere('item.mode = :mode', { mode: options.mode });
    }
    if (options?.isFavorite !== undefined) {
      qb.andWhere('item.isFavorite = :fav', { fav: options.isFavorite });
    }

    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  async findOne(userId: string, itemId: string): Promise<ProjectItem> {
    const item = await this.itemRepository.findOneBy({ id: itemId });
    if (!item) throw new NotFoundException('Item not found');
    if (item.userId !== userId) throw new ForbiddenException();
    return item;
  }

  async toggleFavorite(userId: string, itemId: string): Promise<ProjectItem> {
    const item = await this.findOne(userId, itemId);
    item.isFavorite = !item.isFavorite;
    return this.itemRepository.save(item);
  }

  async delete(userId: string, itemId: string): Promise<void> {
    const item = await this.findOne(userId, itemId);
    await this.itemRepository.remove(item);
  }
}
