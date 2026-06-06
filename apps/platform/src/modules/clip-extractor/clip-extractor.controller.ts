import { Controller, Post, Body } from '@nestjs/common';
import { ClipExtractorService } from './clip-extractor.service';
import { ExtractClipsDto } from './dto/extract-clips.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('clip-extractor')
export class ClipExtractorController {
  constructor(private readonly clipExtractorService: ClipExtractorService) {}

  @Post('extract')
  extract(@CurrentUser() user: JwtPayload, @Body() dto: ExtractClipsDto) {
    return this.clipExtractorService.extract(user.sub, dto);
  }
}
