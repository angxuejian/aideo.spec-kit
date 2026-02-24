// Service for handling text-to-voice generation using DashScope API

import { VoiceGenerationParams, VoiceGenerationResponse, VoiceGenerationError } from '../types/voice-types';

const DASHSCOPE_BASE_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation';

export class VoiceGenerationService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.DASHSCOPE_API_KEY || '';
  }

  async generateVoice(params: VoiceGenerationParams): Promise<VoiceGenerationResponse> {
    const { text, voice = 'Cherry', language_type = 'Chinese', model = 'qwen3-tts-flash' } = params;

    if (!this.apiKey) {
      throw new Error('DASHSCOPE_API_KEY is not set');
    }

    const requestBody = {
      model,
      input: {
        text,
        voice,
        language_type
      }
    };

    const response = await fetch(DASHSCOPE_BASE_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Voice generation failed: ${errorData.message || 'Unknown error'}`);
    }

    const data: VoiceGenerationResponse = await response.json();
    return data;
  }
}