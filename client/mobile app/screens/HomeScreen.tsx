import React from 'react';
import { Text, View } from 'react-native';
import { ScreenContent } from 'components/ScreenContent';

export const HomeScreen = () => {
  return (
    <ScreenContent title="Home" path="screens/HomeScreen.tsx">
      <Text className="text-base text-gray-600">Welcome to the Home screen</Text>
    </ScreenContent>
  );
};


