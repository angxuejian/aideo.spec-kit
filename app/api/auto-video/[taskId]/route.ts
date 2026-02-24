import { NextRequest } from 'next/server';
import { VideoStatusResponse } from '@/lib/types';

// Dynamic route to handle /api/auto-video/[taskId]
export async function GET(request: NextRequest, context: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await context.params;

  try {
    // Validate API key
    if (!process.env.DASHSCOPE_API_KEY) {
      return Response.json(
        {
          status: 'error',
          message: 'API key not configured'
        } as VideoStatusResponse,
        { status: 500 }
      );
    }

    // Validate task ID
    if (!taskId || typeof taskId !== 'string' || taskId.trim().length === 0) {
      return Response.json(
        {
          status: 'error',
          message: 'Task ID is required and must be a non-empty string'
        } as VideoStatusResponse,
        { status: 400 }
      );
    }

    // Call DashScope API to get video generation status
    const response = await fetch(`https://dashscope.aliyuncs.com/api/v1/tasks/${taskId}`, {
      headers: {
        'Authorization': `Bearer ${process.env.DASHSCOPE_API_KEY}`,
      }
    });

    if (!response.ok) {
      throw new Error(`Video status check API error: ${response.statusText}`);
    }

    const result = await response.json();
  
    // Return success response
    return Response.json({
      status: 'success',
      data: {
        taskId: result.output.task_id,
        taskStatus: result.output.task_status,
        videoUrl: result.output.video_url,
        message: result.output.task_status === 'FAILED' ? `${result.output.message} - Video generation failed` : undefined
      }
    } as VideoStatusResponse);
  } catch (error) {
    console.error('Error in auto-video status API:', error);

    return Response.json(
      {
        status: 'error',
        message: error instanceof Error ? error.message : 'Internal server error'
      } as VideoStatusResponse,
      { status: 500 }
    );
  }
}