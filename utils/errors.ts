/**
 * Classes d'erreurs personnalisées
 */

/**
 * Erreur de permission
 */
export class PermissionError extends Error {
  constructor(message: string = 'Permission refusée') {
    super(message);
    this.name = 'PermissionError';
  }
}

/**
 * Erreur de base de données
 */
export class DatabaseError extends Error {
  constructor(message: string = 'Erreur de base de données') {
    super(message);
    this.name = 'DatabaseError';
  }
}

/**
 * Erreur d'enregistrement
 */
export class RecordingError extends Error {
  constructor(message: string = 'Erreur lors de l\'enregistrement') {
    super(message);
    this.name = 'RecordingError';
  }
}

/**
 * Erreur de fichier
 */
export class FileError extends Error {
  constructor(message: string = 'Erreur lors de l\'accès au fichier') {
    super(message);
    this.name = 'FileError';
  }
}

/**
 * Erreur de configuration
 */
export class ConfigurationError extends Error {
  constructor(message: string = 'Erreur de configuration') {
    super(message);
    this.name = 'ConfigurationError';
  }
}
