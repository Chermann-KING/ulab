/**
 * Écran galerie des enregistrements
 */

import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { MediaGrid, FilterTabs, type FilterType } from '../components/gallery';
import { DatabaseService } from '../services/DatabaseService';
import { Recording } from '../types';
import { colors, fontSize } from '../theme';

interface GalleryScreenProps {
  navigation?: any;
}

const ITEMS_PER_PAGE = 20;

export const GalleryScreen: React.FC<GalleryScreenProps> = () => {
  const dbServiceRef = useRef(DatabaseService.getInstance());

  // États
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  // Charge les enregistrements au focus
  useFocusEffect(
    React.useCallback(() => {
      setOffset(0);
      setRecordings([]);
      loadRecordings(0, 'all');
    }, [])
  );

  const loadRecordings = async (pageOffset: number, filter: FilterType) => {
    try {
      setLoading(true);

      let newRecordings: Recording[] = [];

      switch (filter) {
        case 'videos':
          newRecordings = await dbServiceRef.current.getRecordingsByType(
            'video',
            ITEMS_PER_PAGE,
            pageOffset
          );
          break;
        case 'screenshots':
          newRecordings = await dbServiceRef.current.getRecordingsByType(
            'screenshot',
            ITEMS_PER_PAGE,
            pageOffset
          );
          break;
        case 'favorites':
          newRecordings = await dbServiceRef.current.getFavoriteRecordings(
            ITEMS_PER_PAGE,
            pageOffset
          );
          break;
        default:
          newRecordings = await dbServiceRef.current.getRecordings(
            ITEMS_PER_PAGE,
            pageOffset
          );
      }

      if (pageOffset === 0) {
        setRecordings(newRecordings);
      } else {
        setRecordings((prev) => [...prev, ...newRecordings]);
      }

      setHasMore(newRecordings.length === ITEMS_PER_PAGE);
      setOffset(pageOffset + ITEMS_PER_PAGE);
    } catch (error) {
      console.error('Erreur lors du chargement des enregistrements:', error);
      Alert.alert('Erreur', 'Impossible de charger les enregistrements.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = async (filter: FilterType) => {
    setActiveFilter(filter);
    setOffset(0);
    await loadRecordings(0, filter);
  };

  const handleRecordingPress = (recording: Recording) => {
    // Vous pouvez ajouter ici la navigation vers un écran de visualisation
    Alert.alert(
      'Détails',
      `${recording.filename}\n${(recording.size / 1024 / 1024).toFixed(1)} MB`
    );
  };

  const handleRecordingLongPress = (recording: Recording) => {
    Alert.alert('Options', 'Que souhaitez-vous faire?', [
      {
        text: recording.isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris',
        onPress: async () => {
          try {
            await dbServiceRef.current.toggleFavorite(
              recording.id,
              !recording.isFavorite
            );
            await loadRecordings(0, activeFilter);
          } catch (error) {
            Alert.alert('Erreur', 'Impossible de mettre à jour le favori.');
          }
        },
      },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          Alert.alert('Confirmer', 'Êtes-vous sûr de vouloir supprimer cet enregistrement?', [
            {
              text: 'Confirmer',
              style: 'destructive',
              onPress: async () => {
                try {
                  await dbServiceRef.current.deleteRecording(recording.id);
                  await loadRecordings(0, activeFilter);
                } catch (error) {
                  Alert.alert('Erreur', 'Impossible de supprimer l\'enregistrement.');
                }
              },
            },
            { text: 'Annuler', style: 'cancel' },
          ]);
        },
      },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  const handleEndReached = () => {
    if (hasMore && !loading) {
      loadRecordings(offset, activeFilter);
    }
  };

  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.safeArea, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Galerie</Text>
        </View>

        {/* Filtres */}
        <FilterTabs activeFilter={activeFilter} onFilterChange={handleFilterChange} />

        {/* Grille */}
        {loading && recordings.length === 0 ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <MediaGrid
            recordings={recordings}
            onRecordingPress={handleRecordingPress}
            onRecordingLongPress={handleRecordingLongPress}
            numColumns={2}
            loading={loading}
            onEndReached={handleEndReached}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: 'bold',
    color: colors.primary,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
