'use client';

import React from 'react';
import { Button } from '../ui/button';
import { DownloadIcon } from 'lucide-react';

interface AudioDownloadButtonProps {
  audioUrl?: string;
  fileName?: string;
}

const AudioDownloadButton: React.FC<AudioDownloadButtonProps> = ({ audioUrl, fileName = 'voice-generation.wav' }) => {
  const handleDownload = () => {
    if (!audioUrl) {
      alert('No audio file available for download');
      return;
    }

    // Create a temporary link for download
    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    document.body.removeChild(link);
  };

  return (
    <Button 
      onClick={handleDownload} 
      disabled={!audioUrl}
      variant="outline"
      className="flex items-center"
    >
      <DownloadIcon className="h-4 w-4 mr-2" />
      Download Audio
    </Button>
  );
};

export default AudioDownloadButton;