import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Session management utilities
export const sessionService = {
  // Create a new session
  createSession: function(): string {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return sessionId;
  },

  // Store session data in localStorage
  storeSessionData: function(sessionId: string, data: any): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`session_${sessionId}`, JSON.stringify(data));
    }
  },

  // Retrieve session data from localStorage
  getSessionData: function(sessionId: string): any {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(`session_${sessionId}`);
      return stored ? JSON.parse(stored) : null;
    }
    return null;
  },

  // Clear session data
  clearSession: function(sessionId: string): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(`session_${sessionId}`);
    }
  },

  // Update specific step data in session
  updateStepData: function(sessionId: string, step: number, data: any): void {
    const currentData = this.getSessionData(sessionId) ?? {};
    const updatedData = {
      ...currentData,
      [`step${step}`]: {
        ...currentData?.[`step${step}`],
        ...data
      }
    };
    this.storeSessionData(sessionId, updatedData);
  }
};

// Type validation utilities
export const isSceneParameters = (obj: any): obj is any => {
  return obj &&
    typeof obj.id === 'string' &&
    typeof obj.sceneDescription === 'string' &&
    obj.cameraParameters &&
    Array.isArray(obj.actions) &&
    Array.isArray(obj.behaviors);
};

export const isGeneratedImage = (obj: any): obj is any => {
  return obj &&
    typeof obj.id === 'string' &&
    typeof obj.status === 'string' &&
    ['PENDING', 'SUCCEEDED', 'FAILED'].includes(obj.status);
};

export const isVideoOutput = (obj: any): obj is any => {
  return obj &&
    typeof obj.id === 'string' &&
    typeof obj.status === 'string' &&
    ['PENDING', 'SUCCEEDED', 'FAILED'].includes(obj.status);
};

// Helper to convert image to base64
export const convertImageToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

// Helper to generate a unique ID
export const generateId = (): string => {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};