/**
 * Composant sélecteur de qualité d'enregistrement
 */

import React from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RecordingConfig } from '../../types/recording';
import { colors, fontSize } from '../../theme';

interface QualitySelectorProps {
  quality: RecordingConfig['quality'];
  onQualityChange: (quality: RecordingConfig['quality']) => void;
}

const QUALITY_OPTIONS: {
  value: RecordingConfig['quality'];
  label: string;
  description: string;
}[] = [
  { value: 'low', label: 'Basse', description: '480p - ~1MB/min' },
  { value: 'medium', label: 'Moyenne', description: '720p - ~2.5MB/min' },
  { value: 'high', label: 'Haute', description: '1080p - ~5MB/min' },
  { value: 'ultra', label: 'Ultra', description: '1440p - ~10MB/min' },
];

export const QualitySelector: React.FC<QualitySelectorProps> = ({
  quality,
  onQualityChange,
}) => {
  return (
    <View
      style={styles.container}
      accessible={true}
      accessibilityRole="radiogroup"
      accessibilityLabel="Sélectionner la qualité d'enregistrement"
    >
      <Text style={styles.title}>Qualité d&apos;enregistrement</Text>

      <View style={styles.optionsContainer}>
        {QUALITY_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.option,
              quality === option.value && styles.optionSelected,
            ]}
            onPress={() => onQualityChange(option.value)}
            accessible={true}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: quality === option.value }}
            accessibilityHint={option.description}
            activeOpacity={0.7}
          >
            <View style={styles.radioButton}>
              {quality === option.value && (
                <View style={styles.radioButtonInner} />
              )}
            </View>
            <View style={styles.optionContent}>
              <Text style={styles.optionLabel}>{option.label}</Text>
              <Text style={styles.optionDescription}>{option.description}</Text>
            </View>
            {quality === option.value && (
              <Ionicons name="checkmark" size={24} color={colors.primary} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  optionsContainer: {
    gap: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: colors.surface,
    gap: 12,
  },
  optionSelected: {
    backgroundColor: colors.primaryLight + '20',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  optionContent: {
    flex: 1,
  },
  optionLabel: {
    fontSize: fontSize.base,
    fontWeight: '500',
    color: colors.text,
  },
  optionDescription: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
