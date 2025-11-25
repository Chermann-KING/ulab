/**
 * Context pour la gestion globale des paramètres
 * Permet l'accès aux settings depuis n'importe quel composant
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { RecordingConfig } from '../types/recording';
import { DatabaseService } from '../services/DatabaseService';

interface SettingsContextType {
  settings: RecordingConfig;
  updateSettings: (settings: Partial<RecordingConfig>) => Promise<void>;
  isLoading: boolean;
  error: Error | null;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

/**
 * Valide et normalise les settings
 */
function validateSettings(settings: any): RecordingConfig {
  return {
    mode: (settings.mode === 'screenshot' ? 'screenshot' : 'video') as 'video' | 'screenshot',
    quality: (
      ['low', 'medium', 'high', 'ultra'].includes(settings.quality)
        ? settings.quality
        : 'high'
    ) as 'low' | 'medium' | 'high' | 'ultra',
    includeAudio: settings.includeAudio === true || settings.includeAudio === 'true',
    includeMicrophone: settings.includeMicrophone === true || settings.includeMicrophone === 'true',
    maxDuration: Math.max(0, parseInt(settings.maxDuration || '300', 10)),
    frameRate: (settings.frameRate === 60 ? 60 : 30) as 30 | 60,
  };
}

/**
 * Defaults pour les settings
 */
const DEFAULT_SETTINGS: RecordingConfig = {
  mode: 'video',
  quality: 'high',
  includeAudio: true,
  includeMicrophone: true,
  maxDuration: 300,
  frameRate: 30,
};

/**
 * Provider pour les settings
 */
export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<RecordingConfig>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const dbService = DatabaseService.getInstance();

  // Charger les settings au montage
  useEffect(() => {
    loadSettings();
  }, []);

  /**
   * Charge les settings de la base de données
   */
  const loadSettings = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const dbSettings = await Promise.all([
        dbService.getSetting('quality'),
        dbService.getSetting('includeAudio'),
        dbService.getSetting('includeMicrophone'),
        dbService.getSetting('maxDuration'),
        dbService.getSetting('frameRate'),
        dbService.getSetting('mode'),
      ]);

      const loadedSettings = validateSettings({
        quality: dbSettings[0] || 'high',
        includeAudio: dbSettings[1],
        includeMicrophone: dbSettings[2],
        maxDuration: dbSettings[3],
        frameRate: dbSettings[4],
        mode: dbSettings[5] || 'video',
      });

      setSettings(loadedSettings);
    } catch (err) {
      console.error('✗ Erreur lors du chargement des settings:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      // Utiliser les defaults en cas d'erreur
      setSettings(DEFAULT_SETTINGS);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Met à jour les settings dans la BD et en mémoire
   */
  const updateSettings = async (newSettings: Partial<RecordingConfig>) => {
    try {
      setError(null);

      const validatedSettings = validateSettings({
        ...settings,
        ...newSettings,
      });

      // Mettre à jour en BD
      await Promise.all([
        dbService.setSetting('quality', validatedSettings.quality),
        dbService.setSetting('includeAudio', String(validatedSettings.includeAudio)),
        dbService.setSetting('includeMicrophone', String(validatedSettings.includeMicrophone)),
        dbService.setSetting('maxDuration', String(validatedSettings.maxDuration)),
        dbService.setSetting('frameRate', String(validatedSettings.frameRate)),
        dbService.setSetting('mode', validatedSettings.mode),
      ]);

      // Mettre à jour en mémoire
      setSettings(validatedSettings);

      console.log('✓ Settings mis à jour:', validatedSettings);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      console.error('✗ Erreur lors de la mise à jour des settings:', error);
      setError(error);
      throw error;
    }
  };

  const value: SettingsContextType = {
    settings,
    updateSettings,
    isLoading,
    error,
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

/**
 * Hook pour accéder aux settings
 */
export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings doit être utilisé dans un SettingsProvider');
  }
  return context;
};
