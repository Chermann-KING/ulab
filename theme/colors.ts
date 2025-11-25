/**
 * Palette de couleurs fuchsia accessible WCAG AAA
 * Thème principal de l'application Ulab
 */

export const colors = {
  // Couleurs principales
  primary: '#d946ef',           // Fuchsia principal
  primaryDark: '#a21caf',       // Fuchsia sombre
  primaryLight: '#f0abfc',      // Fuchsia clair

  // Variantes accessibles (WCAG AAA)
  background: '#fdf4ff',        // Fond très clair
  surface: '#fae8ff',           // Surface légèrement teintée
  text: '#1e1b4b',              // Texte sombre (contraste élevé)
  textSecondary: '#4c1d95',     // Texte secondaire

  // États
  success: '#10b981',           // Vert succès
  warning: '#f59e0b',           // Ambre avertissement
  error: '#ef4444',             // Rouge erreur
  disabled: '#e9d5ff',          // Gris désactivé

  // Ombres et bordures
  shadow: 'rgba(217, 70, 239, 0.15)',
  border: '#e9d5ff',

  // Nuances supplémentaires
  transparent: 'transparent',
  white: '#ffffff',
  black: '#000000',
} as const;

export type ColorKey = keyof typeof colors;
