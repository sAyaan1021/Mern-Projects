import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from 'context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

// Import screens (we'll create these later)
import { InstituteAcademicScreen } from 'screens/institute/InstituteAcademicScreen';
import { InstituteSkillsScreen } from 'screens/institute/InstituteSkillsScreen';
import { InstituteOpportunitiesScreen } from 'screens/institute/InstituteOpportunitiesScreen';
import { InstituteDocumentsScreen } from 'screens/institute/InstituteDocumentsScreen';
import { InstituteProfileScreen } from 'screens/institute/InstituteProfileScreen';

const Tab = createBottomTabNavigator();

export const InstituteTabs = () => {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.background,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Academic"
        component={InstituteAcademicScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Skills"
        component={InstituteSkillsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="briefcase" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Opportunities"
        component={InstituteOpportunitiesScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="target" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Documents"
        component={InstituteDocumentsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="document-text" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={InstituteProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

