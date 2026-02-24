'use client';

import React, { useState, useRef } from 'react';
import { Button } from '../ui/button';

interface AudioPlayerProps {
  audioUrl?: string;
  onPlay?: () => void;
  onPause?: () => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioUrl, onPlay, onPause }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const handlePlay = () => {
    if (audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
      if (onPlay) onPlay();
    }
  };

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      if (onPause) onPause();
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
  };

  if (!audioUrl) {
    return <div className="text-gray-500 italic">No audio available</div>;
  }

  return (
    <div className="flex flex-col items-center space-y-2 p-4 border rounded-lg bg-white w-full">
      <audio
        ref={audioRef}
        src={audioUrl}
        onEnded={handleEnded}
        className="hidden"
      />
      <div className="flex items-center space-x-4">
        <Button
          onClick={isPlaying ? handlePause : handlePlay}
          variant="outline"
        >
          {isPlaying ? 'Pause' : 'Play'}
        </Button>
      </div>
      <div className="w-full text-sm text-gray-600" title={audioUrl}>
        <p><strong>Audio URL:</strong> <a href={audioUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline truncate max-w-full inline-block align-bottom">{audioUrl}</a></p>
      </div>
    </div>
  );
};

export default AudioPlayer;