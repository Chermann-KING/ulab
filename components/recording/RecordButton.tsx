/**
 * Composant bouton d'enregistrement principal
 * Bouton circulaire animé avec indicateur de statut
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Animated,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { IconName, RecordingMode } from '../../types';

interface RecordButtonProps {
  isRecording: boolean;
  onPress: () => void;
  disabled?: boolean;
  mode: RecordingMode;
}

export const RecordButton: React.FC<RecordButtonProps> = ({
  isRecording,
  onPress,
  disabled = false,
  mode,
}) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Animation de pulsation lors de l'enregistrement
  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isRecording, pulseAnim]);

  // Animation au touch
  const handlePressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.95,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    if (!disabled) {
      onPress();
    }
  };

  const getIconName = (): IconName => {
    if (isRecording) {
      return 'stop';
    }
    return mode === 'video' ? 'videocam' : 'camera';
  };

  const accessibilityLabel =
    mode === 'screenshot'
      ? isRecording
        ? 'Capturer screenshot'
        : 'Prendre screenshot'
      : isRecording
        ? 'Arrêter l\'enregistrement'
        : 'Démarrer l\'enregistrement vidéo';

  return (
    <View
      style={styles.container}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Double-appuyez pour contrôler l'enregistrement"
    >
      {/* Anneau extérieur animé */}
      <Animated.View
        style={[
          styles.outerRing,
          {
            transform: [{ scale: isRecording ? pulseAnim : 1 }],
          },
        ]}
      />

      {/* Bouton principal */}
      <Animated.View
        style={[
          styles.buttonWrapper,
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.button,
            isRecording && styles.buttonRecording,
            disabled && styles.buttonDisabled,
          ]}
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled}
          activeOpacity={0.8}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={getIconName()}
            size={40}
            color={colors.white}
            testID="record-button-icon"
          />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  outerRing: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: colors.primaryLight + '20',
    zIndex: 0,
  },
  buttonWrapper: {
    zIndex: 1,
  },
  button: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  buttonRecording: {
    backgroundColor: colors.error,
    borderRadius: 20,
    width: 95,
    height: 95,
    elevation: 6,
    shadowOpacity: 0.35,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
