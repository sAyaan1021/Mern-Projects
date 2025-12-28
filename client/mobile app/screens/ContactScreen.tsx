import React from 'react';
import { Text, View } from 'react-native';
import { ScreenContent } from 'components/ScreenContent';

export const ContactScreen = () => {
  return (
    <ScreenContent title="Contact" path="screens/ContactScreen.tsx">
      <Text className="text-base text-gray-600">This is the Contact screen</Text>
    </ScreenContent>
  );
};


