import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'context/ThemeContext';
import { Card } from 'components/Card';
import { schemesService, Scheme } from 'services/schemesService';
import { Ionicons } from '@expo/vector-icons';

type TabType = 'jobs' | 'certificates' | 'courses' | 'internships';

export const InstituteOpportunitiesScreen = () => {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabType>('certificates');
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSchemes();
  }, [activeTab]);

  const loadSchemes = async () => {
    try {
      setLoading(true);
      setError(null);
      // Map tab types to scheme categories
      const categoryMap: Record<TabType, string> = {
        jobs: 'Job',
        certificates: 'Certificate',
        courses: 'Course',
        internships: 'Internship',
      };

      const category = categoryMap[activeTab];
      const data = await schemesService.getSchemes({
        category,
        is_active: true,
        limit: 20,
      });
      setSchemes(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load opportunities');
      console.error('Error loading schemes:', err);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'jobs' as TabType, label: 'Jobs', icon: 'briefcase' },
    { id: 'certificates' as TabType, label: 'Certificates', icon: 'ribbon' },
    { id: 'courses' as TabType, label: 'Courses', icon: 'book' },
    { id: 'internships' as TabType, label: 'Internships', icon: 'business' },
  ];

  const handleOpenWebsite = (url?: string) => {
    if (url) {
      Linking.openURL(url).catch((err) => {
        console.error('Error opening URL:', err);
      });
    }
  };

  const renderSchemeCard = (scheme: Scheme) => (
    <Card key={scheme.id} className="mb-3">
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1">
          <Text className="text-base font-semibold mb-1" style={{ color: theme.text }}>
            {scheme.title}
          </Text>
          {scheme.short_description && (
            <Text className="text-sm text-gray-600 mb-2">{scheme.short_description}</Text>
          )}
          {scheme.benefits && (
            <View className="flex-row items-start mb-2">
              <Ionicons name="gift" size={14} color={theme.primary} style={{ marginTop: 2 }} />
              <Text className="text-sm text-gray-600 ml-2 flex-1">{scheme.benefits}</Text>
            </View>
          )}
          <View className="flex-row items-center flex-wrap">
            {scheme.start_date && scheme.end_date && (
              <View className="flex-row items-center mr-4 mb-1">
                <Ionicons name="calendar" size={14} color={theme.textSecondary} />
                <Text className="text-xs text-gray-500 ml-1">
                  {new Date(scheme.start_date).toLocaleDateString()} - {new Date(scheme.end_date).toLocaleDateString()}
                </Text>
              </View>
            )}
            {scheme.state && (
              <View className="flex-row items-center mr-4 mb-1">
                <Ionicons name="location" size={14} color={theme.textSecondary} />
                <Text className="text-xs text-gray-500 ml-1">{scheme.state}</Text>
              </View>
            )}
          </View>
        </View>
        {scheme.is_featured && (
          <View className="ml-2">
            <Ionicons name="star" size={20} color="#fbbf24" />
          </View>
        )}
      </View>
      {scheme.official_website && (
        <TouchableOpacity
          onPress={() => handleOpenWebsite(scheme.official_website)}
          className="flex-row items-center mt-2"
        >
          <Ionicons name="open-outline" size={16} color={theme.primary} />
          <Text className="text-sm ml-1" style={{ color: theme.primary }}>
            Learn More
          </Text>
        </TouchableOpacity>
      )}
    </Card>
  );

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="flex-1">
        <View className="px-4 pt-4">
          <Text className="text-3xl font-bold mb-6" style={{ color: theme.text }}>
            Opportunities
          </Text>

          {/* Toggle Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mb-4"
          >
            <View className="flex-row">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <TouchableOpacity
                    key={tab.id}
                    onPress={() => setActiveTab(tab.id)}
                    className="py-2 px-4 rounded-lg mr-2"
                    style={{
                      backgroundColor: isActive ? theme.primary : theme.surface,
                    }}
                    activeOpacity={0.7}
                  >
                    <View className="flex-row items-center">
                      <Ionicons
                        name={tab.icon as any}
                        size={18}
                        color={isActive ? '#ffffff' : theme.textSecondary}
                      />
                      <Text
                        className="text-sm font-semibold ml-2"
                        style={{
                          color: isActive ? '#ffffff' : theme.textSecondary,
                        }}
                      >
                        {tab.label}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>

        {/* Content Area */}
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="px-4 pb-8">
            {loading ? (
              <View className="items-center py-8">
                <ActivityIndicator size="large" color={theme.primary} />
                <Text className="mt-4 text-gray-600">Loading opportunities...</Text>
              </View>
            ) : error ? (
              <Card>
                <View className="items-center py-8">
                  <Ionicons name="alert-circle" size={48} color={theme.error} />
                  <Text className="mt-4 text-lg font-semibold text-center" style={{ color: theme.error }}>
                    {error}
                  </Text>
                </View>
              </Card>
            ) : schemes.length === 0 ? (
              <Card>
                <View className="items-center py-8">
                  <Ionicons name="search-outline" size={48} color={theme.textSecondary} />
                  <Text className="mt-4 text-lg font-semibold text-center" style={{ color: theme.text }}>
                    No Opportunities Found
                  </Text>
                  <Text className="mt-2 text-sm text-center text-gray-600">
                    Check back later for new {activeTab}
                  </Text>
                </View>
              </Card>
            ) : (
              schemes.map(renderSchemeCard)
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};
