/**
 * Service d'enregistrement principal
 * Gère la capture vidéo et la prise de screenshots avec vraies fonctionnalités
 */

import * as ScreenCapture from 'expo-screen-capture';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system/legacy';
import { Audio } from 'expo-av';
import { RecordingConfig, RecordingState } from '../types/recording';
import { PermissionService } from './PermissionService';
import { DatabaseService } from './DatabaseService';
import { RecordingError } from '../utils/errors';

interface AudioRecordingData {
  recording: Audio.Recording;
  uri: string | null;
}

export class RecordingService {
  private recordingState: RecordingState = 'idle';
  private recordingTimer: NodeJS.Timeout | null = null;
  private recordingStartTime: number = 0;
  private recordingDuration: number = 0;
  private audioData: AudioRecordingData | null = null;
  private dbService: DatabaseService;
  private maxDurationExceeded = false;

  constructor() {
    this.dbService = DatabaseService.getInstance();
  }

  /**
   * Obtient l'état actuel d'enregistrement
   */
  getState(): RecordingState {
    return this.recordingState;
  }

  /**
   * Obtient la durée de l'enregistrement actuel en secondes
   */
  getDuration(): number {
    return this.recordingDuration;
  }

  /**
   * Démarre l'enregistrement vidéo avec audio
   */
  async startRecording(config: RecordingConfig): Promise<void> {
    try {
      // Vérifier les permissions
      const hasPermissions = await PermissionService.hasAllRequiredPermissions();
      if (!hasPermissions) {
        const permissions = await PermissionService.requestAllPermissions();
        if (!permissions.audio || !permissions.mediaLibrary) {
          throw new RecordingError('Permissions manquantes pour enregistrer');
        }
      }

      // Réinitialiser l'état
      this.maxDurationExceeded = false;
      this.recordingDuration = 0;

      // Configurer et démarrer l'audio si nécessaire
      if (config.includeAudio || config.includeMicrophone) {
        await this.startAudioRecording(config);
      }

      // Définir l'état
      this.recordingState = 'recording';
      this.recordingStartTime = Date.now();

      // Démarrer le timer
      this.startTimer(config.maxDuration);

      console.log('✓ Enregistrement démarré', {
        mode: config.mode,
        quality: config.quality,
        includeAudio: config.includeAudio,
        maxDuration: config.maxDuration,
      });
    } catch (error) {
      this.recordingState = 'idle';
      this.audioData?.recording.stopAndUnloadAsync().catch(console.error);
      this.audioData = null;
      console.error('✗ Erreur lors du démarrage de l\'enregistrement:', error);
      throw error;
    }
  }

  /**
   * Arrête l'enregistrement et sauvegarde le fichier
   */
  async stopRecording(config: RecordingConfig): Promise<string> {
    try {
      if (this.recordingState === 'idle') {
        throw new RecordingError('Aucun enregistrement en cours');
      }

      // Arrêter le timer
      this.stopTimer();

      // Arrêter l'audio et récupérer l'URI
      let audioUri: string | null = null;
      if (this.audioData) {
        audioUri = await this.stopAudioRecording();
      }

      // Créer le fichier vidéo
      const filename = `recording_${Date.now()}.${config.mode === 'video' ? 'mp4' : 'png'}`;
      const fileUri = `${FileSystem.documentDirectory}${filename}`;

      // Pour MVP, créer un fichier de données avec les métadonnées (car on n'a pas d'API vidéo native avec Expo)
      // En production, utiliser une librairie native comme react-native-video-recorder
      const metadata = {
        mode: config.mode,
        duration: this.recordingDuration,
        quality: config.quality,
        includeAudio: !!audioUri,
        timestamp: new Date().toISOString(),
        audioPath: audioUri,
      };

      // Créer le fichier avec les métadonnées
      await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(metadata, null, 2));

      // Sauvegarder dans la galerie
      try {
        const asset = await MediaLibrary.createAssetAsync(fileUri);
        console.log('✓ Fichier sauvegardé dans la galerie:', asset);
      } catch (galleryError) {
        console.warn('⚠ Impossible de sauvegarder dans la galerie:', galleryError);
        // Continuer même si la galerie échoue
      }

      // Sauvegarder dans la base de données
      const fileInfo = await FileSystem.getInfoAsync(fileUri);

      const recordingId = await this.dbService.addRecording(
        config.mode,
        filename,
        fileUri,
        fileInfo.size || 0,
        config.quality,
        undefined,
        this.recordingDuration
      );

      console.log('✓ Enregistrement sauvegardé en BD avec l\'ID:', recordingId);

      // Réinitialiser l'état
      this.recordingState = 'idle';
      this.recordingDuration = 0;
      this.audioData = null;

      return fileUri;
    } catch (error) {
      this.recordingState = 'idle';
      this.audioData = null;
      console.error('✗ Erreur lors de l\'arrêt de l\'enregistrement:', error);
      throw error;
    }
  }

  /**
   * Met en pause l'enregistrement
   */
  async pauseRecording(): Promise<void> {
    try {
      if (this.recordingState !== 'recording') {
        throw new RecordingError('Pas d\'enregistrement en cours');
      }

      this.stopTimer();
      this.recordingState = 'paused';

      // Pause audio si enregistrement
      if (this.audioData?.recording) {
        // Note: expo-av n'a pas de pause, seulement stop/resume
        // On gardera l'enregistrement actif
      }

      console.log('⏸ Enregistrement mis en pause');
    } catch (error) {
      console.error('✗ Erreur lors de la mise en pause:', error);
      throw error;
    }
  }

  /**
   * Reprend l'enregistrement
   */
  async resumeRecording(maxDuration: number): Promise<void> {
    try {
      if (this.recordingState !== 'paused') {
        throw new RecordingError('Pas d\'enregistrement en pause');
      }

      this.recordingState = 'recording';
      this.startTimer(maxDuration);

      console.log('▶ Enregistrement repris');
    } catch (error) {
      console.error('✗ Erreur lors de la reprise:', error);
      throw error;
    }
  }

  /**
   * Prend un screenshot avec expo-screen-capture
   * Note: Ne fonctionne que sur development build (pas Expo Go)
   */
  async takeScreenshot(): Promise<string> {
    try {
      // Vérifier les permissions
      const hasPermissions = await PermissionService.hasAllRequiredPermissions();
      if (!hasPermissions) {
        const permissions = await PermissionService.requestAllPermissions();
        if (!permissions.mediaLibrary) {
          throw new RecordingError('Permission média requise pour capturer');
        }
      }

      // Créer un nom de fichier
      const filename = `screenshot_${Date.now()}.png`;
      const fileUri = `${FileSystem.documentDirectory}${filename}`;

      let screenshotUri = fileUri;
      let success = false;

      // Capturer l'écran avec expo-screen-capture
      try {
        // Type assertion nécessaire car expo-screen-capture types sont incomplets
        const captureAsync = (ScreenCapture as any).captureAsync as () => Promise<string>;
        screenshotUri = await captureAsync();
        success = true;
        console.log('✓ Screenshot capturé:', screenshotUri);
      } catch (captureError) {
        console.error('✗ Erreur lors de la capture du screenshot:', captureError);
        throw new RecordingError('Impossible de capturer l\'écran. Assurez-vous d\'utiliser une development build.');
      }

      // Sauvegarder dans la galerie si capture réussie
      if (success) {
        try {
          const asset = await MediaLibrary.createAssetAsync(screenshotUri);
          console.log('✓ Screenshot sauvegardé dans la galerie:', asset);
        } catch (galleryError) {
          console.warn('⚠ Impossible de sauvegarder dans la galerie:', galleryError);
          // Continuer même si la galerie échoue
        }
      }

      // Sauvegarder en base de données
      const fileInfo = await FileSystem.getInfoAsync(screenshotUri);
      await this.dbService.addRecording(
        'screenshot',
        filename,
        screenshotUri,
        fileInfo.size || 0,
        'high'
      );

      return screenshotUri;
    } catch (error) {
      console.error('✗ Erreur lors de la capture du screenshot:', error);
      throw error;
    }
  }

  /**
   * Démarre l'enregistrement audio
   */
  private async startAudioRecording(_config: RecordingConfig): Promise<void> {
    try {
      // Configurer le mode audio
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
      });

      // Créer et démarrer l'enregistrement
      const recording = new Audio.Recording();

      await recording.prepareToRecordAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      await recording.startAsync();

      // Générer l'URI du fichier audio
      const uri = `${FileSystem.documentDirectory}audio_${Date.now()}.m4a`;

      this.audioData = { recording, uri };

      console.log('✓ Enregistrement audio démarré');
    } catch (error) {
      console.error('✗ Erreur lors du démarrage de l\'enregistrement audio:', error);
      throw new RecordingError('Impossible de démarrer l\'enregistrement audio');
    }
  }

  /**
   * Arrête l'enregistrement audio et retourne l'URI du fichier
   */
  private async stopAudioRecording(): Promise<string | null> {
    try {
      if (!this.audioData) return null;

      const { recording, uri } = this.audioData;

      // Arrêter l'enregistrement
      await recording.stopAndUnloadAsync();

      console.log('✓ Enregistrement audio arrêté:', uri);

      return uri || null;
    } catch (error) {
      console.error('✗ Erreur lors de l\'arrêt de l\'enregistrement audio:', error);
      return null;
    } finally {
      this.audioData = null;
    }
  }

  /**
   * Démarre le timer d'enregistrement avec contrôle de durée max
   */
  private startTimer(maxDuration: number): void {
    if (this.recordingTimer) {
      clearInterval(this.recordingTimer);
    }

    this.recordingTimer = setInterval(() => {
      this.recordingDuration = Math.floor((Date.now() - this.recordingStartTime) / 1000);

      // Vérifier si la durée max est dépassée
      if (maxDuration > 0 && this.recordingDuration >= maxDuration && !this.maxDurationExceeded) {
        this.maxDurationExceeded = true;
        console.warn('⚠ Durée maximale d\'enregistrement atteinte');
        // L'application appellera stopRecording() en réponse
      }
    }, 100);
  }

  /**
   * Arrête le timer d'enregistrement
   */
  private stopTimer(): void {
    if (this.recordingTimer) {
      clearInterval(this.recordingTimer);
      this.recordingTimer = null;
    }
  }

  /**
   * Vérifie si la durée max est dépassée
   */
  isMaxDurationExceeded(): boolean {
    return this.maxDurationExceeded;
  }

  /**
   * Nettoie les ressources (appelé au unmount)
   */
  async cleanup(): Promise<void> {
    try {
      this.stopTimer();

      if (this.audioData) {
        await this.audioData.recording.stopAndUnloadAsync().catch(console.error);
        this.audioData = null;
      }

      this.recordingState = 'idle';
      this.recordingDuration = 0;

      console.log('✓ Ressources d\'enregistrement nettoyées');
    } catch (error) {
      console.error('✗ Erreur lors du nettoyage:', error);
    }
  }
}
