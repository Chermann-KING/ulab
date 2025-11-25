/**
 * Composant switch pour les paramètres
 */

import React from 'react';
import {
  View,
  Switch,
  Text,
  StyleSheet,
} from 'react-native';
import { colors, fontSize } from '../../theme';

interface SettingSwitchProps {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  testID?: string;
}

export const SettingSwitch: React.FC<SettingSwitchProps> = ({
  label,
  description,
  value,
  onValueChange,
  disabled = false,
  testID,
}) => {
  return (
    <View
      style={[styles.container, disabled && styles.containerDisabled]}
      accessible={true}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={description}
      accessibilityState={{ checked: value, disabled }}
    >
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        {description && (
          <Text style={styles.description}>{description}</Text>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: colors.disabled, true: colors.primaryLight }}
        thumbColor={value ? colors.primary : colors.textSecondary}
        ios_backgroundColor={colors.disabled}
        style={styles.switch}
        testID={testID}
        accessibilityLabel={label}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  containerDisabled: {
    opacity: 0.5,
  },
  content: {
    flex: 1,
    marginRight: 12,
  },
  label: {
    fontSize: fontSize.base,
    fontWeight: '500',
    color: colors.text,
  },
  description: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 4,
  },
  switch: {
    marginLeft: 8,
  },
});
