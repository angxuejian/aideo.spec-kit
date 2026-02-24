# Change: Add Text-to-Voice Generation Feature

## Why
The current application supports text-to-video generation but lacks audio capabilities. Adding text-to-voice functionality would enhance the user experience by providing an audio component that can be synchronized with the generated videos

## What Changes
- Add a new "Text-to-Voice" step to complement the existing workflow
- Integrate with DashScope API using the qwen3-tts-flash model for text-to-speech conversion
- Create UI controls for voice generation, including voice selection (e.g. "Cherry") and language type (e.g. "Chinese") options
- Add functionality to download generated audio files from API-provided URLs
- Provide retry mechanism for voice generation attempts
- Enable audio preview before finalizing generation
- Implement proper authentication with DASHSCOPE_API_KEY for API calls

## Impact
- Affected specs: `specs/text-to-voice/spec.md` (new capability)
- Affected code: New API route for voice generation using DashScope, UI components for voice controls, audio playback component
- New components: Voice generation service, audio player UI, voice parameter configuration