# Research: Text-to-Video Generation Web Application

## Overview
Research document addressing the technical requirements for implementing a text-to-video generation application with three steps:
1. Text-to-scene parameters using OpenAI SDK
2. Scene parameters to images using image generation API
3. Images to video using video generation API

## Decision: LLM Integration Strategy
**Rationale**: Implement three separate services for each step of the process, using Next.js API routes to handle the LLM interactions and provide a clean frontend interface.

## Step 1: Text to Scene Parameters
**Technology**: OpenAI SDK with Alibaba Cloud DashScope API
**Implementation**:
- Use OpenAI SDK with custom base URL for DashScope compatibility
- Configure with qwen3-max model for scene parameter generation
- Return structured JSON containing scene descriptions, camera parameters, actions, and behaviors

**Code structure**:
```typescript
import OpenAI from "openai";

const openai = new OpenAI(
    {
        apiKey: process.env.DASHSCOPE_API_KEY,
        baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1"
    }
);

async function generateSceneParameters(text: string) {
    const completion = await openai.chat.completions.create({
        model: "qwen3-max",
        messages: [
            { role: "system", content: "You are a helpful assistant for generating scene parameters. Output in JSON format." },
            { role: "user", content: `Generate scene parameters for: ${text}. Include scene, action, behavior, and camera parameters. Output as JSON.` }
        ],
        response_format: { type: "json_object" }
    });
    return completion.choices[0].message.content;
}
```

## Step 2: Scene Text to Image Generation
**Technology**: HTTP requests to DashScope image generation API
**Implementation**:
- Implement async task processing since image generation is time-consuming
- Create API route that initiates image generation with wan2.5-t2i-preview model
- Store task IDs and provide polling mechanism for status updates
- Return image URLs when generation is complete

**Code structure**:
```typescript
async function generateImage(prompt: string) {
    const response = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis', {
        method: 'POST',
        headers: {
            'X-DashScope-Async': 'enable',
            'Authorization': `Bearer ${process.env.DASHSCOPE_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: "wan2.5-t2i-preview",
            input: {
                prompt: prompt
            },
            parameters: {
                size: "1024*1024",
                n: 1
            }
        })
    });
    
    const result = await response.json();
    return result.output.task_id; // Return task ID for polling
}
```

## Step 3: Image(s) to Video Generation
**Technology**: HTTP requests to DashScope video generation API
**Implementation**:
- Accept base64-encoded image for video generation
- Use wan2.2-i2v-plus model for image-to-video conversion
- Handle start/end images by allowing user to designate them
- Implement async processing with task polling

**Code structure**:
```typescript
async function generateVideo(imageData: string, prompt: string) {
    const response = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/video-generation/video-synthesis', {
        method: 'POST',
        headers: {
            'X-DashScope-Async': 'enable',
            'Authorization': `Bearer ${process.env.DASHSCOPE_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: "wan2.2-i2v-plus",
            input: {
                prompt: prompt,
                img_url: imageData // base64 encoded image data
            },
            parameters: {
                resolution: "480P",
                prompt_extend: true
            }
        })
    });
    
    const result = await response.json();
    return result.output.task_id; // Return task ID for polling
}
```

## Frontend Implementation Strategy
**Technology**: Next.js App Router with Tailwind CSS and shadcn/ui components
**Approach**:
- Create three independent step components that can function separately
- Implement retry functionality for each step
- Use minimalist black/white design as specified
- Ensure mobile responsiveness

## API Route Implementation
**Pattern**: Next.js API routes following REST conventions
- POST `/api/text-to-scene` - Process text input and return scene parameters
- POST `/api/image-gen` - Initiate image generation from scene text
- GET `/api/image-gen/[taskId]` - Poll for image generation status
- POST `/api/video-gen` - Initiate video generation from images
- GET `/api/video-gen/[taskId]` - Poll for video generation status

## Error Handling and Retry Logic
- Implement proper error responses following API best practices
- Exponential backoff for polling operations
- User-friendly error messages with clear retry options
- Session persistence for multi-step workflows

## Alternatives Considered
1. **Direct client-side LLM calls** - Rejected due to API key exposure risks
2. **Single combined service** - Rejected for better separation of concerns and step independence
3. **File upload for images** - Chosen base64 encoding for simpler implementation