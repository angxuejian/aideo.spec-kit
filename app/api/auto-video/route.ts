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
    const body = await request.json();
    
    const { prompt, startImage, audioUrl, voiceEnabled } = body;

    // Validate the input
    if (!startImage || typeof startImage !== 'string' || startImage.trim().length === 0) {
      return Response.json(
        {
          status: 'error',
          message: 'Start image is required and must be a non-empty string'
        } as VideoGenerationResponse,
        { status: 400 }
      );
    }

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return Response.json(
        {
          status: 'error',
          message: 'Prompt is required and must be a non-empty string'
        } as VideoGenerationResponse,
        { status: 400 }
      );
    }

    // Prepare the video generation request based on voiceover toggle
    let videoPayload;
    if (voiceEnabled && audioUrl) {
      // With voiceover: include both image and audio URLs in the payload
      videoPayload = {
        model: "wan2.6-i2v", // Use the model that supports audio
        input: {
          prompt: prompt,
          img_url: startImage,
          audio_url: audioUrl  // Include audio URL when voiceover is enabled
        },
        parameters: {
          resolution: "720P",
          prompt_extend: true
        }
      };
    } else {
      // Without voiceover: use the wan2.2-i2v-flash model without audio
      videoPayload = {
        model: "wan2.2-i2v-flash",
        input: {
          prompt: prompt,
          img_url: startImage
        },
        parameters: {
          resolution: "480P",
          prompt_extend: true
        }
      };
    }

    // Make the API call to DashScope based on the prepared payload
    const response = await fetch(
      'https://dashscope.aliyuncs.com/api/v1/services/aigc/video-generation/video-synthesis',
      {
        method: 'POST',
        headers: {
          'X-DashScope-Async': 'enable',
          'Authorization': `Bearer ${process.env.DASHSCOPE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(videoPayload),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData?.message || `API error: ${response.statusText}`);
    }

    const result = await response.json();
    
    // Return success response with the task ID
    return Response.json({
      status: 'success',
      taskId: result.output.task_id,
      message: 'Video generation initiated'
    } as VideoGenerationResponse);
  } catch (error) {
    console.error('Error in auto-video generation API:', error);

    return Response.json(
      {
        status: 'error',
        message: error instanceof Error ? error.message : 'Internal server error'
      } as VideoGenerationResponse,
      { status: 500 }
    );
  }
}