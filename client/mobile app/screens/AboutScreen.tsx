import React from 'react';
import { Text, View } from 'react-native';
import { ScreenContent } from 'components/ScreenContent';

export const AboutScreen = () => {
  return (
    <ScreenContent title="About" path="screens/AboutScreen.tsx">
      <Text className="text-base text-gray-600">This is the About screen</Text>
    </ScreenContent>
  );
};


