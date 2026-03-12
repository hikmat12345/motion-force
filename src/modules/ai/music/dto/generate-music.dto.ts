import { IsString, IsOptional, IsBoolean, IsIn } from 'class-validator';

export class GenerateMusicDto {
  @IsOptional()
  @IsString()
  prompt?: string;

  /** Custom mode: provide style + title instead of just prompt */
  @IsOptional()
  @IsBoolean()
  customMode?: boolean;

  @IsOptional()
  @IsString()
  style?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsBoolean()
  instrumental?: boolean;

  @IsOptional()
  @IsIn(['male', 'female'])
  vocalGender?: 'male' | 'female';

  @IsOptional()
  @IsString()
  negativeTags?: string;
}
