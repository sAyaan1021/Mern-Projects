import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from 'context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

// Import screens
import { SchoolDashboardScreen } from 'screens/school/SchoolDashboardScreen';
import { SchoolAcademicScreen } from 'screens/school/SchoolAcademicScreen';
import { SchoolRecommendationsScreen } from 'screens/school/SchoolRecommendationsScreen';
import { SchoolAIAssistanceScreen } from 'screens/school/SchoolAIAssistanceScreen';
import { SchoolProfileScreen } from 'screens/school/SchoolProfileScreen';
import { SchoolAttendanceScreen } from 'screens/school/SchoolAttendanceScreen';
import { SchoolDocumentsScreen } from 'screens/school/SchoolDocumentsScreen';
import { SchemesScreen } from 'screens/SchemesScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

export const SchoolTabs = () => {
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
        name="Dashboard"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      >
        {() => (
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="DashboardMain" component={SchoolDashboardScreen} />
            <Stack.Screen name="Schemes" component={SchemesScreen} />
            <Stack.Screen name="Attendance" component={SchoolAttendanceScreen} />
            <Stack.Screen name="Documents" component={SchoolDocumentsScreen} />
          </Stack.Navigator>
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Academic"
        component={SchoolAcademicScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Recommendations"
        component={SchoolRecommendationsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="star" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="AI Assistance"
        component={SchoolAIAssistanceScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="sparkles" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={SchoolProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

