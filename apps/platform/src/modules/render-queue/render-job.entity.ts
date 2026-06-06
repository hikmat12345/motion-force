import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../users/entities/user.entity';

export type RenderJobStatus =
  | 'queued'
  | 'rendering'
  | 'done'
  | 'failed'
  | 'cancelled';

@Entity('render_jobs')
export class RenderJob {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  @Index()
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'varchar', length: 64 })
  @Index()
  status: RenderJobStatus;

  /** Template ID or job type label */
  @Column({ name: 'template_id', type: 'varchar', length: 128 })
  templateId: string;

  /** Full JSON payload passed to Remotion */
  @Column({ type: 'jsonb' })
  payload: Record<string, any>;

  /** Output video URL (S3 + CloudFront) once done */
  @Column({ name: 'output_url', type: 'varchar', nullable: true })
  outputUrl: string | null;

  /** Thumbnail URL generated after render */
  @Column({ name: 'thumbnail_url', type: 'varchar', nullable: true })
  thumbnailUrl: string | null;

  /** Human-readable error message on failure */
  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string | null;

  /** BullMQ / SQS job ID for cross-reference */
  @Column({ name: 'queue_job_id', type: 'varchar', nullable: true })
  queueJobId: string | null;

  /** Credits charged for this render */
  @Column({ name: 'credits_charged', type: 'int', default: 0 })
  creditsCharged: number;

  /** Estimated duration in seconds (set at queue time) */
  @Column({ name: 'estimated_duration_s', type: 'int', nullable: true })
  estimatedDurationS: number | null;

  /** Render progress 0–100 (updated by worker polling) */
  @Column({ type: 'int', default: 0 })
  progress: number;

  /** Webhook URL to notify when done */
  @Column({ name: 'webhook_url', type: 'varchar', nullable: true })
  webhookUrl: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
