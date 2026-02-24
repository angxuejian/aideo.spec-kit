import { NextRequest } from 'next/server';
import { initiateVideoGeneration } from '@/lib/api-service';
import { VideoGenerationRequest, VideoGenerationResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    // Validate API key
    if (!process.env.DASHSCOPE_API_KEY) {
      return Response.json(
        {
          status: 'error',
          message: 'API key not configured'
        } as VideoGenerationResponse,
        { status: 500 }
      );
    }

    // Parse the request body
    const body: VideoGenerationRequest = await request.json();

    // Validate the input
    if (!body.startImage || typeof body.startImage !== 'string' || body.startImage.trim().length === 0) {
      return Response.json(
        {
          status: 'error',
          message: 'Start image is required and must be a non-empty string'
        } as VideoGenerationResponse,
        { status: 400 }
      );
    }

    if (!body.prompt || typeof body.prompt !== 'string' || body.prompt.trim().length === 0) {
      return Response.json(
        {
          status: 'error',
          message: 'Prompt is required and must be a non-empty string'
        } as VideoGenerationResponse,
        { status: 400 }
      );
    }

    // In the DashScope API, we would typically send the start image in the request
    // For this implementation, we'll use the startImage in the prompt
    const enhancedPrompt = `${body.prompt}. Start image: ${body.startImage}, End image: ${body.endImage}`;
    const taskId = await initiateVideoGeneration(body.startImage, enhancedPrompt, process.env.DASHSCOPE_API_KEY);

    // Return success response
    return Response.json({
      status: 'success',
      taskId: taskId,
      message: 'Video generation initiated'
    } as VideoGenerationResponse);
  } catch (error) {
    console.error('Error in video generation API:', error);

    return Response.json(
      {
        status: 'error',
        message: error instanceof Error ? error.message : 'Internal server error'
      } as VideoGenerationResponse,
      { status: 500 }
    );
  }
}