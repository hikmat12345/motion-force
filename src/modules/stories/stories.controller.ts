import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { StoriesService } from './stories.service';
import { CreateStoryDto, GenerateStoryDto } from './dto/create-story.dto';

@Controller('stories')
@UseGuards(JwtAuthGuard)
export class StoriesController {
  constructor(private readonly storiesService: StoriesService) {}

  @Post()
  create(@CurrentUser() user: JwtPayload, @Body() dto: CreateStoryDto) {
    return this.storiesService.create(user.sub, dto);
  }

  @Post(':id/generate')
  startGeneration(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.storiesService.startGeneration(user.sub, id);
  }

  @Get()
  findAll(@CurrentUser() user: JwtPayload) {
    return this.storiesService.findAllByUser(user.sub);
  }

  @Get(':id')
  findOne(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.storiesService.findOne(user.sub, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.storiesService.delete(user.sub, id);
  }
}
