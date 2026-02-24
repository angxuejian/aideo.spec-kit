'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { SceneParameters } from '@/lib/types';

// Define the form schema using Zod
const TextToSceneSchema = z.object({
  text: z
    .string()
    .min(1, 'Text description is required')
    .max(1000, 'Text is too long'),
});

type TextToSceneFormData = z.infer<typeof TextToSceneSchema>;

interface TextInputStepProps {
  summary?: string;
  onSceneGenerated?: (sceneParams: SceneParameters) => void;
}

const TextInputStep: React.FC<TextInputStepProps> = ({ onSceneGenerated, summary }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sceneOutput, setSceneOutput] = useState<SceneParameters | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TextToSceneFormData>({
    resolver: zodResolver(TextToSceneSchema),
  });

  const onSubmit = async (data: TextToSceneFormData) => {
    setLoading(true);
    setError(null);
    setSceneOutput(null);

    try {
      const response = await fetch('/api/text-to-scene', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: data.text }), // No custom system prompt for this step
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || 'Failed to generate scene parameters'
        );
      }

      const result = await response.json();
      if (result.status === 'success' && result.data) {
        setSceneOutput(result.data)
        onSceneGenerated && onSceneGenerated(result.data)
        // setSceneOutput(prev => {

        //   if (!prev) {
        //     return {
        //       id: '', // 临时空值，后续可根据业务补充
        //       textInputId: '',
        //       sceneDescription: '',
        //       cameraParameters: {
        //         angle: '',
        //         focus: '',
        //         movement: '',
        //       },
        //       actions: [],
        //       behaviors: [],
        //       createdAt: new Date(),
        //       rawText: result.data.rawText,
        //       summary: result.data.summary,
        //     };
        //   } else {
        //     return {
        //       ...prev,
        //       rawText: result.data.rawText,
        //       summary: result.data.summary,
        //     };
        //   }
        // });
      } else {
        throw new Error(result.message || 'Unknown error occurred');
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      console.error('Error generating scene parameters:', err);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="step-container">
      <h2 className="step-title">Step 1: Text to Scene Parameters</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div>
          <label htmlFor="text" className="block mb-2 font-medium">
            Describe your scene:
          </label>
          <textarea
            id="text"
            className={`w-full min-h-[120px] p-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-black transition-all duration-200 bg-white ${errors.text ? 'border-red-500' : ''}`}
            placeholder="Enter your text description here..."
            {...register('text')}
          />
          {errors.text && (
            <p className="text-red-500 text-sm mt-1">{errors.text.message}</p>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className={`bg-black text-white font-medium py-2 px-4 rounded-md hover:bg-gray-800 transition-colors ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {loading ? 'Generating...' : 'Generate Scene Parameters'}
          </button>

          <button
            type="button"
            onClick={() => {
              reset();
              setError(null);
              setSceneOutput(null);
            }}
            className="bg-white text-black font-medium py-2 px-4 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors"
          >
            Reset
          </button>
        </div>
      </form>

      {error && (
        <div className="status-indicator status-error">Error: {error}</div>
      )}

      {loading && (
        <div className="status-indicator status-pending">
          Processing your text with AI...
        </div>
      )}

      {summary && !loading && (
        <div className="mt-4 p-4 border border-gray-300 rounded">
          <h3 className="font-bold mb-2">Generated Scene Parameters:</h3>
          <div className="bg-gray-100 p-3 rounded">
            <p className='mb-5'>
              {/* <strong>Summary: </strong> */}
              {summary}
            </p>
            
            {/* <p>
              <strong>RawText: </strong>
              {sceneOutput.rawText}
            </p> */}
          </div>
        </div>
      )}
    </div>
  );
};

export default TextInputStep;
