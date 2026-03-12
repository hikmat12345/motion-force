import { Controller, Post, UseInterceptors, UploadedFile, Body, BadRequestException, Delete, HttpCode } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MediaService } from './media.service';

@Controller('latest/local-media')
export class MediaController {
    constructor(private readonly mediaService: MediaService) { }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    async uploadFile(
        @UploadedFile() file: Express.Multer.File,
        @Body('userId') userId: string,
    ) {
        if (!file || !userId) {
            throw new BadRequestException('File and userId are required');
        }
        return this.mediaService.uploadFile(file, userId);
    }

    @Post('delete')
    @HttpCode(200)
    async deleteFile(@Body() body: { userId: string; filePath: string }) {
        if (!body.userId || !body.filePath) {
            throw new BadRequestException('userId and filePath are required');
        }
        return this.mediaService.deleteFile(body.userId, body.filePath);
    }
}
