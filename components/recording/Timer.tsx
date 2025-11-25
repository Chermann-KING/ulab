/**
 * Composant affichage du timer d'enregistrement
 */

import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { colors, fontSize } from '../../theme';

interface TimerProps {
  seconds: number;
  isRecording: boolean;
}

/**
 * Formate les secondes au format HH:MM:SS
 */
const formatTime = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

export const Timer: React.FC<TimerProps> = ({ seconds, isRecording }) => {
  const formattedTime = formatTime(seconds);

  return (
    <Text
      style={[styles.timer, !isRecording && styles.timerIdle]}
      accessible={true}
      accessibilityRole="text"
      accessibilityLabel={`Temps écoulé: ${formattedTime}`}
      accessibilityLiveRegion="polite"
      testID="timer-display"
    >
      {formattedTime}
    </Text>
  );
};

const styles = StyleSheet.create({
  timer: {
    fontSize: fontSize['3xl'],
    fontWeight: '300',
    color: colors.error,
    textAlign: 'center',
    marginVertical: 20,
    fontVariant: ['tabular-nums'],
    fontFamily: 'Courier New',
  },
  timerIdle: {
    color: colors.text,
  },
});
