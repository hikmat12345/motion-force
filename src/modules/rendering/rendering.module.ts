import { Module } from '@nestjs/common';
import { SsrController } from './ssr.controller';
import { LambdaController } from './lambda.controller';
import { RenderingService } from './rendering.service';

@Module({
    controllers: [SsrController, LambdaController],
    providers: [RenderingService],
})
export class RenderingModule { }
