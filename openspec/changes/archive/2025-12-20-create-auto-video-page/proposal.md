# Auto-Generate Video Page Proposal

## Objective
Create a new standalone page that allows users to generate videos automatically by providing a text input and a voiceover toggle. The page will handle the complete workflow from text to scene, to image, to video generation, with optional voiceover integration.

## Current State
- The application currently has a multi-step workflow across different pages
- Users need to navigate through multiple steps to generate video and voice content separately
- Each generation step is handled on its own page/component

## Proposed Enhancement
Implement a new page that consolidates the entire video generation process into a single interface with:
1. Text input field
2. Voiceover toggle button
3. Single confirmation button to initiate the complete workflow
4. Unified display of the final video output

## Key Capabilities
1. Single-page interface for complete video generation workflow
2. Conditional voiceover generation based on toggle selection
3. Integration with existing text-to-scene, image-gen, and video-gen APIs
4. Proper handling of the different API call patterns for with/without voiceover
5. Unified display of the final video output

## User Experience Flow
1. User accesses the new auto-generate page
2. User enters text content in the input field
3. User toggles the voiceover option on/off as desired
4. User clicks the confirmation button
5. System processes the request through the following steps:
   - Calls text-to-scene API with modified prompting if voiceover enabled
   - Uses scene result to call image-gen API
   - If voiceover enabled, uses text to call text-to-voice API
   - Combines image (and audio if available) to call video-gen API
6. System displays the final video upon completion

## Technical Considerations
- Need to modify the system prompt in text-to-scene API when voiceover is enabled
- Different video-gen API call patterns depending on voiceover selection
- Need to orchestrate multiple API calls in sequence
- Proper error handling at each step of the process
- Need to handle timing differences between API call completion

## Implementation Scope
- Frontend: New page component with input, toggle, and video display
- Backend: Potentially new orchestration API endpoint or enhanced client-side logic
- API Integration: Adapt to different video-gen API patterns based on voiceover selection
- State management: Track progress through the multi-step generation process