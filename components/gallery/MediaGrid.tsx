/**
 * Composant grille de média
 * Affiche les enregistrements en grille responsive
 */

import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet, Text, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Recording, IconName } from '../../types';
import { colors, fontSize } from '../../theme';

interface MediaGridProps {
  recordings: Recording[];
  onRecordingPress: (recording: Recording) => void;
  onRecordingLongPress?: (recording: Recording) => void;
  numColumns?: number;
  loading?: boolean;
  onEndReached?: () => void;
}

const MediaGridItem: React.FC<{
  recording: Recording;
  onPress: () => void;
  onLongPress?: () => void;
}> = ({ recording, onPress, onLongPress }) => {
  const formatDuration = (seconds: number | undefined): string => {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getMediaTypeIcon = (): IconName => {
    return recording.type === 'video' ? 'play-circle' : 'image';
  };

  return (
    <TouchableOpacity
      style={styles.itemContainer}
      onPress={onPress}
      onLongPress={onLongPress}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`${recording.type === 'video' ? 'Vidéo' : 'Screenshot'} - ${
        recording.filename
      }`}
      accessibilityHint="Double-appuyez pour afficher"
      activeOpacity={0.7}
    >
      {/* Fond du media */}
      <View style={styles.mediaBox}>
        {recording.thumbnail ? (
          <Image source={{ uri: recording.thumbnail }} style={styles.thumbnail} />
        ) : (
          <View style={styles.placeholderBox}>
            <Ionicons name={getMediaTypeIcon()} size={40} color={colors.primary} />
          </View>
        )}

        {/* Badge de type et durée */}
        <View style={styles.overlay}>
          <View style={styles.badge}>
            <Ionicons
              name={getMediaTypeIcon()}
              size={16}
              color={colors.white}
              style={styles.badgeIcon}
            />
            {recording.type === 'video' && recording.duration ? (
              <Text style={styles.badgeText}>{formatDuration(recording.duration)}</Text>
            ) : null}
          </View>
        </View>
      </View>

      {/* Informations */}
      <View style={styles.infoContainer}>
        <Text style={styles.filename} numberOfLines={1}>
          {recording.filename.replace(/\.[^.]+$/, '')}
        </Text>
        <Text style={styles.meta}>{(recording.size / 1024 / 1024).toFixed(1)} MB</Text>
      </View>
    </TouchableOpacity>
  );
};

export const MediaGrid: React.FC<MediaGridProps> = ({
  recordings,
  onRecordingPress,
  onRecordingLongPress,
  numColumns = 2,
  loading = false,
  onEndReached,
}) => {
  const renderItem = ({ item }: { item: Recording }) => (
    <MediaGridItem
      recording={item}
      onPress={() => onRecordingPress(item)}
      onLongPress={() => onRecordingLongPress?.(item)}
    />
  );

  const emptyComponent = useMemo(
    () => (
      <View style={styles.emptyContainer}>
        <Ionicons name="folder-open-outline" size={64} color={colors.primaryLight} />
        <Text style={styles.emptyText}>Aucun enregistrement</Text>
        <Text style={styles.emptySubtext}>
          Retournez à l&apos;accueil pour créer votre premier enregistrement
        </Text>
      </View>
    ),
    []
  );

  return (
    <FlatList
      data={recordings}
      renderItem={renderItem}
      keyExtractor={(item) => item.id.toString()}
      numColumns={numColumns}
      scrollEnabled={true}
      columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
      contentContainerStyle={recordings.length === 0 ? styles.emptyContentContainer : null}
      ListEmptyComponent={emptyComponent}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      ListFooterComponent={loading ? <View style={styles.loader} /> : null}
      accessible={true}
      accessibilityRole="list"
      accessibilityLabel="Grille des enregistrements"
    />
  );
};

const styles = StyleSheet.create({
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  itemContainer: {
    flex: 1,
    marginHorizontal: 5,
    marginBottom: 10,
  },
  mediaBox: {
    aspectRatio: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  placeholderBox: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  badgeIcon: {
    marginRight: 2,
  },
  badgeText: {
    color: colors.white,
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  infoContainer: {
    marginTop: 8,
    paddingHorizontal: 4,
  },
  filename: {
    fontSize: fontSize.sm,
    fontWeight: '500',
    color: colors.text,
  },
  meta: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 20,
  },
  emptyContentContainer: {
    flexGrow: 1,
  },
  loader: {
    paddingVertical: 20,
  },
});
