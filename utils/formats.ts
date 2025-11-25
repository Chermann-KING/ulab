/**
 * Utilitaires de formatage
 */

/**
 * Formate les secondes au format HH:MM:SS
 */
export const formatTime = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

/**
 * Formate les bytes en format lisible
 */
export const formatBytes = (bytes: number, decimals = 1): string => {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return (bytes / Math.pow(k, i)).toFixed(dm) + ' ' + sizes[i];
};

/**
 * Formate la durée en MM:SS
 */
export const formatDuration = (seconds: number | undefined): string => {
  if (!seconds) return '0:00';

  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Formate la date en format lisible
 */
export const formatDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;

  const now = new Date();
  const diff = now.getTime() - d.getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 7) {
    return d.toLocaleDateString('fr-FR');
  }

  if (days > 0) {
    return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
  }

  if (hours > 0) {
    return `Il y a ${hours}h`;
  }

  if (minutes > 0) {
    return `Il y a ${minutes}m`;
  }

  return 'À l\'instant';
};

/**
 * Extrait le nom du fichier sans extension
 */
export const getFileNameWithoutExtension = (filename: string): string => {
  return filename.replace(/\.[^.]+$/, '');
};

/**
 * Récupère l'extension du fichier
 */
export const getFileExtension = (filename: string): string => {
  const match = filename.match(/\.[^.]+$/);
  return match ? match[0].toLowerCase() : '';
};
