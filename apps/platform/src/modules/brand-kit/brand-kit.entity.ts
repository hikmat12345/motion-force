import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/entities/user.entity';

@Entity('brand_kits')
export class BrandKit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', unique: true })
  userId: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  /** S3 URL of the uploaded logo (PNG/SVG) */
  @Column({ name: 'logo_url', type: 'varchar', nullable: true })
  logoUrl: string | null;

  /** Primary brand color hex */
  @Column({ name: 'primary_color', type: 'varchar', length: 7, default: '#ffffff' })
  primaryColor: string;

  /** Secondary brand color hex */
  @Column({ name: 'secondary_color', type: 'varchar', length: 7, default: '#000000' })
  secondaryColor: string;

  /** Accent color hex */
  @Column({ name: 'accent_color', type: 'varchar', length: 7, default: '#6366f1' })
  accentColor: string;

  /** Font family name (must be registered in Remotion) */
  @Column({ name: 'font_family', type: 'varchar', default: 'Inter' })
  fontFamily: string;

  /** S3 URL of intro clip (mp4) */
  @Column({ name: 'intro_url', type: 'varchar', nullable: true })
  introUrl: string | null;

  /** S3 URL of outro clip (mp4) */
  @Column({ name: 'outro_url', type: 'varchar', nullable: true })
  outroUrl: string | null;

  /** S3 URL of watermark image */
  @Column({ name: 'watermark_url', type: 'varchar', nullable: true })
  watermarkUrl: string | null;

  /** Watermark position */
  @Column({
    name: 'watermark_position',
    type: 'varchar',
    default: 'bottom-right',
  })
  watermarkPosition: string;

  /** Watermark opacity 0–1 */
  @Column({
    name: 'watermark_opacity',
    type: 'float',
    default: 0.6,
  })
  watermarkOpacity: number;

  /** Auto-apply brand kit to all renders */
  @Column({ name: 'auto_apply', type: 'boolean', default: false })
  autoApply: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
