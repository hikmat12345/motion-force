import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export type StorySource =
  | 'asmr'
  | 'remix'
  | 'talking-things'
  | 'dancing-animals'
  | 'long-form';

export type StoryStatus =
  | 'draft'
  | 'generating'
  | 'completed'
  | 'failed';

@Entity('stories')
export class Story {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column()
  title: string;

  @Column({ type: 'varchar' })
  source: StorySource;

  @Column({ type: 'varchar', default: 'draft' })
  status: StoryStatus;

  @Column({ name: 'aspect_ratio', default: '9:16' })
  aspectRatio: string;

  @Column({ name: 'image_model', nullable: true })
  imageModel?: string;

  @Column({ name: 'video_model', nullable: true })
  videoModel?: string;

  @Column({ nullable: true })
  style?: string;

  @Column({ name: 'video_url', nullable: true })
  videoUrl?: string;

  @Column({ name: 'thumbnail_url', nullable: true })
  thumbnailUrl?: string;

  @Column({ name: 'shot_count', default: 0 })
  shotCount: number;

  @Column({ name: 'completed_shots', default: 0 })
  completedShots: number;

  /** JSON field: array of ShotData objects */
  @Column({ name: 'generation_data', type: 'json', nullable: true })
  generationData?: Record<string, unknown>;

  @Column({ name: 'error_message', nullable: true })
  errorMessage?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
