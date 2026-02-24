// Types for text-to-voice functionality

export interface VoiceGenerationParams {
  text: string;
  voice?: string; // e.g., "Cherry"
  language_type?: string; // e.g., "Chinese"
  model?: string; // default: "qwen3-tts-flash"
}

export interface VoiceGenerationResponse {
  status_code: number;
  request_id: string;
  code?: string;
  message?: string;
  output: {
    text: string | null;
    finish_reason: string;
    choices: any[] | null;
    audio: {
      data: string;
      url: string;
      id: string;
      expires_at: number;
    };
  };
  usage: {
    input_tokens: number;
    output_tokens: number;
    characters: number;
  };
}

export interface VoiceGenerationError {
  error: {
    message: string;
    code?: string;
  };
}