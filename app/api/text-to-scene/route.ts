import { NextRequest } from 'next/server';
import { generateSceneParameters } from '@/lib/api-service';
import { TextToSceneRequest, TextToSceneResponse } from '@/lib/types';

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    // Validate API key
    if (!process.env.DASHSCOPE_API_KEY) {
      return Response.json(
        {
          status: 'error',
          message: 'API key not configured'
        } as TextToSceneResponse,
        { status: 500 }
      );
    }

    // Parse the request body
    const body: TextToSceneRequest = await request.json();

    // Validate the input
    if (!body.text || typeof body.text !== 'string' || body.text.trim().length === 0) {
      return Response.json(
        {
          status: 'error',
          message: 'Text is required and must be a non-empty string'
        } as TextToSceneResponse,
        { status: 400 }
      );
    }

    // Generate scene parameters
    const sceneParams = await generateSceneParameters(body.text, process.env.DASHSCOPE_API_KEY, body.systemPrompt);
    // Return success response
    return Response.json({
      status: 'success',
      data: sceneParams
    } as TextToSceneResponse);
  } catch (error) {
    console.error('Error in text-to-scene API:', error);

    return Response.json(
      {
        status: 'error',
        message: error instanceof Error ? error.message : 'Internal server error'
      } as TextToSceneResponse,
      { status: 500 }
    );
  }
}