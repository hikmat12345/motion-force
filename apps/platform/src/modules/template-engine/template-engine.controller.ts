import { Controller, Post, Get, Body } from '@nestjs/common';
import { TemplateEngineService } from './template-engine.service';
import { DispatchRenderDto } from './dto/dispatch-render.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('templates')
export class TemplateEngineController {
  constructor(private readonly templateEngineService: TemplateEngineService) {}

  /** List all available Remotion compositions */
  @Get('compositions')
  listCompositions() {
    return { compositions: this.templateEngineService.listCompositions() };
  }

  /** Dispatch a render job from a template */
  @Post('render')
  dispatch(@CurrentUser() user: JwtPayload, @Body() dto: DispatchRenderDto) {
    return this.templateEngineService.dispatch(user.sub, dto);
  }
}
