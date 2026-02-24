# Data Model: Text-to-Video Generation Web Application

## Overview
Data model for the text-to-video generation application, focusing on data structures that flow between the three steps and temporary storage needs.

## Core Entities

### TextInput
**Purpose**: User-provided text description that serves as input for LLM processing

**Fields**:
- `id`: string - Unique identifier for the input
- `text`: string - The user-provided text description
- `userId`: string - Identifier for the user (for potential multi-user scaling)
- `createdAt`: Date - Timestamp when input was created
- `sessionId`: string - Session identifier to link multi-step processes

**Validation**:
- `text` must be non-empty
- `text` length should be within LLM token limits

### SceneParameters
**Purpose**: Structured text output containing scene, action, behavior, and camera parameter information

**Fields**:
- `id`: string - Unique identifier for the scene parameters
- `textInputId`: string - Reference to the original text input
- `sceneDescription`: string - Detailed description of the scene
- `cameraParameters`: object - Camera settings and angles
- `actions`: array - List of actions to be performed
- `behaviors`: array - List of character/object behaviors
- `rawText`: string - Original unstructured text response from LLM (for debugging)
- `createdAt`: Date - Timestamp when parameters were generated

**Validation**:
- Must contain all required fields: sceneDescription, cameraParameters, actions, behaviors
- cameraParameters should follow standard camera parameter format

### GeneratedImage
**Purpose**: Image file created from scene parameters with associated metadata

**Fields**:
- `id`: string - Unique identifier for the generated image
- `sceneParametersId`: string - Reference to the scene parameters used to generate the image
- `taskId`: string - The task ID from the image generation API (for tracking status)
- `status`: enum - Current status (PENDING, SUCCEEDED, FAILED)
- `url`: string - URL of the generated image (when available)
- `promptUsed`: string - The actual prompt used by the image generation service
- `createdAt`: Date - Timestamp when generation was initiated
- `completedAt`: Date - Timestamp when generation was completed
- `retryCount`: number - Number of retry attempts

**Validation**:
- `status` must be one of the defined enum values
- `url` required when status is SUCCEEDED

### VideoOutput
**Purpose**: Video file created from image sequence with start/end image designation

**Fields**:
- `id`: string - Unique identifier for the generated video
- `startImageId`: string - Reference to the start image in the sequence
- `endImageId`: string - Reference to the end image in the sequence
- `taskId`: string - The task ID from the video generation API (for tracking status)
- `status`: enum - Current status (PENDING, SUCCEEDED, FAILED)
- `videoUrl`: string - URL of the generated video (when available)
- `promptUsed`: string - The actual prompt used by the video generation service
- `createdAt`: Date - Timestamp when generation was initiated
- `completedAt`: Date - Timestamp when generation was completed
- `retryCount`: number - Number of retry attempts
- `resolution`: string - Video resolution (e.g., "480P")

**Validation**:
- `status` must be one of the defined enum values
- `startImageId` and `endImageId` must reference valid images
- `videoUrl` required when status is SUCCEEDED

### Session
**Purpose**: Track multi-step user sessions and maintain state across the three steps

**Fields**:
- `id`: string - Unique identifier for the session
- `userId`: string - Identifier for the user
- `currentStep`: number - Current step in the process (1-3)
- `state`: object - Serialized state of all three steps for this session
- `createdAt`: Date - Timestamp when session was created
- `lastActivityAt`: Date - Timestamp of last user activity

**Validation**:
- `currentStep` must be between 1 and 3
- `state` must follow the expected structure based on currentStep

## API Data Structures

### Text to Scene API Request
```json
{
  "text": "A futuristic cityscape at sunset with flying cars"
}
```

### Text to Scene API Response
```json
{
  "status": "success",
  "data": {
    "id": "scene-params-xyz",
    "sceneDescription": "A futuristic cityscape with towering skyscrapers...",
    "cameraParameters": {
      "angle": "wide shot",
      "focus": "foreground",
      "movement": "panning"
    },
    "actions": ["flying cars traverse the city", "neon lights illuminate buildings"],
    "behaviors": ["cars follow traffic patterns", "lights pulse rhythmically"]
  }
}
```

### Image Generation API Request
```json
{
  "prompt": "A futuristic cityscape with towering skyscrapers...",
  "n": 1,
  "size": "1024*1024"
}
```

### Image Generation API Response
```json
{
  "status": "success",
  "taskId": "img-task-xyz",
  "message": "Image generation initiated"
}
```

### Video Generation API Request
```json
{
  "startImage": "data:image/png;base64,...",
  "endImage": "data:image/png;base64,...",
  "prompt": "A futuristic cityscape with flying cars transitioning smoothly"
}
```

### Video Generation API Response
```json
{
  "status": "success",
  "taskId": "vid-task-xyz",
  "message": "Video generation initiated"
}
```

## Data Flow Through Steps

1. **Step 1**: TextInput → SceneParameters
2. **Step 2**: SceneParameters → GeneratedImage
3. **Step 3**: GeneratedImage (start/end) → VideoOutput

The data model supports independent operation of each step while allowing for cross-step referencing as needed.