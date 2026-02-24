// Type definitions for Text-to-Video Generation Web Application

// TextInput: User-provided text description that serves as input for LLM processing
export interface TextInput {
  id: string;
  text: string;
  userId?: string; // Identifier for the user (for potential multi-user scaling)
  createdAt: Date;
  sessionId: string; // Session identifier to link multi-step processes
}

// SceneParameters: Structured text output containing scene, action, behavior, and camera parameter information
export interface SceneParameters {
  id: string;
  textInputId: string; // Reference to the original text input
  sceneDescription: string; // Detailed description of the scene
  cameraParameters: {
    angle: string;
    focus: string;
    movement: string;
    [key: string]: any; // Allow additional camera parameters
  };
  actions: string[]; // List of actions to be performed
  behaviors: string[]; // List of character/object behaviors
  rawText: string; // Original unstructured text response from LLM (for debugging)
  createdAt: Date; // Timestamp when parameters were generated
  summary: string;
  voice?: string; // Keywords extracted for voice generation
}

// GeneratedImage: Image file created from scene parameters with associated metadata
export interface GeneratedImage {
  id: string;
  sceneParametersId: string; // Reference to the scene parameters used to generate the image
  taskId: string; // The task ID from the image generation API (for tracking status)
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED'; // Current status
  url?: string; // URL of the generated image (when available)
  promptUsed: string; // The actual prompt used by the image generation service
  createdAt: Date; // Timestamp when generation was initiated
  completedAt?: Date; // Timestamp when generation was completed
  retryCount: number; // Number of retry attempts
}

// VideoOutput: Video file created from image sequence with start/end image designation
export interface VideoOutput {
  id: string;
  startImageId: string; // Reference to the start image in the sequence
  endImageId: string; // Reference to the end image in the sequence
  taskId: string; // The task ID from the video generation API (for tracking status)
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED'; // Current status
  videoUrl?: string; // URL of the generated video (when available)
  promptUsed: string; // The actual prompt used by the video generation service
  createdAt: Date; // Timestamp when generation was initiated
  completedAt?: Date; // Timestamp when generation was completed
  retryCount: number; // Number of retry attempts
  resolution: string; // Video resolution (e.g., "480P")
}

// Session: Track multi-step user sessions and maintain state across the three steps
export interface Session {
  id: string;
  userId?: string; // Identifier for the user
  currentStep: 1 | 2 | 3; // Current step in the process (1-3)
  state: {
    step1?: {
      textInput: string;
      sceneParams?: SceneParameters;
      status: 'idle' | 'loading' | 'success' | 'error';
      error?: string;
    };
    step2?: {
      images?: GeneratedImage[];
      status: 'idle' | 'loading' | 'success' | 'error';
      error?: string;
    };
    step3?: {
      video?: VideoOutput;
      status: 'idle' | 'loading' | 'success' | 'error';
      error?: string;
    };
  }; // Serialized state of all three steps for this session
  createdAt: Date; // Timestamp when session was created
  lastActivityAt: Date; // Timestamp of last user activity
}

// API Request/Response Types

// Text to Scene API
export interface TextToSceneRequest {
  text: string;
  systemPrompt?: string;
}

export interface TextToSceneResponse {
  status: 'success' | 'error';
  data?: SceneParameters;
  message?: string;
}

// Image Generation API
export interface ImageGenerationRequest {
  prompt: string;
  n?: number;
  size?: string;
}

export interface ImageGenerationResponse {
  status: 'success' | 'error';
  taskId?: string;
  message?: string;
}

export interface ImageStatusResponse {
  status: 'success' | 'error';
  data?: {
    taskId: string;
    taskStatus: 'PENDING' | 'SUCCEEDED' | 'FAILED';
    url?: string;
    message?: string;
  };
}

// Voice Generation API
export interface VoiceGenerationRequest {
  text: string;
  voice?: string;
  language_type?: string;
  model?: string;
}

export interface VoiceOutput {
  id: string;
  textInputId: string; // Reference to the original text input
  taskId: string; // The task ID from the voice generation API (for tracking status)
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED'; // Current status
  audioUrl?: string; // URL of the generated audio (when available)
  promptUsed: string; // The actual text used by the voice generation service
  createdAt: Date; // Timestamp when generation was initiated
  completedAt?: Date; // Timestamp when generation was completed
  retryCount: number; // Number of retry attempts
}

export interface VoiceGenerationResponse {
  status: 'success' | 'error';
  taskId?: string;
  message?: string;
}

export interface VoiceStatusResponse {
  status: 'success' | 'error';
  data?: {
    taskId: string;
    taskStatus: 'PENDING' | 'SUCCEEDED' | 'FAILED';
    audioUrl?: string;
    message?: string;
  };
}

// Video Generation API
export interface VideoGenerationRequest {
  startImage: string; // Base64 encoded image data
  endImage: string; // Base64 encoded image data
  prompt: string;
  resolution?: string;
}

export interface VideoGenerationResponse {
  status: 'success' | 'error';
  taskId?: string;
  message?: string;
}

export interface VideoStatusResponse {
  status: 'success' | 'error';
  data?: {
    taskId: string;
    taskStatus: 'PENDING' | 'SUCCEEDED' | 'FAILED';
    videoUrl?: string;
    message?: string;
  };
}