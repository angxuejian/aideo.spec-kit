'use client';

import React, { useState } from 'react';
import { SceneParameters, GeneratedImage, VoiceOutput, VideoOutput } from '@/lib/types';

const AutoVideoPage = () => {
  const [textInput, setTextInput] = useState<string>('');
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [videoResult, setVideoResult] = useState<string | null>(null);

  // This function will orchestrate the entire workflow
  const handleGenerateVideo = async () => {
    // Reset any previous errors or results
    setError(null);
    setVideoResult(null);
    setIsProcessing(true);
    
    try {
      // Step 1: Call text-to-scene API
      setCurrentStep('Processing text to scene...');

      // Determine system prompt based on voiceover toggle
      let systemPrompt;
      if (voiceEnabled) {
        // Enhanced prompt for voiceover scenarios
        systemPrompt = `You are a helpful assistant for generating scene parameters for video generation with voiceover. Include conversational elements suitable for voiceover.

Example prompt: A scene of urban fantasy art. An animated graffiti art character. A young man painted with spray paint, coming alive from a concrete wall. He raps in English at a rapid pace while striking a classic, energetic rapper pose. The scene is set at night under an urban railway bridge. Lighting comes from a single street lamp, creating a cinematic atmosphere full of high energy and amazing details. The audio part of the video consists entirely of his rap, without other dialogue or noise. Create similar dynamic, voiceover-suitable scenes based on the user's input.`;
      } else {
        systemPrompt = undefined; // Use default prompt
      }

      const sceneResponse = await fetch('/api/text-to-scene', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: textInput,
          systemPrompt: systemPrompt  // Pass the modified system prompt
        }),
      });

      if (!sceneResponse.ok) {
        const errorData = await sceneResponse.json();
        throw new Error(errorData.message || 'Text-to-scene generation failed');
      }

      const sceneData = await sceneResponse.json();
      if (!sceneData.data || !sceneData.data.summary) {
        throw new Error('Invalid scene data returned from API');
      }

      // Step 2: Use scene result to call image-gen API
      setCurrentStep('Generating images...');
      const imageResponse = await fetch('/api/image-gen', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: sceneData.data.summary || textInput
        }),
      });

      if (!imageResponse.ok) {
        const errorData = await imageResponse.json();
        throw new Error(errorData.message || 'Image generation failed');
      }

      const imageData = await imageResponse.json();
      let imageResult: string | null = null;

      // Poll for image generation completion
      if (imageData.taskId) {
        imageResult = await pollForImageResult(imageData.taskId);
      }

      if (!imageResult) {
        throw new Error('Failed to generate image');
      }

      // Step 3: If voiceover enabled, call text-to-voice API
      let voiceResult: string | null = null;
      if (voiceEnabled) {
        setCurrentStep('Generating voiceover...');

        // Use the voice text from scene result if available, otherwise use original text
        const voiceText = sceneData.data?.voice || textInput;

        const voiceResponse = await fetch('/api/text-to-voice', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: voiceText,
            voice: 'Cherry', // Default voice
            language_type: 'Chinese' // Default language
          }),
        });

        if (!voiceResponse.ok) {
          const errorData = await voiceResponse.json();
          throw new Error(errorData.message || 'Voice generation failed');
        }

        const voiceData = await voiceResponse.json();
        // Expected structure based on the API response format
        voiceResult = voiceData.output?.audio?.url || voiceData.audioUrl || null;

        if (!voiceResult) {
          throw new Error('Failed to generate voice');
        }
      }

      // Step 4: Call auto-video generation API with different patterns based on voiceover toggle
      setCurrentStep('Generating video...');

      const videoResponse = await fetch('/api/auto-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: sceneData.data.summary || textInput,
          startImage: imageResult, // Using image result as the source
          audioUrl: voiceResult, // Include voice result if voiceover is enabled
          voiceEnabled: voiceEnabled
        }),
      });

      if (!videoResponse.ok) {
        const errorData = await videoResponse.json();
        throw new Error(errorData.message || 'Video generation failed');
      }

      const videoData = await videoResponse.json();
      let videoResultUrl: string | null = null;

      // Poll for video generation completion
      if (videoData.taskId) {
        videoResultUrl = await pollForVideoResult(videoData.taskId);
      }
      
      if (videoResultUrl) {
        setVideoResult(videoResultUrl);
        setCurrentStep('Video generation complete!');
      } else {
        throw new Error('Failed to generate video');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      console.error('Auto video generation error:', err);
    } finally {
      setIsProcessing(false);
      setCurrentStep('');
    }
  };

  // Function to poll for image generation result
  const pollForImageResult = async (taskId: string): Promise<string | null> => {
    const pollInterval = 5000; // 5 seconds
    const maxAttempts = 24; // 2 minutes max wait time

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      await new Promise(resolve => setTimeout(resolve, pollInterval));

      const response = await fetch(`/api/image-gen/${taskId}`);
      if (!response.ok) {
        continue; // Try again
      }

      const data = await response.json();
      if (data.status === 'success' && data.data && data.data.taskStatus === 'SUCCEEDED') {
        return data.data.imageUrl || data.data.url; // Support both field names
      } else if (data.data && data.data.taskStatus === 'FAILED') {
        throw new Error('Image generation failed');
      }
    }

    throw new Error('Image generation timed out');
  };

  // Function to poll for video generation result
  const pollForVideoResult = async (taskId: string): Promise<string | null> => {
    const pollInterval = 10000; // 10 seconds
    const maxAttempts = 360; // 60 minutes max wait time

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      await new Promise(resolve => setTimeout(resolve, pollInterval));

      const response = await fetch(`/api/auto-video/${taskId}`);
      if (!response.ok) {
        continue; // Try again
      }

      const data = await response.json();
      if (data.status === 'success' && data.data && data.data.taskStatus === 'SUCCEEDED') {
        return data.data.videoUrl;
      } else if (data.data && data.data.taskStatus === 'FAILED') {
        console.log(data, '????')
        throw new Error(data.data.message);
      }
    }

    throw new Error('Video generation timed out');
  };

  // Function to handle download of the video
  const handleDownload = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `generated-video.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6 text-center">Auto Video Generator</h1>
      
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <div className="mb-6">
          <label htmlFor="text-input" className="block text-lg font-medium mb-2">
            Enter your text:
          </label>
          <textarea
            id="text-input"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            className="w-full p-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-black transition-all duration-200 min-h-[150px]"
            placeholder="Describe the scene or story you want to generate..."
            disabled={isProcessing}
          />
        </div>
        
        <div className="mb-6 flex items-center">
          <label className="flex items-center cursor-pointer">
            <div className="relative">
              <input
                type="checkbox"
                className="sr-only"
                checked={voiceEnabled}
                onChange={() => setVoiceEnabled(!voiceEnabled)}
                disabled={isProcessing}
              />
              <div 
                className={`block w-14 h-8 rounded-full ${voiceEnabled ? 'bg-black' : 'bg-gray-300'}`}
              ></div>
              <div 
                className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${voiceEnabled ? 'transform translate-x-6' : ''}`}
              ></div>
            </div>
            <div className="ml-3 text-lg font-medium">Include Voiceover</div>
          </label>
        </div>
        
        <div className="flex justify-center mb-6">
          <button
            onClick={handleGenerateVideo}
            disabled={isProcessing || !textInput.trim()}
            className={`px-6 py-3 rounded-md font-medium transition-colors ${
              isProcessing || !textInput.trim()
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-black text-white hover:bg-gray-800'
            }`}
          >
            {isProcessing ? 'Generating...' : 'Generate Video'}
          </button>
        </div>
        
        {currentStep && (
          <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-center">
            {currentStep}
          </div>
        )}
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg">
            Error: {error}
          </div>
        )}
      </div>
      
      {videoResult && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-center">Generated Video</h2>
          <div className="flex flex-col items-center">
            <video
              controls
              width="200"
              height="200"
              className="w-[200px] h-[200px] rounded-lg border"
            >
              <source src={videoResult} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <button
              onClick={() => handleDownload(videoResult)}
              className="mt-4 bg-white text-black font-medium py-2 px-4 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors"
            >
              Download Video
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AutoVideoPage;