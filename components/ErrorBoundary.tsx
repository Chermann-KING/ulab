/**
 * Error Boundary pour capturer et afficher les erreurs
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize } from '../theme';

interface Props {
  children: React.ReactNode;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: string;
}

/**
 * Error Boundary - Capture les erreurs dans les composants enfants
 */
export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: '',
    };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('✗ Error caught by boundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo: errorInfo.componentStack || '',
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: '',
    });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.container}>
          <ScrollView style={styles.content}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="alert-circle"
                size={64}
                color={colors.error}
              />
            </View>

            <Text style={styles.title}>Une erreur s'est produite</Text>

            {this.state.error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorTitle}>Détails de l'erreur:</Text>
                <Text style={styles.errorMessage}>
                  {this.state.error.message}
                </Text>
              </View>
            )}

            {this.state.errorInfo && (
              <View style={styles.stackBox}>
                <Text style={styles.stackTitle}>Stack trace:</Text>
                <Text style={styles.stackTrace}>
                  {this.state.errorInfo.slice(0, 500)}...
                </Text>
              </View>
            )}

            <Text style={styles.instruction}>
              Vous pouvez réessayer en appuyant sur le bouton ci-dessous.
              Si le problème persiste, veuillez redémarrer l'application.
            </Text>
          </ScrollView>

          <TouchableOpacity
            style={styles.button}
            onPress={this.handleReset}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh" size={20} color="white" />
            <Text style={styles.buttonText}>Réessayer</Text>
          </TouchableOpacity>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  iconContainer: {
    alignItems: 'center',
    marginVertical: 30,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 20,
  },
  errorBox: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: colors.error,
  },
  errorTitle: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  stackBox: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  stackTitle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  stackTrace: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    fontFamily: 'Courier New',
    lineHeight: 16,
  },
  instruction: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
    lineHeight: 24,
    marginVertical: 20,
    textAlign: 'center',
  },
  button: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    marginHorizontal: 20,
    marginBottom: 20,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: fontSize.base,
    fontWeight: '600',
  },
});
