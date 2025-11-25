/**
 * Composant sélecteur de mode (Vidéo / Screenshot)
 */

import React from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize } from '../../theme';
import { RecordingMode } from '../../types';

interface ModeSelectorProps {
  currentMode: RecordingMode;
  onModeChange: (mode: RecordingMode) => void;
  disabled?: boolean;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  currentMode,
  onModeChange,
  disabled = false,
}) => {
  const handleVideoPress = () => {
    if (!disabled) {
      onModeChange('video');
    }
  };

  const handleScreenshotPress = () => {
    if (!disabled) {
      onModeChange('screenshot');
    }
  };

  return (
    <View
      style={styles.container}
      accessible={true}
      accessibilityRole="radiogroup"
      accessibilityLabel="Sélectionner le mode d'enregistrement"
    >
      {/* Mode Vidéo */}
      <TouchableOpacity
        style={[
          styles.modeButton,
          currentMode === 'video' && styles.modeButtonActive,
          disabled && styles.modeButtonDisabled,
        ]}
        onPress={handleVideoPress}
        disabled={disabled}
        accessible={true}
        accessibilityRole="radio"
        accessibilityLabel="Mode vidéo"
        accessibilityState={{ selected: currentMode === 'video' }}
        accessibilityHint="Enregistrer une vidéo d'écran"
        activeOpacity={0.7}
      >
        <Ionicons
          name="videocam"
          size={20}
          color={currentMode === 'video' ? colors.white : colors.textSecondary}
          style={styles.icon}
        />
        <Text
          style={[
            styles.modeButtonText,
            currentMode === 'video' && styles.modeButtonTextActive,
          ]}
        >
          Vidéo
        </Text>
      </TouchableOpacity>

      {/* Mode Screenshot */}
      <TouchableOpacity
        style={[
          styles.modeButton,
          currentMode === 'screenshot' && styles.modeButtonActive,
          disabled && styles.modeButtonDisabled,
        ]}
        onPress={handleScreenshotPress}
        disabled={disabled}
        accessible={true}
        accessibilityRole="radio"
        accessibilityLabel="Mode screenshot"
        accessibilityState={{ selected: currentMode === 'screenshot' }}
        accessibilityHint="Capturer une image de l'écran"
        activeOpacity={0.7}
      >
        <Ionicons
          name="camera"
          size={20}
          color={currentMode === 'screenshot' ? colors.white : colors.textSecondary}
          style={styles.icon}
        />
        <Text
          style={[
            styles.modeButtonText,
            currentMode === 'screenshot' && styles.modeButtonTextActive,
          ]}
        >
          Screenshot
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginHorizontal: 40,
    backgroundColor: colors.surface,
    borderRadius: 25,
    padding: 4,
    marginBottom: 40,
    gap: 4,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    gap: 8,
  },
  modeButtonActive: {
    backgroundColor: colors.primary,
  },
  modeButtonDisabled: {
    opacity: 0.5,
  },
  icon: {
    marginRight: 4,
  },
  modeButtonText: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  modeButtonTextActive: {
    color: colors.white,
  },
});
