import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  Pacifico_400Regular,
} from '@expo-google-fonts/pacifico';
import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from '@expo-google-fonts/instrument-serif';
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_500Medium,
  PlayfairDisplay_600SemiBold,
  PlayfairDisplay_700Bold,
  PlayfairDisplay_800ExtraBold,
  PlayfairDisplay_900Black,
} from '@expo-google-fonts/playfair-display';
import {
  DynaPuff_400Regular,
  DynaPuff_500Medium,
  DynaPuff_600SemiBold,
  DynaPuff_700Bold,
} from '@expo-google-fonts/dynapuff';

import { ThemeProvider, useTheme } from 'context/ThemeContext';
import { AuthProvider, useAuth } from 'context/AuthContext';
import { OnboardingScreen } from 'screens/OnboardingScreen';
import { LoginScreen } from 'screens/LoginScreen';
import { SchoolTabs } from 'navigation/SchoolTabs';
import { InstituteTabs } from 'navigation/InstituteTabs';

import './global.css';

const Stack = createNativeStackNavigator();

// Main App Navigator Component
const AppNavigator = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { setAppType } = useTheme();
  const [showOnboarding, setShowOnboarding] = useState(true);

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
  };

  // Update theme based on institute_type when user logs in
  React.useEffect(() => {
    if (user?.student_data?.institute_type) {
      const instituteType = user.student_data.institute_type;
      // Set theme based on institute_type: 'School' -> 'school', 'College' or 'Institute' -> 'institute'
      setAppType(instituteType === 'School' ? 'school' : 'institute');
    }
  }, [user, setAppType]);

  // Determine which dashboard to show based on institute_type from user data
  const getDashboard = () => {
    // Use institute_type from student_data if available
    const instituteType = user?.student_data?.institute_type;
    
    if (instituteType === 'School') {
      return SchoolTabs;
    } else if (instituteType === 'College' || instituteType === 'Institute') {
      return InstituteTabs;
    }
    
    // Fallback to role-based navigation
    if (user?.role === 'student') {
      return SchoolTabs;
    } else if (user?.role === 'institute' || user?.role === 'teacher') {
      return InstituteTabs;
    }
    
    // Default to school
    return SchoolTabs;
  };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#1e3a8a" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        {showOnboarding ? (
          <Stack.Screen name="Onboarding">
            {() => (
              <OnboardingScreen
                onSelectType={setAppType}
                onSkip={handleOnboardingComplete}
              />
            )}
          </Stack.Screen>
        ) : !isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <Stack.Screen name="Dashboard" component={getDashboard()} />
        )}
      </Stack.Navigator>
      <StatusBar style="auto" />
    </NavigationContainer>
  );
};

// Root App Component
export default function App() {
  const [fontsLoaded] = useFonts({
    Pacifico_400Regular,
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
    PlayfairDisplay_400Regular,
    PlayfairDisplay_500Medium,
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_700Bold,
    PlayfairDisplay_800ExtraBold,
    PlayfairDisplay_900Black,
    DynaPuff_400Regular,
    DynaPuff_500Medium,
    DynaPuff_600SemiBold,
    DynaPuff_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#1e3a8a" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ThemeProvider>
          <AppNavigator />
        </ThemeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
