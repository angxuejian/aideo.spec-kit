// app/api/text-to-voice/route.ts
import { NextRequest } from 'next/server';
import { VoiceGenerationService } from '../../components/services/voice-generation-service';
import { VoiceGenerationParams } from '../../components/types/voice-types';

export async function POST(request: NextRequest) {
  try {
    const body: VoiceGenerationParams = await request.json();
    const { text, voice, language_type } = body;

    // Validate required parameters
    if (!text || typeof text !== 'string') {
      return new Response(
        JSON.stringify({ error: { message: 'Text is required and must be a string' } }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const service = new VoiceGenerationService();
    const result = await service.generateVoice({ text, voice, language_type });

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('Text-to-voice generation error:', error);

    return new Response(
      JSON.stringify({ 
        error: { 
          message: error.message || 'Internal server error during voice generation',
          code: error.code || 'VOICE_GENERATION_ERROR'
        } 
      }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );
  }
}