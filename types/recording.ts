/**
 * Types et interfaces pour le système d'enregistrement
 */

/**
 * Configuration d'enregistrement
 */
export interface RecordingConfig {
  mode: 'video' | 'screenshot';
  quality: 'low' | 'medium' | 'high' | 'ultra';
  includeAudio: boolean;
  includeMicrophone: boolean;
  maxDuration: number;
  frameRate: 30 | 60;
}

/**
 * État d'enregistrement
 */
export type RecordingState = 'idle' | 'recording' | 'paused' | 'processing';

/**
 * Métadonnées d'enregistrement
 */
export interface Recording {
  id: number;
  type: 'video' | 'screenshot';
  filename: string;
  filepath: string;
  thumbnail?: string;
  duration?: number;
  size: number;
  quality: string;
  createdAt: string;
  tags?: string;
  isFavorite: boolean;
}

/**
 * Configuration de qualité d'enregistrement
 */
export interface QualitySettings {
  width: number;
  height: number;
  bitrate: number;
}

/**
 * Résolution qualité par type
 */
export const QUALITY_MAP: Record<RecordingConfig['quality'], QualitySettings> = {
  'low': {
    width: 480,
    height: 854,
    bitrate: 1000000,
  },
  'medium': {
    width: 720,
    height: 1280,
    bitrate: 2500000,
  },
  'high': {
    width: 1080,
    height: 1920,
    bitrate: 5000000,
  },
  'ultra': {
    width: 1440,
    height: 2560,
    bitrate: 10000000,
  },
};
