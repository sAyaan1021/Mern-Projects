import React, { useState } from 'react';
import { View, Text, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'context/ThemeContext';
import { useAuth } from 'context/AuthContext';
import { Button } from 'components/Button';

export const LoginScreen: React.FC = () => {
  const { theme } = useTheme();
  const { login } = useAuth();
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!password || !usernameOrEmail) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      // Backend automatically handles both username and email
      const credentials = { username: usernameOrEmail, password };

      await login(credentials);
      // Navigation will happen automatically via auth state change
    } catch (error: any) {
      Alert.alert(
        'Login Failed',
        error.response?.data?.detail || error.message || 'Invalid credentials. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 px-6 pt-8">
            {/* Header */}
            <View className="mb-8">
              <Text className="text-3xl font-bold mb-2" style={{ color: theme.text }}>
                Welcome Back
              </Text>
              <Text className="text-base text-gray-600">
                Sign in to continue to your account
              </Text>
            </View>

            {/* Login Form */}
            <View className="mb-6">
              {/* Username or Email Input */}
              <View className="mb-4">
                <Text className="text-sm font-medium mb-2 text-gray-700">
                  Username or Email
                </Text>
                <TextInput
                  value={usernameOrEmail}
                  onChangeText={setUsernameOrEmail}
                  placeholder="Enter your username or email"
                  className="border rounded-xl px-4 py-3 text-base"
                  style={{
                    borderColor: theme.border,
                    color: theme.text,
                  }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                />
              </View>

              {/* Password Input */}
              <View className="mb-6">
                <Text className="text-sm font-medium mb-2 text-gray-700">
                  Password
                </Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  className="border rounded-xl px-4 py-3 text-base"
                  style={{
                    borderColor: theme.border,
                    color: theme.text,
                  }}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              {/* Login Button */}
              <Button
                title="Sign In"
                onPress={handleLogin}
                variant="primary"
                size="lg"
                fullWidth
                loading={loading}
                disabled={loading}
              />
            </View>

            {/* Footer */}
            <View className="items-center mt-auto pb-8">
              <Text className="text-sm text-gray-500">
                Don't have an account?{' '}
                <Text className="font-semibold" style={{ color: theme.primary }}>
                  Contact Admin
                </Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

