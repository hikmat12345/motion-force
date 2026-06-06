import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { transcribe, convertToCaptions } from '@remotion/install-whisper-cpp';
import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

const WHISPER_DIR = path.join(process.cwd(), 'whisper', 'Release');
const MODEL = 'base.en';
const VERSION = '1.5.5';

@Injectable()
export class TranscriptionService {
    async transcribe(file: Express.Multer.File) {
        const uploadsDir = path.join(process.cwd(), 'uploads');
        if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

        const filePath = path.join(uploadsDir, `transcribe-${Date.now()}-${file.originalname}`);
        fs.writeFileSync(filePath, file.buffer);

        try {
            const text = await this.transcribeAudio(filePath);
            fs.unlinkSync(filePath);

            return {
                success: true,
                audioToText: text.map((i: any) => i.text),
            };
        } catch (error) {
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            console.error('Transcription error:', error);
            throw new InternalServerErrorException(error.message || 'Transcription failed');
        }
    }

    isReady() {
        const modelPath = path.join(WHISPER_DIR, `ggml-${MODEL}.bin`);
        const executablePath = this.getWhisperExecutablePath();
        const ready = fs.existsSync(modelPath) && fs.existsSync(executablePath);

        return {
            ready,
            message: ready ? 'Whisper.cpp is ready' : 'Whisper.cpp is not ready',
        };
    }

    private async transcribeAudio(filePath: string): Promise<any[]> {
        const wavPath = await this.convertAudioToWav(filePath);

        const { transcription } = await transcribe({
            model: MODEL,
            whisperPath: WHISPER_DIR,
            modelFolder: WHISPER_DIR,
            whisperCppVersion: VERSION,
            inputPath: wavPath,
            tokenLevelTimestamps: true,
            printOutput: true,
            onProgress: (progress: number) => console.log(`Transcription progress: ${Math.round(progress * 100)}%`),
        });

        const { captions } = convertToCaptions({
            transcription,
            combineTokensWithinMilliseconds: 200
        });

        if (wavPath !== filePath) fs.unlinkSync(wavPath);

        return captions;
    }

    private async convertAudioToWav(inputPath: string): Promise<string> {
        if (inputPath.toLowerCase().endsWith('.wav')) return inputPath;

        const outputPath = inputPath.replace(/\.[^/.]+$/, '_converted.wav');

        try {
            execSync('ffmpeg -version', { stdio: 'pipe' });
            execSync(`ffmpeg -i "${inputPath}" -ar 16000 -ac 1 -c:a pcm_s16le "${outputPath}" -y -hide_banner -loglevel error`);
            return outputPath;
        } catch {
            throw new Error('FFmpeg is not installed or not in PATH. Please install FFmpeg.');
        }
    }

    private getWhisperExecutablePath(): string {
        if (process.platform === 'win32') return path.join(WHISPER_DIR, 'whisper-cli.exe');
        return path.join(WHISPER_DIR, 'whisper');
    }
}
