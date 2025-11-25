/**
 * Composant onglets de filtrage
 */

import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize } from '../../theme';
import { IconName, GalleryFilter } from '../../types';

export type FilterType = GalleryFilter;

interface FilterTabsProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

const FILTERS: {
  key: FilterType;
  label: string;
  icon: IconName;
  description: string;
}[] = [
  { key: 'all', label: 'Tous', icon: 'grid', description: 'Tous les enregistrements' },
  { key: 'videos', label: 'Vidéos', icon: 'videocam', description: 'Vidéos uniquement' },
  {
    key: 'screenshots',
    label: 'Screenshots',
    icon: 'image',
    description: 'Screenshots uniquement',
  },
  { key: 'favorites', label: 'Favoris', icon: 'heart', description: 'Vos favoris' },
];

export const FilterTabs: React.FC<FilterTabsProps> = ({ activeFilter, onFilterChange }) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
      scrollEventThrottle={16}
    >
      <View style={styles.tabsContainer}>
        {FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter.key}
            style={[styles.tab, activeFilter === filter.key && styles.tabActive]}
            onPress={() => onFilterChange(filter.key)}
            accessible={true}
            accessibilityRole="tab"
            accessibilityLabel={filter.label}
            accessibilityState={{ selected: activeFilter === filter.key }}
            accessibilityHint={filter.description}
            activeOpacity={0.7}
          >
            <Ionicons
              name={filter.icon as any}
              size={18}
              color={activeFilter === filter.key ? colors.white : colors.textSecondary}
              style={styles.icon}
            />
            <Text style={[styles.tabText, activeFilter === filter.key && styles.tabTextActive]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.surface,
    gap: 8,
    marginHorizontal: 4,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  icon: {
    marginRight: 2,
  },
  tabText: {
    fontSize: fontSize.sm,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.white,
  },
});
