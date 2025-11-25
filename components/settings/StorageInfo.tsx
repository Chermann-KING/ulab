/**
 * Composant informations de stockage
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { colors, fontSize } from '../../theme';

interface StorageInfoProps {
  recordingCount?: number;
}

export const StorageInfo: React.FC<StorageInfoProps> = ({ recordingCount = 0 }) => {
  const [storageInfo, setStorageInfo] = useState<{
    used: number;
    total: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStorageInfo();
  }, []);

  const loadStorageInfo = async () => {
    try {
      setLoading(true);
      const info = await FileSystem.getFreeDiskStorageAsync();
      const total = await FileSystem.getTotalDiskCapacityAsync();
      const used = total - info;

      setStorageInfo({ used, total });
    } catch (error) {
      console.warn('Erreur lors de la lecture du stockage:', error);
      // Définir des valeurs par défaut si la lecture échoue
      setStorageInfo({ used: 0, total: 0 });
    } finally {
      setLoading(false);
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return (bytes / Math.pow(k, i)).toFixed(1) + ' ' + sizes[i];
  };

  const getStoragePercentage = (): number => {
    if (!storageInfo) return 0;
    return (storageInfo.used / storageInfo.total) * 100;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={colors.primary} size="small" />
      </View>
    );
  }

  if (!storageInfo) {
    return null;
  }

  const percentage = getStoragePercentage();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Stockage utilisé</Text>
        <Text style={styles.value}>
          {formatBytes(storageInfo.used)} / {formatBytes(storageInfo.total)}
        </Text>
      </View>

      {/* Barre de progression */}
      <View style={styles.progressContainer}>
        <View
          style={[
            styles.progressBar,
            {
              width: `${Math.min(percentage, 100)}%`,
              backgroundColor: getProgressColor(percentage),
            },
          ]}
        />
      </View>

      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Enregistrements</Text>
          <Text style={styles.statValue}>{recordingCount}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Libre</Text>
          <Text style={styles.statValue}>
            {formatBytes(storageInfo.total - storageInfo.used)}
          </Text>
        </View>
      </View>
    </View>
  );
};

/**
 * Détermine la couleur basée sur le pourcentage d'utilisation
 */
const getProgressColor = (percentage: number): string => {
  if (percentage < 50) return colors.success;
  if (percentage < 80) return colors.warning;
  return colors.error;
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  header: {
    marginBottom: 12,
  },
  title: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  value: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  progressContainer: {
    height: 8,
    backgroundColor: colors.surface,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.primary,
  },
});
