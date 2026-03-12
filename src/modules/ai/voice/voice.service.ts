import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { ELEVENLABS_BASE_URL, ELEVENLABS_VOICES } from '../../../common/constants/api.constants';
import { GenerateVoiceDto, GenerateSfxDto } from './dto/generate-voice.dto';

@Injectable()
export class VoiceService {
  private readonly http: AxiosInstance;
  private readonly logger = new Logger(VoiceService.name);

  constructor(private readonly configService: ConfigService) {
    this.http = axios.create({
      baseURL: ELEVENLABS_BASE_URL,
      headers: {
        'xi-api-key': this.configService.getOrThrow<string>('ELEVENLABS_API_KEY'),
        'Content-Type': 'application/json',
      },
    });
  }

  // ─── Text-to-Speech ───────────────────────────────────────────────────────

  async textToSpeech(dto: GenerateVoiceDto): Promise<{ audioUrl: string }> {
    try {
      const response = await this.http.post(
        `/text-to-speech/${dto.voiceId}`,
        {
          text: dto.text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            speed: dto.speed ?? 1.0,
            stability: dto.stability ?? 0.5,
            similarity_boost: dto.similarity ?? 0.75,
            style: dto.style ?? 0,
          },
        },
        { responseType: 'arraybuffer' },
      );

      // In production, upload this buffer to S3 and return the CDN URL
      // For now, return as base64 data URI
      const base64 = Buffer.from(response.data).toString('base64');
      const audioUrl = `data:audio/mpeg;base64,${base64}`;

      return { audioUrl };
    } catch (error) {
      this.logger.error(`ElevenLabs TTS failed: ${error.message}`);
      throw new InternalServerErrorException('Voice generation failed');
    }
  }

  // ─── Sound Effects ────────────────────────────────────────────────────────

  async generateSfx(dto: GenerateSfxDto): Promise<{ audioUrl: string }> {
    try {
      const body: Record<string, unknown> = {
        text: dto.prompt,
        output_format: 'mp3_44100_128',
      };
      if (dto.durationSeconds) {
        body.duration_seconds = dto.durationSeconds;
      }

      const response = await this.http.post('/sound-generation', body, {
        responseType: 'arraybuffer',
      });

      const base64 = Buffer.from(response.data).toString('base64');
      const audioUrl = `data:audio/mpeg;base64,${base64}`;

      return { audioUrl };
    } catch (error) {
      this.logger.error(`ElevenLabs SFX failed: ${error.message}`);
      throw new InternalServerErrorException('SFX generation failed');
    }
  }

  // ─── Voice Isolation ──────────────────────────────────────────────────────

  async isolateVoice(audioUrl: string): Promise<{ audioUrl: string }> {
    try {
      // Download audio file
      const audioResponse = await axios.get(audioUrl, { responseType: 'arraybuffer' });
      const audioBuffer = Buffer.from(audioResponse.data);

      const FormData = (await import('form-data')).default;
      const formData = new FormData();
      formData.append('audio', audioBuffer, { filename: 'audio.mp3', contentType: 'audio/mpeg' });

      const response = await this.http.post('/audio-isolation', formData, {
        headers: { ...formData.getHeaders() },
        responseType: 'arraybuffer',
      });

      const base64 = Buffer.from(response.data).toString('base64');
      return { audioUrl: `data:audio/mpeg;base64,${base64}` };
    } catch (error) {
      this.logger.error(`Voice isolation failed: ${error.message}`);
      throw new InternalServerErrorException('Voice isolation failed');
    }
  }

  // ─── Available Voices ─────────────────────────────────────────────────────

  getAvailableVoices() {
    return [
      { id: ELEVENLABS_VOICES.SARAH, name: 'Sarah', gender: 'female', accent: 'American' },
      { id: ELEVENLABS_VOICES.ROGER, name: 'Roger', gender: 'male', accent: 'American' },
      { id: ELEVENLABS_VOICES.LAURA, name: 'Laura', gender: 'female', accent: 'American' },
      { id: ELEVENLABS_VOICES.CHARLIE, name: 'Charlie', gender: 'male', accent: 'Australian' },
      { id: ELEVENLABS_VOICES.ALICE, name: 'Alice', gender: 'female', accent: 'British' },
      { id: ELEVENLABS_VOICES.JAMES, name: 'James', gender: 'male', accent: 'British' },
    ];
  }
}
