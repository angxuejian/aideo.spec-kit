'use client';

import React from 'react';
import { Button } from '../ui/button';
import { RotateCcwIcon } from 'lucide-react';

interface RetryButtonProps {
  onRetry: () => void;
  disabled?: boolean;
}

const RetryButton: React.FC<RetryButtonProps> = ({ onRetry, disabled = false }) => {
  return (
    <Button 
      onClick={onRetry}
      disabled={disabled}
      variant="outline"
      className="flex items-center"
    >
      <RotateCcwIcon className="h-4 w-4 mr-2" />
      Retry Generation
    </Button>
  );
};

export default RetryButton;