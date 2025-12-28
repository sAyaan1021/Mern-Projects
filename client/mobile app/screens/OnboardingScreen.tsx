import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'context/ThemeContext';
import { AppType } from 'config/theme';
import { Button } from 'components/Button';
import { Ionicons } from '@expo/vector-icons';

interface OnboardingScreenProps {
  onSelectType: (type: AppType) => void;
  onSkip: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onSelectType,
  onSkip,
}) => {
  const { theme, appType } = useTheme();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1">
        {/* Header with skip button */}
        <View className="flex-row justify-end px-6 pt-4">
          <TouchableOpacity onPress={onSkip}>
            <Text className="text-base text-gray-600">Skip</Text>
          </TouchableOpacity>
        </View>

        {/* Main content */}
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-3xl font-bold text-center mb-2" style={{ color: theme.text, fontFamily: 'Pacifico_400Regular' }}>
            Welcome to
          </Text>
          <Text className="text-3xl font-bold text-center mb-8" style={{ color: theme.primary, fontFamily: 'Pacifico_400Regular' }}>
            Student Portal
          </Text>

          <Text className="text-lg text-center mb-12 text-gray-600 px-4">
            Select your institution type to get started
          </Text>

          {/* School Option */}
          <TouchableOpacity
            onPress={() => onSelectType('school')}
            className="w-full mb-4"
            activeOpacity={0.8}
          >
            <View
              className="rounded-2xl p-6 border-2"
              style={{
                borderColor: appType === 'school' ? theme.primary : theme.border,
                backgroundColor: appType === 'school' ? `${theme.primary}10` : theme.surface,
              }}
            >
              <View className="flex-row items-center">
                <View
                  className="w-16 h-16 rounded-full items-center justify-center mr-4"
                  style={{ backgroundColor: '#1e3a8a' }}
                >
                  <Ionicons name="school" size={32} color="#ffffff" />
                </View>
                <View className="flex-1">
                  <Text className="text-xl font-bold mb-1" style={{ color: theme.text }}>
                    School
                  </Text>
                  <Text className="text-sm text-gray-600">
                    Access your academic records, marks, and documents
                  </Text>
                </View>
                {appType === 'school' && (
                  <View
                    className="w-6 h-6 rounded-full items-center justify-center"
                    style={{ backgroundColor: theme.primary }}
                  >
                    <Ionicons name="checkmark" size={16} color="#ffffff" />
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>

          {/* Institute/College Option */}
          <TouchableOpacity
            onPress={() => onSelectType('institute')}
            className="w-full"
            activeOpacity={0.8}
          >
            <View
              className="rounded-2xl p-6 border-2"
              style={{
                borderColor: appType === 'institute' ? theme.primary : theme.border,
                backgroundColor: appType === 'institute' ? `${theme.primary}10` : theme.surface,
              }}
            >
              <View className="flex-row items-center">
                <View
                  className="w-16 h-16 rounded-full items-center justify-center mr-4"
                  style={{ backgroundColor: '#6b21a8' }}
                >
                  <Ionicons name="library" size={32} color="#ffffff" />
                </View>
                <View className="flex-1">
                  <Text className="text-xl font-bold mb-1" style={{ color: theme.text }}>
                    College/Institute
                  </Text>
                  <Text className="text-sm text-gray-600">
                    Manage skills, projects, and opportunities
                  </Text>
                </View>
                {appType === 'institute' && (
                  <View
                    className="w-6 h-6 rounded-full items-center justify-center"
                    style={{ backgroundColor: theme.primary }}
                  >
                    <Ionicons name="checkmark" size={16} color="#ffffff" />
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>

          {/* Continue Button */}
          <View className="w-full mt-8">
            <Button
              title="Continue"
              onPress={() => {
                // Navigation will be handled by parent
                onSkip();
              }}
              variant="primary"
              size="lg"
              fullWidth
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

