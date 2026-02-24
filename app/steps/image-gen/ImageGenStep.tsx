'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { GeneratedImage } from '@/lib/types';

// Define the form schema using Zod
const ImageGenerationSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required').max(1000, 'Prompt is too long'),
});

type ImageGenerationFormData = z.infer<typeof ImageGenerationSchema>;

interface ImageGenStepProps {
  summary?: string; // Optional scene parameters from step 1
  images?: GeneratedImage[]; // Optional images from step 2
  onImagesGenerated?: (images: GeneratedImage[]) => void;
}

// Michael Jordan sits alone in a quiet locker room after a game, leisurely peeling and eating an orange. The warm lighting and relaxed posture convey a rare moment of calm for the legendary athlete, captured in a cinematic medium close-up that emphasizes texture, expression, and stillness.
const ImageGenStep: React.FC<ImageGenStepProps> = ({ summary, onImagesGenerated, images }) => {
  const [loading, setLoading] = useState(false);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [taskId, setTaskId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ImageGenerationFormData>({
    resolver: zodResolver(ImageGenerationSchema),
    defaultValues: {
      prompt: summary || '', // Pre-populate with scene params if available
    }
  });

  // Poll for image generation status
  const pollForStatus = async (id: string) => {
    try {
      const response = await fetch(`/api/image-gen/${id}`, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Failed to get image generation status');
      }

      const result = await response.json();

      if (result.status === 'success' && result.data) {
        if (result.data.taskStatus === 'SUCCEEDED' && result.data.url) {
          // Create a GeneratedImage object from the API response
          const image: GeneratedImage = {
            id: `img-${Date.now()}`,
            sceneParametersId: `scene-${Date.now()}`, // In real app, would be passed in
            taskId: result.data.taskId,
            status: 'SUCCEEDED',
            url: result.data.url,
            promptUsed: result.data.promptUsed || result.data.url, // Using URL as placeholder
            createdAt: new Date(),
            completedAt: new Date(),
            retryCount: 0,
          };
  
          setGeneratedImages([image]);
          setPolling(false);
          setTaskId(null);

          // Call the callback if provided
          if (onImagesGenerated) {
            onImagesGenerated([image]);
          }
          return;
        } else if (result.data.taskStatus === 'FAILED') {
          setError('Image generation failed');
          setPolling(false);
          setTaskId(null);
          return;
        }
      }

      // Continue polling after delay
      setTimeout(() => pollForStatus(id), 5000); // Poll every 5 seconds
    } catch (err) {
      setPolling(false);
      setTaskId(null);
      const errorMessage = err instanceof Error ? err.message : 'An error occurred while checking status';
      setError(errorMessage);
      console.error('Error checking image status:', err);
    }
  };

  const onSubmit = async (data: ImageGenerationFormData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/image-gen', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: data.prompt }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to initiate image generation');
      }

      const result = await response.json();
      if (result.status === 'success' && result.taskId) {
        setTaskId(result.taskId);
        setPolling(true);

        // Start polling for status
        pollForStatus(result.taskId);
      } else {
        throw new Error(result.message || 'Unknown error occurred');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      console.error('Error initiating image generation:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = async () => {
    if (!summary) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/image-gen', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: summary }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to retry image generation');
      }

      const result = await response.json();
      if (result.status === 'success' && result.taskId) {
        setTaskId(result.taskId);
        setPolling(true);

        // Start polling for status
        pollForStatus(result.taskId);
      } else {
        throw new Error(result.message || 'Unknown error occurred');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      console.error('Error retrying image generation:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (imageUrl: string, index: number) => {
    // Create a temporary link and trigger download
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `generated-image-${index + 1}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="step-container">
      <h2 className="step-title">Step 2: Scene to Image Generation</h2>
      
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div>
          <label htmlFor="prompt" className="block mb-2 font-medium">
            Scene prompt for image generation:
          </label>
          <textarea
            id="prompt"
            className={`w-full min-h-[120px] p-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-black transition-all duration-200 bg-white ${errors.prompt ? 'border-red-500' : ''}`}
            placeholder="Enter your scene prompt here..."
            {...register('prompt')}
          />
          {errors.prompt && (
            <p className="text-red-500 text-sm mt-1">{errors.prompt.message}</p>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading || polling}
            className={`bg-black text-white font-medium py-2 px-4 rounded-md hover:bg-gray-800 transition-colors ${loading || polling ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {loading ? 'Generating...' : 'Generate Image'}
          </button>

          {/* {summary && (
            <button
              type="button"
              onClick={handleRetry}
              disabled={loading || polling}
              className={`bg-gray-200 text-black font-medium py-2 px-4 rounded-md hover:bg-gray-300 transition-colors ${loading || polling ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Retry with Step 1 Prompt
            </button>
          )} */}

          <button
            type="button"
            onClick={() => {
              reset();
              setError(null);
              setGeneratedImages([]);
              setTaskId(null);
              setPolling(false);
            }}
            className="bg-white text-black font-medium py-2 px-4 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors"
          >
            Reset
          </button>
        </div>
      </form>

      {error && (
        <div className="status-indicator status-error">
          Error: {error}
        </div>
      )}

      {(loading || polling) && (
        <div className="status-indicator status-pending">
          {loading 
            ? 'Initiating image generation...' 
            : `Polling for image status... (Task ID: ${taskId})`}
        </div>
      )}

      {images && images.length > 0 && (
        <div className="mt-4">
          <h3 className="font-bold mb-2">Generated Images:</h3>
          <div className="image-grid">
            {images.map((image, index) => (
              <div key={image.id} className="image-card">
                {image.url ? (
                  <>
                    <img 
                      src={image.url} 
                      alt={`Generated scene ${index + 1}`} 
                      className="w-[200px] h-[200px]"
                    />
                    <div className="p-2">
                      <button
                        onClick={() => handleDownload(image.url!, index)}
                        className="bg-white text-black font-medium py-2 px-4 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors w-full"
                      >
                        Download
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="p-4 text-center">
                    <p>Image not available</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageGenStep;