// LoadingSpinner component
export const LoadingSpinner = () => {
  return (
    <div className="flex justify-center items-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
    </div>
  );
};

// ErrorDisplay component
interface ErrorDisplayProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorDisplay = ({ message, onRetry }: ErrorDisplayProps) => {
  return (
    <div className="status-indicator status-error">
      <div className="flex justify-between items-center">
        <span>{message}</span>
        {onRetry && (
          <button 
            onClick={onRetry} 
            className="btn btn-secondary text-xs px-2 py-1"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
};

// SuccessDisplay component
interface SuccessDisplayProps {
  message: string;
}

export const SuccessDisplay = ({ message }: SuccessDisplayProps) => {
  return (
    <div className="status-indicator status-success">
      {message}
    </div>
  );
};

// PendingDisplay component
interface PendingDisplayProps {
  message: string;
}

export const PendingDisplay = ({ message }: PendingDisplayProps) => {
  return (
    <div className="status-indicator status-pending">
      {message}
    </div>
  );
};