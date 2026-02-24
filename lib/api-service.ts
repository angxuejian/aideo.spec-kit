/* eslint-disable @typescript-eslint/no-explicit-any */
import OpenAI from 'openai';

/**
 * Generates scene parameters from text description using LLM
 * @param text User-provided text description
 * @param apiKey API key for the LLM service
 * @param systemPrompt Optional custom system prompt
 * @returns Structured scene parameters
 */
export async function generateSceneParameters(
  text: string,
  apiKey: string,
  systemPrompt?: string
// eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any> {
  const openai = new OpenAI({
    apiKey: apiKey,
    baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    // baseURL: "https://dashscope-intl.aliyuncs.com/compatible-mode/v1"
  });

  try {
    const completion = await openai.chat.completions.create({
      model: 'qwen3-max',
      messages: [
        {
          role: 'system',
          content:
            systemPrompt || 'You are a helpful assistant for generating scene parameters. Output a JSON',
        },
        {
          role: 'user',
          content: systemPrompt && systemPrompt.includes('voiceover')
            ? `Generate scene parameters for: ${text}. Include scene, action, behavior, camera parameters, summary, and (voice<string>) (keywords for voice generation). The voice field should contain keywords extracted from the input text that are suitable for text-to-voice generation. Output a JSON`
            : `Generate scene parameters for: ${text}. Include scene, action, behavior, camera parameters and Summary. Output a JSON`,
        },
      ],
      response_format: { type: 'json_object' },
    });

    // // Parse the response Output a paragraph
    const responseText = completion.choices[0].message.content;
    // const responseText = "{""}"
    if (!responseText) {
      throw new Error('No response from LLM');
    }

    const parsedResponse = JSON.parse(responseText) as any;

    // Create the response object
    const result = {
      id: `scene-${Date.now()}`,
      textInputId: `text-${Date.now()}`,
      sceneDescription:
        parsedResponse.sceneDescription || parsedResponse.description || text,
      cameraParameters: parsedResponse.cameraParameters || {
        angle: 'wide shot',
        focus: 'foreground',
        movement: 'static',
      },
      actions: Array.isArray(parsedResponse.actions)
        ? parsedResponse.actions
        : [text],
      behaviors: Array.isArray(parsedResponse.behaviors)
        ? parsedResponse.behaviors
        : [],
      rawText: responseText,
      summary: parsedResponse.summary,
      createdAt: new Date(),
      voice: parsedResponse.voice || undefined
    };

    return result;
  } catch (error) {
    console.error('Error generating scene parameters:', error);
    throw new Error(
      `Failed to generate scene parameters: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Initiates image generation from scene parameters
 * @param prompt Scene description or parameters for image generation
 * @returns Task ID for tracking generation progress
 */
export async function initiateImageGeneration(
  prompt: string,
  apiKey: string
): Promise<string> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    try {
      const response = await fetch(
        'https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis',
        {
          method: 'POST',
          headers: {
            'X-DashScope-Async': 'enable',
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'wan2.2-t2i-plus',
            input: {
              prompt: prompt,
            },
            parameters: {
              size: '1024*1024',
              n: 1,
            },
          }),
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          `Image generation API error: ${errorData.message || response.statusText}`
        );
      }

      const result = await response.json();
      return result.output.task_id; // Return task ID for polling
    } catch (err) {
      clearTimeout(timeoutId);
      if (err instanceof Error && err.name === 'AbortError') {
        throw new Error('Request timed out');
      }
      throw err;
    }
  } catch (error) {
    console.error('Error initiating image generation:', error);
    throw new Error(
      `Failed to initiate image generation: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Initiates video generation from start and end images
 * @param imageData Base64 encoded start image data
 * @param prompt Prompt for video generation
 * @returns Task ID for tracking generation progress
 */
export async function initiateVideoGeneration(
  imageData: string,
  prompt: string,
  apiKey: string
): Promise<string> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    try {
      const response = await fetch(
        'https://dashscope.aliyuncs.com/api/v1/services/aigc/video-generation/video-synthesis',
        {
          method: 'POST',
          headers: {
            'X-DashScope-Async': 'enable',
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'wan2.2-i2v-flash',
            input: {
              prompt: prompt,
              img_url: imageData, // base64 encoded image data
            },
            parameters: {
              resolution: '1080P',
              prompt_extend: true,
            },
          }),
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          `Video generation API error: ${errorData.message || response.statusText}`
        );
      }

      const result = await response.json();
      return result.output.task_id; // Return task ID for polling
    } catch (err) {
      clearTimeout(timeoutId);
      if (err instanceof Error && err.name === 'AbortError') {
        throw new Error('Request timed out');
      }
      throw err;
    }
  } catch (error) {
    console.error('Error initiating video generation:', error);
    throw new Error(
      `Failed to initiate video generation: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}
