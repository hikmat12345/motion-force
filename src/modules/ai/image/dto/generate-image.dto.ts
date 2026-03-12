import { IsString, IsOptional, IsIn, IsArray } from 'class-validator';

export type ImageModel = 'flux-pro' | 'imagen4' | 'seedream' | 'nano-banana-pro';
export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4' | '21:9' | '4:5' | '5:4' | '2:3' | '3:2';
export type ImageResolution = '1K' | '2K' | '4K';

export class GenerateImageDto {
  @IsString()
  prompt: string;

  @IsIn(['flux-pro', 'imagen4', 'seedream', 'nano-banana-pro'])
  model: ImageModel;

  @IsOptional()
  @IsIn(['1:1', '16:9', '9:16', '4:3', '3:4', '21:9', '4:5', '5:4', '2:3', '3:2'])
  aspectRatio?: AspectRatio;

  @IsOptional()
  @IsIn(['1K', '2K', '4K'])
  resolution?: ImageResolution;

  /** For image editing — provide source image URLs */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  imageUrls?: string[];
}
