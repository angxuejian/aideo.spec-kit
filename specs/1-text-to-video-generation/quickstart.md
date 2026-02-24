# Quickstart Guide: Text-to-Video Generation Web Application

## Overview
This guide provides instructions for setting up and running the text-to-video generation application locally.

## Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Access to Alibaba Cloud DashScope API (for LLM services)
- A valid DASHSCOPE_API_KEY

## Environment Setup
1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd aideo.spec-kit
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Create a `.env.local` file in the project root with the following content:
   ```env
   DASHSCOPE_API_KEY=your_actual_api_key_here
   ```

## Running the Application
1. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

2. Open your browser and navigate to `http://localhost:3000`

## Using the Application

### Step 1: Text to Scene Parameters
1. Navigate to the text input section
2. Enter your text description (e.g., "A futuristic cityscape at sunset with flying cars")
3. Click "Generate Scene Parameters"
4. Wait for the structured scene parameters to be returned

### Step 2: Scene to Image Generation
1. Use the scene parameters from Step 1
2. Click "Generate Images"
3. The system will initiate image generation in the background
4. Poll for status updates until image generation is complete
5. Download the generated image when ready
6. Retry if the generated image doesn't meet your expectations

### Step 3: Images to Video Generation
1. Select your start and end images from Step 2
2. Click "Generate Video"
3. The system will initiate video generation in the background
4. Poll for status updates until video generation is complete
5. Download the generated video when ready
6. Retry if the generated video doesn't meet your expectations

## API Endpoints
- `POST /api/text-to-scene` - Generate scene parameters from text
- `POST /api/image-gen` - Initiate image generation
- `GET /api/image-gen/{taskId}` - Check image generation status
- `POST /api/video-gen` - Initiate video generation
- `GET /api/video-gen/{taskId}` - Check video generation status

## Troubleshooting
- If you get API errors, verify your DASHSCOPE_API_KEY is correct
- If image/video generation fails repeatedly, check if your prompts are too complex
- If the UI doesn't update after generation, refresh the page or check browser console for errors

## Development
For developers wanting to extend the application:
- API routes are located in `app/api/`
- UI components are in `app/components/` and `components/`
- Core business logic is in `lib/ai.ts`
- TypeScript types are defined in `lib/types.ts`