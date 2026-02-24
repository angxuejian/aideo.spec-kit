'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { VideoOutput, VoiceOutput, VoiceGenerationRequest } from '@/lib/types';
import AudioDownloadButton from '../../components/voice/audio-download-button';
import { Button } from '../../components/ui/button';
import { Label } from '../../components/ui/label';

// Define the form schema using Zod
const VideoGenerationSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required').max(1000, 'Prompt is too long'),
  startImage: z.string().min(1, 'Start image is required'),
  endImage: z.string().min(1, 'End image is required'),
});

type VideoGenerationFormData = z.infer<typeof VideoGenerationSchema>;

interface VideoGenStepProps {
  summary?: string; // Optional scene parameters from step 1
  images?: string[]; // Optional images from step 2
  video?: VideoOutput | null;
  voice?: VoiceOutput | null;
  onVideoGenerated?: (video: VideoOutput) => void;
  onVoiceGenerated?: (voice: VoiceOutput) => void;
}

const VideoGenStep: React.FC<VideoGenStepProps> = ({ images, onVideoGenerated, onVoiceGenerated, summary, video, voice }) => {
  const [loading, setLoading] = useState(false);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedVideo, setGeneratedVideo] = useState<VideoOutput | null>(null);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [selectedStartImage, setSelectedStartImage] = useState<string | null>(null);
  const [selectedEndImage, setSelectedEndImage] = useState<string | null>(null);

  // Voice generation state
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [currentVoice, setCurrentVoice] = useState<VoiceOutput | null>(voice || null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceTaskId, setVoiceTaskId] = useState<string | null>(null);

  // If images are provided, set the first and last as defaults
  React.useEffect(() => {
    if (images && images.length > 0) {
      setSelectedStartImage(images[0]);
      setSelectedEndImage(images[images.length - 1]);
    }
  }, [images]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<VideoGenerationFormData>({
    resolver: zodResolver(VideoGenerationSchema),
    defaultValues: {
      prompt: summary || '',
      startImage: selectedStartImage || '',
      endImage: selectedEndImage || '',
    }
  });

  // Update form values when selected images change
  React.useEffect(() => {
    setValue('startImage', selectedStartImage || '');
  }, [selectedStartImage, setValue]);

  React.useEffect(() => {
    setValue('endImage', selectedEndImage || '');
  }, [selectedEndImage, setValue]);

  // Poll for video generation status
  const pollForStatus = async (id: string) => {
    try {
      const response = await fetch(`/api/video-gen/${id}`, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error('Failed to get video generation status');
      }

      const result = await response.json();

      if (result.status === 'success' && result.data) {
        if (result.data.taskStatus === 'SUCCEEDED' && result.data.videoUrl) {
          // Create a VideoOutput object from the API response
          const video: VideoOutput = {
            id: `vid-${Date.now()}`,
            startImageId: `img-${Date.now()}`, // In real app, would be passed in
            endImageId: `img-${Date.now()}`, // In real app, would be passed in
            taskId: result.data.taskId,
            status: 'SUCCEEDED',
            videoUrl: result.data.videoUrl,
            promptUsed: result.data.promptUsed || 'Video generation',
            createdAt: new Date(),
            completedAt: new Date(),
            retryCount: 0,
            resolution: '480P', // Default resolution
          };

          setGeneratedVideo(video);
          setPolling(false);
          setTaskId(null);

          // Call the callback if provided
          if (onVideoGenerated) {
            onVideoGenerated(video);
          }
          return;
        } else if (result.data.taskStatus === 'FAILED') {
          setError('Video generation failed');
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
      console.error('Error checking video status:', err);
    }
  };

  // Voice generation function
  const handleVoiceGeneration = async () => {
    if (!summary) {
      setVoiceError('Summary is required for voice generation');
      return;
    }

    setIsGeneratingVoice(true);
    setVoiceError(null);

    try {
      const requestBody: VoiceGenerationRequest = {
        text: summary,
        voice: 'Cherry', // Default voice
        language_type: 'Chinese' // Default language
      };

      const response = await fetch('/api/text-to-voice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Voice generation failed');
      }

      const result = await response.json();

      // Create a VoiceOutput object from the API response
      const newVoice: VoiceOutput = {
        id: result.request_id,
        textInputId: '', // We can set this based on the original text input
        taskId: result.output.audio.id,
        status: 'SUCCEEDED',
        audioUrl: result.output.audio.url,
        promptUsed: summary,
        createdAt: new Date(),
        completedAt: new Date(),
        retryCount: 0
      };

      setCurrentVoice(newVoice);
      if (onVoiceGenerated) {
        onVoiceGenerated(newVoice);
      }
    } catch (err) {
      setVoiceError(err instanceof Error ? err.message : 'An unknown error occurred');
      console.error('Voice generation error:', err);
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  const onSubmit = async (data: VideoGenerationFormData) => {
    setLoading(true);
    setError(null);

    try {
      // Note: In a real implementation, we'd convert the image URLs to base64 data URLs
      // For now, we're using the URLs directly as placeholders
      const response = await fetch('/api/video-gen', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          startImage: data.startImage,
          // endImage: data.endImage,
          prompt: data.prompt
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to initiate video generation');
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
      console.error('Error initiating video generation:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = async () => {
    if (!selectedStartImage || !selectedEndImage) return;

    setLoading(true);
    setError(null);

    try {
      // For retry, we'll use the same images but with a potentially new prompt
      const data = {
        startImage: selectedStartImage,
        endImage: selectedEndImage,
        prompt: `Transition from selected image to selected image: ${selectedStartImage} to ${selectedEndImage}`,
      };

      const response = await fetch('/api/video-gen', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to retry video generation');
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
      console.error('Error retrying video generation:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (videoUrl: string) => {
    // Create a temporary link and trigger download
    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = `generated-video.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle image selection from provided images
  const handleStartImageSelect = (image: string) => {
    setSelectedStartImage(image);
  };

  const handleEndImageSelect = (image: string) => {
    setSelectedEndImage(image);
  };


  return (
    <div className="step-container">
      <h2 className="step-title mb-6">Step 3: Image Sequence to Video Generation</h2>

        {/* Voice Generation Section */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-4 mb-6">
            <Button
              onClick={handleVoiceGeneration}
              disabled={isGeneratingVoice || !summary}
              className="px-6 py-3"
            >
              {isGeneratingVoice ? 'Generating...' : 'Generate Voice'}
            </Button>

            {currentVoice && currentVoice.status === 'SUCCEEDED' && currentVoice.audioUrl && (
              <>
                <button
                  onClick={() => {
                    const audio = new Audio(currentVoice.audioUrl);
                    audio.play().catch(e => console.error("Audio playback failed:", e));
                  }}
                  className="bg-white text-black font-medium py-2 px-4 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors"
                >
                  Play
                </button>
                <AudioDownloadButton audioUrl={currentVoice.audioUrl} />
              </>
            )}
          </div>

          {voiceError && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg">
              Error: {voiceError}
            </div>
          )}
        </div>

        {/* Video Generation Section */}
        <div>
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div>
              <label htmlFor="prompt" className="block mb-2 font-medium">
                Prompt for video generation:
              </label>
              <textarea
                id="prompt"
                className={`w-full min-h-[120px] p-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-black transition-all duration-200 bg-white ${errors.prompt ? 'border-red-500' : ''}`}
                placeholder="Enter your video prompt here..."
                {...register('prompt')}
              />
              {errors.prompt && (
                <p className="text-red-500 text-sm mt-1">{errors.prompt.message}</p>
              )}
            </div>

            {/* Image selection if available from step 2 */}
            {images && images.length > 0 && (
              <div className="mt-4">
                <h3 className="font-bold mb-2">Select Start Images:</h3>
                <div className="flex gap-4 mb-4">
                  <div className="flex-1">
                    {/* <label className="block mb-1">Start Image:</label> */}
                    <div className="grid h-[200px] grid-cols-6 grid-rows-1 gap-2">
                      {images.map((img, index) => (
                        <div
                          key={`start-${index}`}
                          className={`border rounded p-1 cursor-pointer ${selectedStartImage === img ? 'border-2 border-gray-900' : 'border-transparent'}`}
                          onClick={() => handleStartImageSelect(img)}
                        >
                          <img
                            src={img}
                            alt={`Start option ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* <div className="flex-1">
                    <label className="block mb-1">End Image:</label>
                    <div className="grid grid-cols-3 gap-2">
                      {images.map((img, index) => (
                        <div
                          key={`end-${index}`}
                          className={`border rounded p-1 cursor-pointer ${selectedEndImage === img ? 'border-2 border-blue-500' : ''}`}
                          onClick={() => handleEndImageSelect(img)}
                        >
                          <img
                            src={img}
                            alt={`End option ${index + 1}`}
                            className="w-full h-auto"
                          />
                        </div>
                      ))}
                    </div>
                  </div> */}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading || polling}
                className={`bg-black text-white font-medium py-2 px-4 rounded-md hover:bg-gray-800 transition-colors ${loading || polling ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {loading ? 'Generating...' : 'Generate Video'}
              </button>

              {/* {(selectedStartImage && selectedEndImage) && (
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={loading || polling}
                  className={`bg-gray-200 text-black font-medium py-2 px-4 rounded-md hover:bg-gray-300 transition-colors ${loading || polling ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  Retry
                </button>
              )} */}

              <button
                type="button"
                onClick={() => {
                  reset();
                  setError(null);
                  setGeneratedVideo(null);
                  setTaskId(null);
                  setPolling(false);
                  setSelectedStartImage(null);
                  setSelectedEndImage(null);
                }}
                className="bg-white text-black font-medium py-2 px-4 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors"
              >
                Reset
              </button>
            </div>
          </form>

          {error && (
            <div className="status-indicator status-error mt-4">
              Error: {error}
            </div>
          )}

          {(loading || polling) && (
            <div className="status-indicator status-pending mt-4">
              {loading
                ? 'Initiating video generation...'
                : `Polling for video status... (Task ID: ${taskId})`}
            </div>
          )}

          {video && !loading && (
            <div className="mt-4">
              <h3 className="font-bold mb-2">Generated Video:</h3>
              <div className="video-container">
                {video.videoUrl ? (
                  <>
                    <video
                      controls
                      width="100%"
                      height="auto"
                      className="w-[200px] h-[200px]"
                    >
                      <source src={video.videoUrl} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                    <div className="p-2">
                      <button
                        onClick={() => handleDownload(video.videoUrl!)}
                        className="bg-white text-black font-medium py-2 px-4 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors w-full"
                      >
                        Download Video
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="p-4 text-center">
                    <p>Video not available</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
    </div>
  );
};

export default VideoGenStep;