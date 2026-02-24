'use client';

import React, { useState, useRef } from 'react';
import { Button } from '../ui/button';
import AudioPlayer from '../voice/audio-player';
import { DownloadIcon, PlayIcon, SquareIcon } from 'lucide-react';

interface AudioVideoSynchroProps {
  audioUrl?: string;
  videoUrl?: string;
  audioTitle?: string;
  videoTitle?: string;
}

const AudioVideoSynchro: React.FC<AudioVideoSynchroProps> = ({ 
  audioUrl, 
  videoUrl, 
  audioTitle = 'Generated Audio', 
  videoTitle = 'Generated Video' 
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [syncMode, setSyncMode] = useState<'audio-only' | 'video-only' | 'sync'>('sync');
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handlePlay = () => {
    if (syncMode === 'audio-only' && audioRef.current) {
      audioRef.current.play();
    } else if (syncMode === 'video-only' && videoRef.current) {
      videoRef.current.play();
    } else if (syncMode === 'sync' && audioRef.current && videoRef.current) {
      // Play both in sync
      audioRef.current.play();
      videoRef.current.play();
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    if (audioRef.current) audioRef.current.pause();
    if (videoRef.current) videoRef.current.pause();
    setIsPlaying(false);
  };

  const handleSyncToggle = () => {
    const modes: Array<'audio-only' | 'video-only' | 'sync'> = ['sync', 'audio-only', 'video-only'];
    const currentIndex = modes.indexOf(syncMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    setSyncMode(modes[nextIndex]);
  };

  if (!audioUrl && !videoUrl) {
    return (
      <div className="text-gray-500 italic p-4 text-center">
        No audio or video available for synchronization
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 border rounded-lg bg-white">
      <div className="flex flex-wrap gap-2 justify-center">
        <Button 
          variant={syncMode === 'sync' ? 'default' : 'outline'} 
          onClick={() => setSyncMode('sync')}
          size="sm"
        >
          Sync Audio & Video
        </Button>
        <Button 
          variant={syncMode === 'audio-only' ? 'default' : 'outline'} 
          onClick={() => setSyncMode('audio-only')}
          size="sm"
        >
          Audio Only
        </Button>
        <Button 
          variant={syncMode === 'video-only' ? 'default' : 'outline'} 
          onClick={() => setSyncMode('video-only')}
          size="sm"
        >
          Video Only
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {audioUrl && (
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2 text-center">{audioTitle}</h3>
            <AudioPlayer audioUrl={audioUrl} />
            <audio ref={audioRef} src={audioUrl} className="hidden" />
          </div>
        )}

        {videoUrl && (
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2 text-center">{videoTitle}</h3>
            <div className="flex flex-col items-center">
              <video 
                ref={videoRef} 
                src={videoUrl} 
                controls 
                className="w-full max-w-md rounded-lg border"
              />
              <div className="mt-2 text-sm text-gray-600">
                {videoUrl.substring(videoUrl.lastIndexOf('/') + 1)}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 justify-center">
        <Button 
          onClick={isPlaying ? handlePause : handlePlay}
          disabled={!(audioUrl || videoUrl)}
        >
          {isPlaying ? (
            <>
              <SquareIcon className="h-4 w-4 mr-2" />
              Pause
            </>
          ) : (
            <>
              <PlayIcon className="h-4 w-4 mr-2" />
              Play Together
            </>
          )}
        </Button>

        {audioUrl && (
          <a 
            href={audioUrl} 
            download="generated-audio.wav"
            className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md border border-gray-300"
          >
            <DownloadIcon className="h-4 w-4 mr-2" />
            Download Audio
          </a>
        )}
        
        {videoUrl && (
          <a 
            href={videoUrl} 
            download="generated-video.mp4"
            className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md border border-gray-300"
          >
            <DownloadIcon className="h-4 w-4 mr-2" />
            Download Video
          </a>
        )}
      </div>
    </div>
  );
};

export default AudioVideoSynchro;