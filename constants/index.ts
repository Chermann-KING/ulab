/**
 * Constantes de l'application
 */

// Pagination
export const ITEMS_PER_PAGE = 20;

// Durée maximale d'enregistrement (en secondes)
export const DEFAULT_MAX_DURATION = 300; // 5 minutes

// Frame rate par défaut
export const DEFAULT_FRAME_RATE = 30;

// Qualité par défaut
export const DEFAULT_QUALITY = 'high' as const;

// Paramètres de stockage
export const STORAGE_KEYS = {
  QUALITY: 'quality',
  INCLUDE_AUDIO: 'includeAudio',
  INCLUDE_MICROPHONE: 'includeMicrophone',
  MAX_DURATION: 'maxDuration',
  FRAME_RATE: 'frameRate',
} as const;

// Messages d'erreur
export const ERROR_MESSAGES = {
  PERMISSION_DENIED: 'Permission refusée',
  RECORDING_FAILED: 'L\'enregistrement a échoué',
  FILE_NOT_FOUND: 'Fichier non trouvé',
  DATABASE_ERROR: 'Erreur de base de données',
  INVALID_CONFIG: 'Configuration invalide',
} as const;

// Messages de succès
export const SUCCESS_MESSAGES = {
  RECORDING_SAVED: 'Enregistrement sauvegardé avec succès',
  SCREENSHOT_SAVED: 'Screenshot capturé avec succès',
  DELETED: 'Supprimé avec succès',
  UPDATED: 'Mis à jour avec succès',
} as const;

// Timeouts
export const TIMEOUTS = {
  PERMISSION_REQUEST: 30000, // 30 secondes
  RECORDING_START: 5000, // 5 secondes
  FILE_OPERATION: 10000, // 10 secondes
} as const;
