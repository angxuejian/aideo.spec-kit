import { NextRequest } from 'next/server';
import { ImageStatusResponse } from '@/lib/types';

// Dynamic route to handle /api/image-gen/[taskId]
export async function GET(request: NextRequest, context: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await context.params;
  
  try {
    // Validate API key
    if (!process.env.DASHSCOPE_API_KEY) {
      return Response.json(
        {
          status: 'error',
          message: 'API key not configured'
        } as ImageStatusResponse,
        { status: 500 }
      );
    }

    // Validate task ID
    if (!taskId || typeof taskId !== 'string' || taskId.trim().length === 0) {
      return Response.json(
        {
          status: 'error',
          message: 'Task ID is required and must be a non-empty string'
        } as ImageStatusResponse,
        { status: 400 }
      );
    }
    // Call DashScope API to get image generation status
    const response = await fetch(`https://dashscope.aliyuncs.com/api/v1/tasks/${taskId}`, {
      headers: {
        'Authorization': `Bearer ${process.env.DASHSCOPE_API_KEY}`,
      }
    });

    if (!response.ok) {
      throw new Error(`Image status check API error: ${response.statusText}`);
    }

    const result = await response.json();

    // Return success response
    return Response.json({
      status: 'success',
      data: {
        taskId: result.output.task_id,
        taskStatus: result.output.task_status,
        url: result.output.results?.[0]?.url,
        message: result.output.task_status === 'FAILED' ? 'Image generation failed' : undefined
      }
    } as ImageStatusResponse);
  } catch (error) {
    console.error('Error in image status API:', error);

    return Response.json(
      {
        status: 'error',
        message: error instanceof Error ? error.message : 'Internal server error'
      } as ImageStatusResponse,
      { status: 500 }
    );
  }
}