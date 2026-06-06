import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { RenderQueueService } from './render-queue.service';
import { CreateRenderJobDto } from './dto/create-render-job.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('render')
export class RenderQueueController {
  constructor(private readonly renderQueueService: RenderQueueService) {}

  /** Submit a new render job */
  @Post()
  create(@CurrentUser() user: JwtPayload, @Body() dto: CreateRenderJobDto) {
    return this.renderQueueService.create(user.sub, dto);
  }

  /** List all render jobs for the current user */
  @Get()
  findAll(@CurrentUser() user: JwtPayload) {
    return this.renderQueueService.findAllByUser(user.sub);
  }

  /** Get a single render job */
  @Get(':id')
  findOne(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.renderQueueService.findOne(user.sub, id);
  }

  /** Cancel a queued or rendering job */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  cancel(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.renderQueueService.cancel(user.sub, id);
  }
}
