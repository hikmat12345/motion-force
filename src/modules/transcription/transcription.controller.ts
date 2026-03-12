import { Controller, Post, Get, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { TranscriptionService } from './transcription.service';

@Controller('latest/transcribe')
export class TranscriptionController {
    constructor(private readonly transcriptionService: TranscriptionService) { }

    @Post()
    @UseInterceptors(FileInterceptor('audio'))
    async transcribe(@UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('No audio file provided');
        }
        return this.transcriptionService.transcribe(file);
    }

    @Get()
    async checkStatus() {
        return this.transcriptionService.isReady();
    }
}
