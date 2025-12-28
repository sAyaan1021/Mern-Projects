import React, { useState, useEffect } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export const Navigation = () => {
  const navigation = useNavigation();
  const [currentRoute, setCurrentRoute] = useState<string>('Home');

  useEffect(() => {
    const unsubscribe = navigation.addListener('state', (e) => {
      try {
        const state = e.data?.state || navigation.getState();
        const route = state?.routes[state?.index]?.name;
        if (route) {
          setCurrentRoute(route);
        }
      } catch (error) {
        // Fallback: try to get state directly
        try {
          const state = navigation.getState();
          const route = state?.routes[state?.index]?.name;
          if (route) {
            setCurrentRoute(route);
          }
        } catch {
          // If all else fails, keep current state
        }
      }
    });

    // Set initial route
    try {
      const state = navigation.getState();
      const route = state?.routes[state?.index]?.name;
      if (route) {
        setCurrentRoute(route);
      }
    } catch {
      // If getState fails, default to Home
      setCurrentRoute('Home');
    }

    return unsubscribe;
  }, [navigation]);

  const navItems = [
    { name: 'Home', screen: 'Home' },
    { name: 'About', screen: 'About' },
    { name: 'Contact', screen: 'Contact' },
  ];

  return (
    <View className="flex-row justify-center items-center gap-4 py-3 bg-gray-100 border-t border-gray-200">
      {navItems.map((item) => {
        const isActive = currentRoute === item.screen;
        return (
          <TouchableOpacity
            key={item.screen}
            onPress={() => navigation.navigate(item.screen as never)}
            className={`px-4 py-2 rounded-md ${
              isActive ? 'bg-blue-500' : 'bg-transparent'
            }`}
          >
            <Text
              className={`text-sm font-medium ${
                isActive ? 'text-white' : 'text-gray-700'
              }`}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

