/**
 * Écran d'accueil principal
 * Gère l'enregistrement vidéo et la capture de screenshots
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { RecordingService } from '../services/RecordingService';
import { DatabaseService } from '../services/DatabaseService';
import { PermissionService } from '../services/PermissionService';
import { useSettings } from '../context/SettingsContext';
import { RecordButton, Timer, ModeSelector } from '../components/recording';
import { colors, fontSize } from '../theme';
import { RecordingState, RecordingMode } from '../types';

export const HomeScreen = () => {
  const navigation = useNavigation<any>();
  const { settings } = useSettings();

  const recordingServiceRef = useRef(new RecordingService());
  const dbServiceRef = useRef(DatabaseService.getInstance());

  // États
  const [recordingMode, setRecordingMode] = useState<RecordingMode>('video');
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [timer, setTimer] = useState(0);
  const [recordingCount, setRecordingCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialisation au montage
  useEffect(() => {
    initializeApp();

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      recordingServiceRef.current.cleanup().catch(console.error);
    };
  }, []);

  // Charger le nombre d'enregistrements à chaque focus
  useFocusEffect(
    React.useCallback(() => {
      loadRecordingCount();
    }, [])
  );

  // Gestion du timer
  useEffect(() => {
    if (recordingState === 'recording') {
      timerIntervalRef.current = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      if (recordingState === 'idle') {
        setTimer(0);
      }
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [recordingState]);

  // Vérifier la durée max et arrêter si dépassée
  useEffect(() => {
    if (recordingState === 'recording' && recordingServiceRef.current.isMaxDurationExceeded()) {
      handleMaxDurationReached();
    }
  }, [timer, recordingState]);

  const initializeApp = async () => {
    try {
      // Initialiser la base de données
      await dbServiceRef.current.initialize();

      // Charger le nombre d'enregistrements
      await loadRecordingCount();

      // Vérifier les permissions
      const hasPermissions = await PermissionService.hasAllRequiredPermissions();
      if (!hasPermissions) {
        Alert.alert(
          'Permissions requises',
          'Certaines permissions sont nécessaires pour enregistrer.',
          [
            {
              text: 'Demander',
              onPress: async () => {
                try {
                  const result = await PermissionService.requestAllPermissions();
                  if (!result.audio || !result.mediaLibrary) {
                    Alert.alert(
                      'Permissions refusées',
                      'Vous devez accorder les permissions pour utiliser cette application.'
                    );
                  }
                } catch (error) {
                  console.error('✗ Erreur lors de la demande de permissions:', error);
                }
              },
            },
            { text: 'Annuler', style: 'cancel' },
          ]
        );
      }

      setIsInitialized(true);
    } catch (error) {
      console.error('✗ Erreur lors de l\'initialisation:', error);
      Alert.alert('Erreur', 'Impossible d\'initialiser l\'application.');
    }
  };

  const loadRecordingCount = async () => {
    try {
      const count = await dbServiceRef.current.getRecordingCount();
      setRecordingCount(count);
    } catch (error) {
      console.error('✗ Erreur lors du chargement du compteur:', error);
    }
  };

  const handleMaxDurationReached = async () => {
    console.warn('⚠ Durée maximale atteinte, arrêt de l\'enregistrement');
    if (recordingState === 'recording') {
      Alert.alert(
        'Durée maximale atteinte',
        'L\'enregistrement a atteint la durée maximale et a été arrêté.',
        [{ text: 'OK' }]
      );
      await handleRecordPress(); // Arrête l'enregistrement
    }
  };

  const handleRecordPress = async () => {
    try {
      setIsLoading(true);

      if (recordingMode === 'screenshot') {
        // Mode screenshot
        try {
          await recordingServiceRef.current.takeScreenshot();
          Alert.alert('✓ Succès', 'Screenshot capturé avec succès!');

          // Mettre à jour le compteur
          await loadRecordingCount();
        } catch (error) {
          Alert.alert(
            '✗ Erreur',
            error instanceof Error ? error.message : 'Impossible de capturer le screenshot'
          );
        }
      } else {
        // Mode vidéo
        if (recordingState === 'idle') {
          // Démarrer l'enregistrement
          try {
            await recordingServiceRef.current.startRecording(settings);
            setRecordingState('recording');
          } catch (error) {
            Alert.alert(
              '✗ Erreur',
              error instanceof Error ? error.message : 'Impossible de démarrer l\'enregistrement'
            );
            setRecordingState('idle');
          }
        } else if (recordingState === 'recording') {
          // Arrêter l'enregistrement
          try {
            await recordingServiceRef.current.stopRecording(settings);
            setRecordingState('idle');

            // Mettre à jour le compteur
            await loadRecordingCount();

            Alert.alert('✓ Succès', 'Vidéo enregistrée avec succès!');
          } catch (error) {
            Alert.alert(
              '✗ Erreur',
              error instanceof Error ? error.message : 'Impossible d\'arrêter l\'enregistrement'
            );
            setRecordingState('idle');
          }
        }
      }
    } catch (error) {
      console.error('✗ Erreur lors de l\'enregistrement:', error);
      Alert.alert(
        '✗ Erreur',
        error instanceof Error ? error.message : 'Une erreur s\'est produite'
      );
      setRecordingState('idle');
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeChange = (mode: 'video' | 'screenshot') => {
    if (recordingState === 'idle') {
      setRecordingMode(mode);
    } else {
      Alert.alert(
        'Enregistrement en cours',
        'Impossible de changer le mode pendant un enregistrement.'
      );
    }
  };

  const navigateToGallery = () => {
    navigation.navigate('gallery');
  };

  const navigateToSettings = () => {
    navigation.navigate('settings');
  };

  const insets = useSafeAreaInsets();

  if (!isInitialized) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Initialisation en cours...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.safeArea, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Ulab</Text>
          <TouchableOpacity
            onPress={navigateToSettings}
            style={styles.settingsButton}
            accessible={true}
            accessibilityLabel="Paramètres"
            accessibilityHint="Appuyez pour accéder aux paramètres"
            activeOpacity={0.7}
          >
            <Ionicons name="settings-outline" size={28} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Mode Selector */}
        <ModeSelector
          currentMode={recordingMode}
          onModeChange={handleModeChange}
          disabled={recordingState === 'recording'}
        />

        {/* Record Button */}
        <View style={styles.recordSection}>
          <RecordButton
            isRecording={recordingState === 'recording'}
            onPress={handleRecordPress}
            disabled={isLoading}
            mode={recordingMode}
          />

          {/* Timer */}
          <Timer seconds={timer} isRecording={recordingState === 'recording'} />

          {/* Status Indicator */}
          <Text style={styles.statusText}>
            {isLoading ? (
              <Text>Traitement en cours...</Text>
            ) : recordingState === 'idle' ? (
              recordingMode === 'video' ? (
                'Prêt à enregistrer'
              ) : (
                'Prêt à capturer'
              )
            ) : (
              'En cours d\'enregistrement'
            )}
          </Text>

          {/* Settings Info */}
          {recordingState === 'recording' && (
            <View style={styles.settingsInfo}>
              <Text style={styles.settingsInfoText}>
                Qualité: {settings.quality} • Durée max: {settings.maxDuration}s
              </Text>
            </View>
          )}
        </View>

        {/* Gallery Button */}
        <TouchableOpacity
          style={styles.galleryButton}
          onPress={navigateToGallery}
          accessible={true}
          accessibilityLabel={`Galerie (${recordingCount})`}
          accessibilityHint="Appuyez pour accéder à vos enregistrements"
          activeOpacity={0.7}
        >
          <Ionicons name="folder-open-outline" size={24} color={colors.primary} />
          <View style={styles.galleryContent}>
            <Text style={styles.galleryButtonText}>Galerie</Text>
            <Text style={styles.galleryCount}>({recordingCount})</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={colors.primaryLight} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: fontSize.base,
    color: colors.textSecondary,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: 'bold',
    color: colors.primary,
  },
  settingsButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  recordSection: {
    alignItems: 'center',
    marginVertical: 40,
    flex: 1,
    justifyContent: 'center',
  },
  statusText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  settingsInfo: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.surface,
    borderRadius: 8,
  },
  settingsInfoText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  galleryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: 20,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  galleryContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  galleryButtonText: {
    fontSize: fontSize.base,
    color: colors.primary,
    fontWeight: '600',
  },
  galleryCount: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});
