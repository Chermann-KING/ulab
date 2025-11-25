/**
 * Service de base de données SQLite
 * Gère le stockage persistant des enregistrements et paramètres
 */

import * as SQLite from 'expo-sqlite';
import * as FileSystem from 'expo-file-system';
import { Recording } from '../types/recording';

export class DatabaseService {
  private static instance: DatabaseService;
  private db: SQLite.SQLiteDatabase | null = null;

  private constructor() {}

  /**
   * Obtient l'instance singleton du service
   */
  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  /**
   * Initialise la base de données et crée les tables
   */
  async initialize(): Promise<void> {
    try {
      this.db = await SQLite.openDatabaseAsync('recordings.db');
      await this.createTables();
      console.log('Base de données initialisée avec succès');
    } catch (error) {
      console.error('Erreur lors de l\'initialisation de la BD:', error);
      throw error;
    }
  }

  /**
   * Crée les tables nécessaires
   */
  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Base de données non initialisée');

    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS recordings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT CHECK(type IN ('video', 'screenshot')) NOT NULL,
        filename TEXT NOT NULL,
        filepath TEXT NOT NULL,
        thumbnail TEXT,
        duration INTEGER,
        size INTEGER NOT NULL,
        quality TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        tags TEXT,
        is_favorite BOOLEAN DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_recordings_created_at
        ON recordings(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_recordings_type
        ON recordings(type);
      CREATE INDEX IF NOT EXISTS idx_recordings_favorite
        ON recordings(is_favorite);
    `);
  }

  /**
   * Ajoute un nouvel enregistrement à la base de données
   */
  async addRecording(
    type: 'video' | 'screenshot',
    filename: string,
    filepath: string,
    size: number,
    quality: string,
    thumbnail?: string,
    duration?: number
  ): Promise<number> {
    if (!this.db) throw new Error('Base de données non initialisée');

    try {
      const result = await this.db.runAsync(
        `INSERT INTO recordings
         (type, filename, filepath, thumbnail, duration, size, quality)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [type, filename, filepath, thumbnail || null, duration || null, size, quality]
      );

      return result.lastInsertRowId;
    } catch (error) {
      console.error('Erreur lors de l\'ajout d\'un enregistrement:', error);
      throw error;
    }
  }

  /**
   * Récupère tous les enregistrements avec pagination
   */
  async getRecordings(limit: number = 20, offset: number = 0): Promise<Recording[]> {
    if (!this.db) throw new Error('Base de données non initialisée');

    try {
      const result = await this.db.getAllAsync<Recording>(
        'SELECT * FROM recordings ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [limit, offset]
      );
      return result;
    } catch (error) {
      console.error('Erreur lors de la récupération des enregistrements:', error);
      throw error;
    }
  }

  /**
   * Récupère les enregistrements filtrés par type
   */
  async getRecordingsByType(
    type: 'video' | 'screenshot',
    limit: number = 20,
    offset: number = 0
  ): Promise<Recording[]> {
    if (!this.db) throw new Error('Base de données non initialisée');

    try {
      const result = await this.db.getAllAsync<Recording>(
        'SELECT * FROM recordings WHERE type = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [type, limit, offset]
      );
      return result;
    } catch (error) {
      console.error('Erreur lors de la récupération des enregistrements filtrés:', error);
      throw error;
    }
  }

  /**
   * Récupère les enregistrements favoris
   */
  async getFavoriteRecordings(limit: number = 20, offset: number = 0): Promise<Recording[]> {
    if (!this.db) throw new Error('Base de données non initialisée');

    try {
      const result = await this.db.getAllAsync<Recording>(
        'SELECT * FROM recordings WHERE is_favorite = 1 ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [limit, offset]
      );
      return result;
    } catch (error) {
      console.error('Erreur lors de la récupération des favoris:', error);
      throw error;
    }
  }

  /**
   * Récupère le nombre total d'enregistrements
   */
  async getRecordingCount(): Promise<number> {
    if (!this.db) throw new Error('Base de données non initialisée');

    try {
      const result = await this.db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM recordings'
      );
      return result?.count || 0;
    } catch (error) {
      console.error('Erreur lors de la récupération du nombre d\'enregistrements:', error);
      throw error;
    }
  }

  /**
   * Supprime un enregistrement par ID avec suppression du fichier
   */
  async deleteRecording(id: number): Promise<void> {
    if (!this.db) throw new Error('Base de données non initialisée');

    try {
      // Récupérer le chemin du fichier avant suppression
      const recording = await this.db.getFirstAsync<Recording>(
        'SELECT * FROM recordings WHERE id = ?',
        [id]
      );

      // Supprimer le fichier du système de fichiers
      if (recording?.filepath) {
        try {
          const fileInfo = await FileSystem.getInfoAsync(recording.filepath);
          if (fileInfo.exists) {
            await FileSystem.deleteAsync(recording.filepath);
          }
        } catch (error) {
          console.warn('Impossible de supprimer le fichier:', recording.filepath, error);
        }

        // Supprimer le fichier de métadonnées (JSON) s'il existe
        const metadataPath = recording.filepath.replace(/\.[^.]+$/, '.json');
        try {
          const metadataInfo = await FileSystem.getInfoAsync(metadataPath);
          if (metadataInfo.exists) {
            await FileSystem.deleteAsync(metadataPath);
          }
        } catch {
          // Le fichier de métadonnées peut ne pas exister
        }
      }

      // Supprimer l'enregistrement de la base de données
      await this.db.runAsync('DELETE FROM recordings WHERE id = ?', [id]);
    } catch (error) {
      console.error('Erreur lors de la suppression d\'un enregistrement:', error);
      throw error;
    }
  }

  /**
   * Supprime plusieurs enregistrements
   */
  async deleteRecordings(ids: number[]): Promise<void> {
    if (!this.db) throw new Error('Base de données non initialisée');

    try {
      const placeholders = ids.map(() => '?').join(',');
      await this.db.runAsync(
        `DELETE FROM recordings WHERE id IN (${placeholders})`,
        ids
      );
    } catch (error) {
      console.error('Erreur lors de la suppression multiple:', error);
      throw error;
    }
  }

  /**
   * Bascule le statut favori d'un enregistrement
   */
  async toggleFavorite(id: number, isFavorite: boolean): Promise<void> {
    if (!this.db) throw new Error('Base de données non initialisée');

    try {
      await this.db.runAsync(
        'UPDATE recordings SET is_favorite = ? WHERE id = ?',
        [isFavorite ? 1 : 0, id]
      );
    } catch (error) {
      console.error('Erreur lors de la mise à jour du favori:', error);
      throw error;
    }
  }

  /**
   * Ajoute ou met à jour un paramètre
   */
  async setSetting(key: string, value: string): Promise<void> {
    if (!this.db) throw new Error('Base de données non initialisée');

    try {
      await this.db.runAsync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        [key, value]
      );
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du paramètre:', error);
      throw error;
    }
  }

  /**
   * Récupère un paramètre
   */
  async getSetting(key: string): Promise<string | null> {
    if (!this.db) throw new Error('Base de données non initialisée');

    try {
      const result = await this.db.getFirstAsync<{ value: string }>(
        'SELECT value FROM settings WHERE key = ?',
        [key]
      );
      return result?.value || null;
    } catch (error) {
      console.error('Erreur lors de la récupération du paramètre:', error);
      throw error;
    }
  }

  /**
   * Nettoie les fichiers orphelins (enregistrements en BD mais fichiers manquants)
   * et récupère de l'espace disque
   */
  async cleanupOrphanedFiles(): Promise<{ deletedCount: number; freedSpace: number }> {
    if (!this.db) throw new Error('Base de données non initialisée');

    let deletedCount = 0;
    let freedSpace = 0;

    try {
      const recordings = await this.db.getAllAsync<Recording>(
        'SELECT id, filepath FROM recordings'
      );

      for (const recording of recordings) {
        try {
          const fileInfo = await FileSystem.getInfoAsync(recording.filepath);

          // Si le fichier n'existe pas, supprimer l'enregistrement de la BD
          if (!fileInfo.exists) {
            await this.db.runAsync('DELETE FROM recordings WHERE id = ?', [recording.id]);
            deletedCount++;
            console.log(`✓ Enregistrement orphelin supprimé: ${recording.id}`);
          }
        } catch (error) {
          console.warn(`Impossible de vérifier le fichier: ${recording.filepath}`, error);
        }
      }

      console.log(`✓ Nettoyage complété: ${deletedCount} enregistrement(s) orphelin(s) supprimé(s)`);
      return { deletedCount, freedSpace };
    } catch (error) {
      console.error('Erreur lors du nettoyage des fichiers orphelins:', error);
      throw error;
    }
  }

  /**
   * Ferme la base de données
   */
  async close(): Promise<void> {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
    }
  }
}
