/**
 * Écran paramètres
 * Gestion des paramètres d'enregistrement avec Settings Context
 */

import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Text,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  QualitySelector,
  SettingSwitch,
  StorageInfo,
} from '../components/settings';
import { DatabaseService } from '../services/DatabaseService';
import { useSettings } from '../context/SettingsContext';
import { colors, fontSize } from '../theme';

export const SettingsScreen = () => {
  const insets = useSafeAreaInsets();
  const dbServiceRef = React.useRef(DatabaseService.getInstance());

  // Utiliser le Settings Context
  const { settings, updateSettings, isLoading: contextLoading } = useSettings();

  // États locaux
  const [recordingCount, setRecordingCount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  // Charger le nombre d'enregistrements au montage et à chaque focus
  useFocusEffect(
    React.useCallback(() => {
      loadRecordingCount();
    }, [])
  );

  const loadRecordingCount = async () => {
    try {
      const count = await dbServiceRef.current.getRecordingCount();
      setRecordingCount(count);
    } catch (error) {
      console.error('✗ Erreur lors du chargement du compteur:', error);
    }
  };

  const handleQualityChange = async (quality: 'low' | 'medium' | 'high' | 'ultra') => {
    try {
      setIsSaving(true);
      await updateSettings({ quality });
    } catch (error) {
      Alert.alert('✗ Erreur', 'Impossible de sauvegarder la qualité.');
      console.error('✗ Erreur:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAudioChange = async (value: boolean) => {
    try {
      setIsSaving(true);
      await updateSettings({ includeAudio: value });
    } catch (error) {
      Alert.alert('✗ Erreur', 'Impossible de sauvegarder le paramètre audio.');
      console.error('✗ Erreur:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleMicrophoneChange = async (value: boolean) => {
    try {
      setIsSaving(true);
      await updateSettings({ includeMicrophone: value });
    } catch (error) {
      Alert.alert('✗ Erreur', 'Impossible de sauvegarder le paramètre microphone.');
      console.error('✗ Erreur:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetToDefaults = () => {
    Alert.alert(
      'Réinitialiser les paramètres',
      'Êtes-vous sûr de vouloir réinitialiser tous les paramètres aux valeurs par défaut?',
      [
        {
          text: 'Confirmer',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsSaving(true);
              await updateSettings({
                quality: 'high',
                includeAudio: true,
                includeMicrophone: true,
                maxDuration: 300,
                frameRate: 30,
              });
              Alert.alert('✓ Succès', 'Paramètres réinitialisés.');
            } catch (error) {
              Alert.alert('✗ Erreur', 'Impossible de réinitialiser les paramètres.');
            } finally {
              setIsSaving(false);
            }
          },
        },
        { text: 'Annuler', style: 'cancel' },
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      'Nettoyer les fichiers orphelins',
      'Êtes-vous sûr de vouloir supprimer les fichiers dont la base de données n\'a pas de trace?',
      [
        {
          text: 'Confirmer',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsSaving(true);
              const result = await dbServiceRef.current.cleanupOrphanedFiles();
              Alert.alert(
                '✓ Succès',
                `${result.deletedCount} enregistrement(s) orphelin(s) supprimé(s).`
              );
              await loadRecordingCount();
            } catch (error) {
              Alert.alert('✗ Erreur', 'Impossible de nettoyer les fichiers orphelins.');
              console.error('Erreur lors du nettoyage:', error);
            } finally {
              setIsSaving(false);
            }
          },
        },
        { text: 'Annuler', style: 'cancel' },
      ]
    );
  };

  if (contextLoading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Chargement des paramètres...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.safeArea, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Paramètres</Text>
        </View>

        {/* Contenu */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Qualité */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Enregistrement</Text>
            {isSaving ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : (
              <QualitySelector
                quality={settings.quality}
                onQualityChange={handleQualityChange}
              />
            )}
          </View>

          {/* Durée maximale */}
          <View style={styles.section}>
            <View style={styles.durationBox}>
              <View>
                <Text style={styles.durationLabel}>Durée maximale</Text>
                <Text style={styles.durationDescription}>
                  {settings.maxDuration > 0
                    ? `Arrêt automatique après ${settings.maxDuration} secondes`
                    : 'Pas de limite de durée'}
                </Text>
              </View>
              <Text style={styles.durationValue}>{settings.maxDuration}s</Text>
            </View>
          </View>

          {/* Audio */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Audio</Text>
            <SettingSwitch
              label="Audio système"
              description="Enregistrer le son du système"
              value={settings.includeAudio}
              onValueChange={handleAudioChange}
              disabled={isSaving}
            />
            <SettingSwitch
              label="Microphone"
              description="Enregistrer l'audio du microphone"
              value={settings.includeMicrophone}
              onValueChange={handleMicrophoneChange}
              disabled={isSaving}
            />
          </View>

          {/* Stockage */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Stockage</Text>
            <StorageInfo recordingCount={recordingCount} />
          </View>

          {/* Actions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Actions</Text>

            <TouchableOpacity
              style={[styles.actionButton, isSaving && styles.actionButtonDisabled]}
              onPress={handleClearCache}
              disabled={isSaving}
              accessible={true}
              accessibilityLabel="Nettoyer le cache"
              accessibilityHint="Supprime les fichiers temporaires"
              activeOpacity={0.7}
            >
              <Ionicons
                name="trash-outline"
                size={20}
                color={colors.warning}
                style={styles.actionIcon}
              />
              <Text style={styles.actionText}>Nettoyer le cache</Text>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, isSaving && styles.actionButtonDisabled]}
              onPress={handleResetToDefaults}
              disabled={isSaving}
              accessible={true}
              accessibilityLabel="Réinitialiser les paramètres"
              accessibilityHint="Restaure les paramètres par défaut"
              activeOpacity={0.7}
            >
              <Ionicons
                name="refresh"
                size={20}
                color={colors.primary}
                style={styles.actionIcon}
              />
              <Text style={styles.actionText}>Réinitialiser les paramètres</Text>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          {/* À propos */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>À propos</Text>
            <View style={styles.aboutItem}>
              <Text style={styles.aboutLabel}>Application</Text>
              <Text style={styles.aboutValue}>Ulab v1.0.0</Text>
            </View>
            <View style={styles.aboutItem}>
              <Text style={styles.aboutLabel}>Enregistrements</Text>
              <Text style={styles.aboutValue}>{recordingCount}</Text>
            </View>
            <View style={styles.aboutItem}>
              <Text style={styles.aboutLabel}>Qualité active</Text>
              <Text style={styles.aboutValue}>{settings.quality}</Text>
            </View>
          </View>

          <View style={styles.spacer} />
        </ScrollView>
      </View>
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
  content: {
    flex: 1,
  },
  section: {
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.surface,
  },
  loadingBox: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  durationBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  durationLabel: {
    fontSize: fontSize.base,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 4,
  },
  durationDescription: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  durationValue: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.primary,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionIcon: {
    marginRight: 4,
  },
  actionText: {
    flex: 1,
    fontSize: fontSize.base,
    fontWeight: '500',
    color: colors.text,
  },
  aboutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  aboutLabel: {
    fontSize: fontSize.base,
    fontWeight: '500',
    color: colors.text,
  },
  aboutValue: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  spacer: {
    height: 40,
  },
});
