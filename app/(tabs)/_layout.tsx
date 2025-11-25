/**
 * Bottom Tabs Navigation Layout
 * Structure les trois écrans principaux en onglets avec navigation inférieure
 */

import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '../../theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginBottom: 3,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Enregistrement',
          tabBarLabel: 'Enregistrement',
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="videocam" size={24} color={color} />
          ),
          tabBarAccessibilityLabel: 'Écran d\'enregistrement',
        }}
      />
      <Tabs.Screen
        name="gallery"
        options={{
          title: 'Galerie',
          tabBarLabel: 'Galerie',
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="image" size={24} color={color} />
          ),
          tabBarAccessibilityLabel: 'Écran de galerie',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Paramètres',
          tabBarLabel: 'Paramètres',
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="settings" size={24} color={color} />
          ),
          tabBarAccessibilityLabel: 'Écran de paramètres',
        }}
      />
    </Tabs>
  );
}
