import { NextRequest } from 'next/server';
import { initiateImageGeneration } from '@/lib/api-service';
import { ImageGenerationRequest, ImageGenerationResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    // Validate API key
    if (!process.env.DASHSCOPE_API_KEY) {
      return Response.json(
        {
          status: 'error',
          message: 'API key not configured'
        } as ImageGenerationResponse,
        { status: 500 }
      );
    }

    // Parse the request body
    const body: ImageGenerationRequest = await request.json();

    // Validate the input
    if (!body.prompt || typeof body.prompt !== 'string' || body.prompt.trim().length === 0) {
      return Response.json(
        {
          status: 'error',
          message: 'Prompt is required and must be a non-empty string'
        } as ImageGenerationResponse,
        { status: 400 }
      );
    }

    // Generate image
    const taskId = await initiateImageGeneration(body.prompt, process.env.DASHSCOPE_API_KEY);

    // Return success response
    return Response.json({
      status: 'success',
      taskId: taskId,
      message: 'Image generation initiated'
    } as ImageGenerationResponse);
  } catch (error) {
    console.error('Error in image generation API:', error);

    return Response.json(
      {
        status: 'error',
        message: error instanceof Error ? error.message : 'Internal server error'
      } as ImageGenerationResponse,
      { status: 500 }
    );
  }
}