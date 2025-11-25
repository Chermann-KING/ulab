/**
 * Hook personnalisé pour gérer l'état d'enregistrement
 */

import { useState, useCallback, useRef } from 'react';
import { RecordingService } from '../services/RecordingService';
import { RecordingConfig, RecordingState } from '../types/recording';

interface UseRecordingReturn {
  recordingState: RecordingState;
  duration: number;
  startRecording: (config: RecordingConfig) => Promise<void>;
  stopRecording: (config: RecordingConfig) => Promise<string>;
  pauseRecording: () => Promise<void>;
  resumeRecording: () => Promise<void>;
  takeScreenshot: () => Promise<string>;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Hook pour gérer l'enregistrement vidéo
 */
export const useRecording = (): UseRecordingReturn => {
  const serviceRef = useRef(new RecordingService());
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Timer pour la durée
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startRecording = useCallback(
    async (config: RecordingConfig) => {
      try {
        setIsLoading(true);
        setError(null);
        setDuration(0);

        await serviceRef.current.startRecording(config);
        setRecordingState('recording');
        startTimer();
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Erreur inconnue');
        setError(error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [startTimer]
  );

  const stopRecording = useCallback(
    async (config: RecordingConfig): Promise<string> => {
      try {
        setIsLoading(true);
        setError(null);
        stopTimer();

        const fileUri = await serviceRef.current.stopRecording(config);
        setRecordingState('idle');
        setDuration(0);

        return fileUri;
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Erreur inconnue');
        setError(error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [stopTimer]
  );

  const pauseRecording = useCallback(async () => {
    try {
      setError(null);
      stopTimer();

      await serviceRef.current.pauseRecording();
      setRecordingState('paused');
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erreur inconnue');
      setError(error);
      throw error;
    }
  }, [stopTimer]);

  const resumeRecording = useCallback(async () => {
    try {
      setError(null);

      await serviceRef.current.resumeRecording();
      setRecordingState('recording');
      startTimer();
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erreur inconnue');
      setError(error);
      throw error;
    }
  }, [startTimer]);

  const takeScreenshot = useCallback(async (): Promise<string> => {
    try {
      setIsLoading(true);
      setError(null);

      const uri = await serviceRef.current.takeScreenshot();
      return uri;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erreur inconnue');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    recordingState,
    duration,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    takeScreenshot,
    isLoading,
    error,
  };
};
