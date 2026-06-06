import { IsString, IsOptional, IsIn, IsArray, ValidateNested, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { StorySource } from '../entities/story.entity';

export class ShotInputDto {
  @IsNumber()
  number: number;

  @IsString()
  imagePrompt: string;

  @IsString()
  videoPrompt: string;
}

export class CreateStoryDto {
  @IsString()
  title: string;

  @IsIn(['asmr', 'remix', 'talking-things', 'dancing-animals', 'long-form'])
  source: StorySource;

  @IsOptional()
  @IsIn(['9:16', '16:9', '1:1', '4:3'])
  aspectRatio?: string;

  @IsOptional()
  @IsString()
  imageModel?: string;

  @IsOptional()
  @IsString()
  videoModel?: string;

  @IsOptional()
  @IsString()
  style?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ShotInputDto)
  shots?: ShotInputDto[];
}

export class GenerateStoryDto {
  @IsString()
  storyId: string;
}
