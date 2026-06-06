import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { ExtractClipsDto } from './dto/extract-clips.dto';
import { UsersService } from '../users/users.service';
import { RENDER_CREDITS } from '../../common/constants/pricing.constants';

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface ScoredSegment extends TranscriptSegment {
  viralityScore: number; // 0–10
  reason: string;
}

export interface ExtractedClip {
  start: number;
  end: number;
  text: string;
  viralityScore: number;
  outputUrl: string | null; // null until rendered
  captionJobId?: string;
}

export interface ClipExtractionResult {
  sourceUrl: string;
  transcript: TranscriptSegment[];
  clips: ExtractedClip[];
  creditsCharged: number;
}

@Injectable()
export class ClipExtractorService {
  private readonly logger = new Logger(ClipExtractorService.name);

  constructor(private readonly usersService: UsersService) {}

  async extract(
    userId: string,
    dto: ExtractClipsDto,
  ): Promise<ClipExtractionResult> {
    const maxClips = dto.maxClips ?? 3;
    const minClipS = dto.minClipS ?? 15;
    const maxClipS = dto.maxClipS ?? 60;

    // Charge per clip extracted
    const credits = maxClips * RENDER_CREDITS.VIRAL_CLIP;
    await this.usersService.deductCredits(userId, credits);

    // Step 1: Transcribe with Whisper via OpenAI
    const transcript = await this.transcribe(dto.videoUrl);

    // Step 2: Score segments with GPT-4
    const scored = await this.scoreSegments(transcript, minClipS, maxClipS, maxClips);

    // Step 3: Return results (FFmpeg cutting happens async via BullMQ)
    const clips: ExtractedClip[] = scored.map((seg) => ({
      start: seg.start,
      end: seg.end,
      text: seg.text,
      viralityScore: seg.viralityScore,
      outputUrl: null, // populated after render job completes
    }));

    return {
      sourceUrl: dto.videoUrl,
      transcript,
      clips,
      creditsCharged: credits,
    };
  }

  private async transcribe(videoUrl: string): Promise<TranscriptSegment[]> {
    const openaiKey = process.env.OPENAI_API_KEY;
    if (!openaiKey) {
      this.logger.warn('OPENAI_API_KEY not set — returning mock transcript');
      return this.mockTranscript();
    }

    try {
      // Download video for transcription
      const videoResp = await axios.get<Buffer>(videoUrl, {
        responseType: 'arraybuffer',
        timeout: 60_000,
      });

      const formData = new FormData();
      const blob = new Blob([videoResp.data], { type: 'video/mp4' });
      formData.append('file', blob, 'video.mp4');
      formData.append('model', 'whisper-1');
      formData.append('response_format', 'verbose_json');
      formData.append('timestamp_granularities[]', 'segment');

      const resp = await axios.post<{
        segments: { start: number; end: number; text: string }[];
      }>('https://api.openai.com/v1/audio/transcriptions', formData, {
        headers: { Authorization: `Bearer ${openaiKey}` },
        timeout: 120_000,
      });

      return resp.data.segments.map((s) => ({
        start: s.start,
        end: s.end,
        text: s.text.trim(),
      }));
    } catch (err: any) {
      this.logger.error(`Transcription failed: ${err.message}`);
      return this.mockTranscript();
    }
  }

  private async scoreSegments(
    segments: TranscriptSegment[],
    minS: number,
    maxS: number,
    maxClips: number,
  ): Promise<ScoredSegment[]> {
    const openaiKey = process.env.OPENAI_API_KEY;

    // Build candidate windows (merge short segments up to maxS)
    const candidates = this.buildWindows(segments, minS, maxS);

    if (!openaiKey || candidates.length === 0) {
      return candidates.slice(0, maxClips).map((c) => ({
        ...c,
        viralityScore: 7,
        reason: 'Mock score',
      }));
    }

    try {
      const prompt = `You are a viral social media editor. Given these video transcript segments, score each on virality potential (0-10) for short-form content (TikTok, Reels, Shorts). Consider: hooks, emotional moments, surprising facts, humor, controversy. Return JSON array with fields: start, end, text, viralityScore, reason.

Segments:
${JSON.stringify(candidates, null, 2)}

Return only valid JSON array, no markdown.`;

      const resp = await axios.post<{
        choices: [{ message: { content: string } }];
      }>(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3,
          max_tokens: 2000,
        },
        {
          headers: { Authorization: `Bearer ${openaiKey}` },
          timeout: 30_000,
        },
      );

      const scored: ScoredSegment[] = JSON.parse(
        resp.data.choices[0].message.content,
      );
      return scored
        .sort((a, b) => b.viralityScore - a.viralityScore)
        .slice(0, maxClips);
    } catch (err: any) {
      this.logger.error(`GPT-4 scoring failed: ${err.message}`);
      return candidates.slice(0, maxClips).map((c) => ({
        ...c,
        viralityScore: 5,
        reason: 'Scoring unavailable',
      }));
    }
  }

  private buildWindows(
    segments: TranscriptSegment[],
    minS: number,
    maxS: number,
  ): TranscriptSegment[] {
    const windows: TranscriptSegment[] = [];
    let i = 0;
    while (i < segments.length) {
      let start = segments[i].start;
      let end = segments[i].end;
      let text = segments[i].text;
      let j = i + 1;

      while (j < segments.length && end - start < minS) {
        end = segments[j].end;
        text += ' ' + segments[j].text;
        j++;
      }

      if (end - start >= minS && end - start <= maxS) {
        windows.push({ start, end, text: text.trim() });
      }
      i = j;
    }
    return windows;
  }

  private mockTranscript(): TranscriptSegment[] {
    return [
      { start: 0, end: 15, text: 'Welcome to this video about AI content creation.' },
      { start: 15, end: 45, text: 'The most viral moment is when you share something unexpected that nobody saw coming.' },
      { start: 45, end: 90, text: 'Here is how to use AI to generate thousands of videos in minutes, and this is going to change everything.' },
      { start: 90, end: 120, text: 'The secret that top creators use to get millions of views consistently.' },
    ];
  }
}
