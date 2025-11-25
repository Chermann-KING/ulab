/**
 * Types pour les composants UI et icônes
 */

/**
 * Noms d'icônes Ionicons supportées par l'application
 */
export type IconName =
  | 'stop'
  | 'videocam'
  | 'camera'
  | 'folder-open-outline'
  | 'settings-outline'
  | 'chevron-forward'
  | 'chevron-back'
  | 'play-circle'
  | 'image'
  | 'grid'
  | 'heart'
  | 'trash-outline'
  | 'cloud-download-outline';

/**
 * Rôles d'accessibilité pour les composants
 */
export type AccessibilityRoleType =
  | 'button'
  | 'text'
  | 'radio'
  | 'radiogroup'
  | 'tab'
  | 'list'
  | 'switch'
  | 'checkbox'
  | 'menu';

/**
 * Régions d'accessibilité en direct
 */
export type AccessibilityLiveRegion = 'polite' | 'assertive' | 'none';

/**
 * État d'accessibilité
 */
export interface AccessibilityState {
  disabled?: boolean;
  selected?: boolean;
  checked?: boolean | 'mixed';
  expanded?: boolean;
  busy?: boolean;
}

/**
 * Propriétés d'accessibilité communes
 */
export interface AccessibilityProps {
  accessible?: boolean;
  accessibilityRole?: AccessibilityRoleType;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityState?: AccessibilityState;
  accessibilityLiveRegion?: AccessibilityLiveRegion;
}

/**
 * Props communes pour les boutons
 */
export interface ButtonProps extends AccessibilityProps {
  onPress: () => void;
  disabled?: boolean;
  activeOpacity?: number;
  testID?: string;
}

/**
 * Mode d'enregistrement
 */
export type RecordingMode = 'video' | 'screenshot';

/**
 * Filtre de galerie
 */
export type GalleryFilter = 'all' | 'videos' | 'screenshots' | 'favorites';
