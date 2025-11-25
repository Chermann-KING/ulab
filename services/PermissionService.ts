/**
 * Service de gestion des permissions
 * Gère les demandes de permissions pour caméra, microphone et accès à la galerie
 */

import * as MediaLibrary from 'expo-media-library';
import { Audio } from 'expo-av';

export interface PermissionStatus {
  camera: boolean;
  audio: boolean;
  mediaLibrary: boolean;
}

/**
 * Service centralisé pour gérer les permissions
 */
export class PermissionService {
  /**
   * Vérifie l'état actuel de toutes les permissions
   */
  static async checkAllPermissions(): Promise<PermissionStatus> {
    const audioStatus = await Audio.getPermissionsAsync();
    let mediaStatus;

    try {
      mediaStatus = await MediaLibrary.getPermissionsAsync();
    } catch (error) {
      // MediaLibrary peut échouer sur Expo Go, assume granted en développement
      console.warn('MediaLibrary.getPermissionsAsync non disponible:', error);
      mediaStatus = { granted: true, canAskAgain: false, expires: 'never' };
    }

    return {
      camera: true, // La caméra n'est pas directement utilisée dans expo-screen-capture
      audio: audioStatus.granted,
      mediaLibrary: mediaStatus.granted,
    };
  }

  /**
   * Demande les permissions audio et média
   */
  static async requestAllPermissions(): Promise<PermissionStatus> {
    try {
      const audioResult = await Audio.requestPermissionsAsync();
      let mediaResult;

      try {
        mediaResult = await MediaLibrary.requestPermissionsAsync();
      } catch (error) {
        // MediaLibrary peut échouer sur Expo Go, assume granted en développement
        console.warn('MediaLibrary.requestPermissionsAsync non disponible:', error);
        mediaResult = { granted: true, canAskAgain: false, expires: 'never' };
      }

      return {
        camera: true,
        audio: audioResult.granted,
        mediaLibrary: mediaResult.granted,
      };
    } catch (error) {
      console.error('Erreur lors de la demande de permissions:', error);
      throw error;
    }
  }

  /**
   * Demande spécifiquement la permission audio
   */
  static async requestAudioPermission(): Promise<boolean> {
    try {
      const result = await Audio.requestPermissionsAsync();
      return result.granted;
    } catch (error) {
      console.error('Erreur lors de la demande de permission audio:', error);
      return false;
    }
  }

  /**
   * Demande spécifiquement la permission média
   */
  static async requestMediaLibraryPermission(): Promise<boolean> {
    try {
      const result = await MediaLibrary.requestPermissionsAsync();
      return result.granted;
    } catch (error) {
      console.warn('Erreur lors de la demande de permission média:', error);
      // MediaLibrary peut échouer sur Expo Go, assume granted en développement
      return true;
    }
  }

  /**
   * Vérifie si toutes les permissions requises sont accordées
   */
  static async hasAllRequiredPermissions(): Promise<boolean> {
    const status = await this.checkAllPermissions();
    return status.audio && status.mediaLibrary;
  }
}
