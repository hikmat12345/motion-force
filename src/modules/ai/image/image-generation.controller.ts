import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  UseGuards,
  PaymentRequiredException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../../common/interfaces/jwt-payload.interface';
import { ImageGenerationService } from './image-generation.service';
import { CreditsService } from '../../credits/credits.service';
import { GenerateImageDto } from './dto/generate-image.dto';

@Controller('ai/image')
@UseGuards(JwtAuthGuard)
export class ImageGenerationController {
  constructor(
    private readonly imageService: ImageGenerationService,
    private readonly creditsService: CreditsService,
  ) {}

  @Post('generate')
  async generate(
    @CurrentUser() user: JwtPayload,
    @Body() dto: GenerateImageDto,
  ) {
    const multiplier = this.imageService.getResolutionMultiplier(dto.resolution);
    const cost = this.creditsService.calculateImageCost(dto.model, multiplier);

    await this.creditsService.checkAndDeduct(user.sub, cost, `image:${dto.model}`);

    try {
      return await this.imageService.generateImage(dto);
    } catch (err) {
      // Refund on failure
      await this.creditsService.refund(user.sub, cost);
      throw err;
    }
  }

  @Get('status')
  async getStatus(
    @Query('model') model: string,
    @Query('taskId') taskId: string,
  ) {
    return this.imageService.getStatus(model as any, taskId);
  }
}
