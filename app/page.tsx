'use client';

import React, { useState } from 'react';
import TextInputStep from './steps/text-input/TextInputStep';
import ImageGenStep from './steps/image-gen/ImageGenStep';
import VideoGenStep from './steps/video-gen/VideoGenStep';
import { SceneParameters, GeneratedImage, VideoOutput, VoiceOutput } from '@/lib/types';

const HomePage = () => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [sceneParams, setSceneParams] = useState<SceneParameters | null>(null);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [generatedVideo, setGeneratedVideo] = useState<VideoOutput | null>(null);
  const [generatedVoice, setGeneratedVoice] = useState<VoiceOutput | null>(null);

  const handleSceneGenerated = (scene: SceneParameters) => {
    setSceneParams(scene);
    // Optionally move to the next step
    setCurrentStep(2);
  };

  const handleImagesGenerated = (images: GeneratedImage[]) => {
    setGeneratedImages(prev => [...prev, ...images]);
    // Optionally move to the next step
    setCurrentStep(3);
  };

  const handleVideoGenerated = (video: VideoOutput) => {
    // Handle video generation completion if needed
    setGeneratedVideo(video);
  };

  const handleVoiceGenerated = (voice: VoiceOutput) => {
    setGeneratedVoice(voice);
  };


  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Aideo.spec-kit</h1>
        <div className="flex flex-wrap justify-center gap-1">
          <button
            className={`px-3 py-2 rounded text-sm ${currentStep === 1 ? 'bg-black text-white' : 'bg-gray-200'}`}
            onClick={() => setCurrentStep(1)}
            disabled={currentStep !== 1 && !sceneParams?.summary}
          >
            Step 1: Text
          </button>
          <button
            className={`px-3 py-2 rounded text-sm ${currentStep === 2 ? 'bg-black text-white' : 'bg-gray-200'}`}
            onClick={() => setCurrentStep(2)}
            disabled={currentStep !== 2 && !sceneParams?.summary}
          >
            Step 2: Images
          </button>
          <button
            className={`px-3 py-2 rounded text-sm ${currentStep === 3 ? 'bg-black text-white' : 'bg-gray-200'}`}
            onClick={() => setCurrentStep(3)}
            disabled={currentStep !== 3 && generatedImages.length === 0}
          >
            Step 3: Video & Voice
          </button>
          <a
            href="/auto-video"
            className="px-3 py-2 rounded text-sm bg-gray-800 text-white hover:bg-gray-700 transition-colors"
          >
            Auto-Generate Video
          </a>
        </div>
      </div>

      {currentStep === 1 && (
        <TextInputStep summary={sceneParams?.summary} onSceneGenerated={handleSceneGenerated} />
      )}

      {currentStep === 2 && (
        <ImageGenStep
          summary={sceneParams?.summary}
          images={generatedImages}
          onImagesGenerated={handleImagesGenerated}
        />
      )}

      {currentStep === 3 && (
        <VideoGenStep
          summary={sceneParams?.summary}
          images={generatedImages.map(img => img.url).filter(url => url) as string[]}
          video={generatedVideo}
          voice={generatedVoice}
          onVideoGenerated={handleVideoGenerated}
          onVoiceGenerated={handleVoiceGenerated}
        />
      )}

      <div className="mt-8 text-center text-gray-500">
        <p>Powered by Aideo.spec-kit - Generate videos from text descriptions with AI</p>
      </div>
    </div>
  );
};

export default HomePage;