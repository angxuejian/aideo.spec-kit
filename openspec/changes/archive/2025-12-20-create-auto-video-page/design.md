# Auto-Generate Video Page Design

## Architecture Overview
This feature creates a new standalone page that orchestrates the entire video generation workflow from text input to final video output, with optional voiceover integration. The page will manage the state of a multi-step process and handle different API patterns based on user preferences.

## Component Architecture
```
AutoVideoPage
├── Input Section (Text + Voice Toggle)
├── Confirmation Button
├── Progress Tracker
├── Video Display Component
└── Orchestration Logic
    ├── Text-to-Scene API Call
    ├── Image Generation API Call
    ├── Conditional Voice Generation API Call
    └── Video Generation API Call
```

## State Management Design
New state variables needed:
- `textInput`: string - user's text input
- `voiceEnabled`: boolean - whether voiceover is enabled
- `currentStep`: string - tracks which step of the process we're on
- `sceneResult`: object - result from text-to-scene API
- `imageResult`: string - image URL from image-gen API
- `voiceResult`: string - audio URL from text-to-voice API (if enabled)
- `videoResult`: string - video URL from video-gen API
- `error`: string - any error that occurs during the process
- `isProcessing`: boolean - indicates if any generation is in progress

## API Integration Design
The system will orchestrate the following API calls in sequence:

1. **Text-to-Scene API**:
   - If voiceEnabled: Modified system prompt to include conversational elements
   - If not voiceEnabled: Standard system prompt
   - Endpoint: `/api/text-to-scene`

2. **Image-Gen API**:
   - Uses sceneResult as input
   - Endpoint: `/api/image-gen`

3. **Text-to-Voice API** (conditional):
   - If voiceEnabled: Uses original text input or special conversational text
   - Endpoint: `/api/text-to-voice`

4. **Video-Gen API**:
   - If voiceEnabled: Uses image URL and audio URL in the input object
   - If not voiceEnabled: Uses image URL only in the input object
   - Endpoint: `/api/video-gen`

## UI/UX Design
- Clean, minimal interface with prominent text input field
- Voiceover toggle button with clear labeling
- Single confirmation button
- Progress indicators showing current step
- Clear display of final video output
- Error messages at appropriate steps

## Error Handling Design
- Each step in the sequence needs independent error handling
- If any step fails, display appropriate error message and stop processing
- Provide user with option to retry from the failed step or restart the process
- Handle API timeout scenarios appropriately

## Data Flow Design
1. User enters text and sets voiceover preference
2. User clicks confirmation button
3. System calls text-to-scene API with appropriate prompt
4. On success, system calls image-gen API with scene result
5. If voiceover enabled, system calls text-to-voice API
6. System calls video-gen API with image (and audio if available)
7. Final video is displayed to the user