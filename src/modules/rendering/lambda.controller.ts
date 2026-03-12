import { Controller, Post, Get, Body, Param, BadRequestException } from '@nestjs/common';
import { RenderingService } from './rendering.service';
import { RenderRequestDto } from './dto/render-request.dto';

@Controller('latest/lambda')
export class LambdaController {
    constructor(private readonly renderingService: RenderingService) { }

    @Post('render')
    async renderMedia(@Body() body: RenderRequestDto) {
        if (!body.id || !body.inputProps) {
            throw new BadRequestException('ID and inputProps are required');
        }
        return this.renderingService.startLambdaRender(body.id, body.inputProps);
    }

    @Get('progress/:renderId')
    async getProgress(@Param('renderId') renderId: string, @Body('bucketName') bucketName: string) {
        // Note: Lambda progress usually requires bucketName and region
        return this.renderingService.getLambdaProgress(renderId, bucketName);
    }
}
