import { Controller, Post, Get, Body } from '@nestjs/common';
import { CaptionEngineService } from './caption-engine.service';
import { AddCaptionsDto } from './dto/add-captions.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('captions')
export class CaptionEngineController {
  constructor(private readonly captionEngineService: CaptionEngineService) {}

  /** List all available caption styles */
  @Get('styles')
  getStyles() {
    return { styles: this.captionEngineService.getStyles() };
  }

  /** Add animated captions to a video */
  @Post()
  addCaptions(@CurrentUser() user: JwtPayload, @Body() dto: AddCaptionsDto) {
    return this.captionEngineService.addCaptions(user.sub, dto);
  }
}
