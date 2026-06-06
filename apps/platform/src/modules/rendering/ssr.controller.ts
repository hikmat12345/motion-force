import { Controller, Post, Get, Body, Param, Res, StreamableFile, NotFoundException } from '@nestjs/common';
import { RenderingService } from './rendering.service';
import { RenderRequestDto } from './dto/render-request.dto';
import { Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';

@Controller('latest/ssr')
export class SsrController {
    constructor(private readonly renderingService: RenderingService) { }

    @Post('render')
    async renderMedia(@Body() body: RenderRequestDto) {
        const renderId = await this.renderingService.startSsrRender(body.id, body.inputProps);
        return { renderId };
    }

    @Get('progress/:renderId')
    async getProgress(@Param('renderId') renderId: string) {
        return this.renderingService.getSsrProgress(renderId);
    }

    @Get('download/:id')
    async downloadVideo(@Param('id') id: string, @Res({ passthrough: true }) res: Response) {
        const videoPath = path.join(process.cwd(), 'public', 'rendered-videos', `${id}.mp4`);

        if (!fs.existsSync(videoPath)) {
            throw new NotFoundException('Video not found');
        }

        const file = fs.createReadStream(videoPath);
        res.set({
            'Content-Type': 'video/mp4',
            'Content-Disposition': `attachment; filename="rendered-video.mp4"`,
        });
        return new StreamableFile(file);
    }

    @Get('video/:id')
    async streamVideo(@Param('id') id: string, @Res({ passthrough: true }) res: Response) {
        // Note: The frontend had two different paths: 'rendered-videos' and 'videos'. 
        // I'll check both or just use 'rendered-videos' for consistency.
        let videoPath = path.join(process.cwd(), 'public', 'rendered-videos', `${id}.mp4`);
        if (!fs.existsSync(videoPath)) {
            videoPath = path.join(process.cwd(), 'public', 'videos', `${id}.mp4`);
        }

        if (!fs.existsSync(videoPath)) {
            throw new NotFoundException('Video not found');
        }

        const file = fs.createReadStream(videoPath);
        res.set({
            'Content-Type': 'video/mp4',
            'Content-Disposition': `attachment; filename="${id}.mp4"`,
        });
        return new StreamableFile(file);
    }
}
