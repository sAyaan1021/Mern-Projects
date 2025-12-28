import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'context/ThemeContext';
import { schemesService, Scheme } from 'services/schemesService';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Card } from 'components/Card';
import { Button } from 'components/Button';
import { commonStyles } from 'config/theme';

export const SchemesScreen = () => {
  const { theme } = useTheme();
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [filteredSchemes, setFilteredSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    loadSchemes();
  }, []);

  useEffect(() => {
    filterSchemes();
  }, [searchQuery, schemes]);

  const loadSchemes = async () => {
    try {
      setLoading(true);
      const data = await schemesService.getSchemes({ skip: 0, limit: 100 });
      setSchemes(data);
      setFilteredSchemes(data);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load schemes. Please try again.');
      console.error('Error loading schemes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterSchemes = () => {
    if (!searchQuery.trim()) {
      setFilteredSchemes(schemes);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = schemes.filter(
      (scheme) =>
        scheme.title.toLowerCase().includes(query) ||
        scheme.description?.toLowerCase().includes(query) ||
        scheme.short_description?.toLowerCase().includes(query) ||
        scheme.category?.toLowerCase().includes(query) ||
        scheme.scheme_code?.toLowerCase().includes(query)
    );
    setFilteredSchemes(filtered);
  };

  const handleViewWebsite = async (url: string) => {
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open this website');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open website');
    }
  };

  const getCategoryColor = (category?: string): string[] => {
    switch (category?.toLowerCase()) {
      case 'scholarship':
        return ['#3b82f6', '#60a5fa', '#93c5fd'];
      case 'job':
        return ['#10b981', '#34d399', '#6ee7b7'];
      case 'certificate':
        return ['#f59e0b', '#fbbf24', '#fcd34d'];
      case 'course':
        return ['#8b5cf6', '#a78bfa', '#c4b5fd'];
      case 'internship':
        return ['#ec4899', '#f472b6', '#f9a8d4'];
      default:
        return theme.gradient;
    }
  };

  const getLevelBadgeColor = (level?: string): string => {
    if (level === 'national') {
      return '#3b82f6';
    }
    return '#10b981';
  };

  const formatDate = (dateString?: string): string => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const renderSchemeCard = (scheme: Scheme, index: number) => {
    const gradientColors = getCategoryColor(scheme.category);
    const isFeatured = scheme.is_featured;

    return (
      <TouchableOpacity
        key={scheme.id}
        onPress={() => {
          setSelectedScheme(scheme);
          setModalVisible(true);
        }}
        activeOpacity={0.9}
        className="mb-4"
      >
        <View
          className="rounded-2xl overflow-hidden"
          style={{
            ...commonStyles.shadowLarge,
            backgroundColor: theme.surface,
          }}
        >
          {/* Gradient Header */}
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="p-5"
          >
            <View className="flex-row items-start justify-between mb-3">
              <View className="flex-1 mr-3">
                {isFeatured && (
                  <View className="flex-row items-center mb-2">
                    <Ionicons name="star" size={16} color="#FFD700" />
                    <Text className="text-white text-xs font-bold ml-1">FEATURED</Text>
                  </View>
                )}
                <Text className="text-white text-xl font-bold mb-1" numberOfLines={2}>
                  {scheme.title}
                </Text>
                {scheme.short_description && (
                  <Text className="text-white text-sm opacity-90" numberOfLines={2}>
                    {scheme.short_description}
                  </Text>
                )}
              </View>
              {scheme.level && (
                <View
                  className="px-3 py-1 rounded-full"
                  style={{ backgroundColor: 'rgba(255,255,255,0.3)' }}
                >
                  <Text className="text-white text-xs font-semibold uppercase">
                    {scheme.level}
                  </Text>
                </View>
              )}
            </View>

            {/* Category and Code */}
            <View className="flex-row items-center flex-wrap">
              {scheme.category && (
                <View
                  className="px-3 py-1 rounded-full mr-2 mb-2"
                  style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                >
                  <Text className="text-white text-xs font-semibold">{scheme.category}</Text>
                </View>
              )}
              {scheme.scheme_code && (
                <View
                  className="px-3 py-1 rounded-full mb-2"
                  style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                >
                  <Text className="text-white text-xs font-mono">{scheme.scheme_code}</Text>
                </View>
              )}
            </View>
          </LinearGradient>

          {/* Card Content */}
          <View className="p-5">
            <Text className="text-gray-700 text-sm mb-4" numberOfLines={3}>
              {scheme.description}
            </Text>

            {/* Key Info */}
            <View className="mb-4">
              {scheme.benefits && (
                <View className="flex-row items-start mb-3">
                  <Ionicons name="gift" size={18} color={theme.primary} />
                  <View className="flex-1 ml-2">
                    <Text className="text-xs text-gray-500 mb-1">Benefits</Text>
                    <Text className="text-sm font-semibold text-gray-800" numberOfLines={2}>
                      {scheme.benefits}
                    </Text>
                  </View>
                </View>
              )}

              {(scheme.start_date || scheme.end_date) && (
                <View className="flex-row items-center">
                  <Ionicons name="calendar" size={18} color={theme.primary} />
                  <View className="flex-1 ml-2">
                    <Text className="text-xs text-gray-500 mb-1">Application Period</Text>
                    <Text className="text-sm font-semibold text-gray-800">
                      {formatDate(scheme.start_date)} - {formatDate(scheme.end_date)}
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {/* View Now Button */}
            {scheme.official_website && (
              <Button
                title="View Now"
                onPress={(e) => {
                  e.stopPropagation();
                  handleViewWebsite(scheme.official_website!);
                }}
                variant="primary"
                size="md"
                fullWidth
              />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderDetailModal = () => {
    if (!selectedScheme) return null;

    const gradientColors = getCategoryColor(selectedScheme.category);

    return (
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View className="flex-1 justify-end">
            <View
              className="rounded-t-3xl"
              style={{
                maxHeight: '90%',
                backgroundColor: theme.background,
              }}
            >
              {/* Header with Gradient */}
              <LinearGradient
                colors={gradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="p-5 rounded-t-3xl"
              >
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-1 mr-3">
                    {selectedScheme.is_featured && (
                      <View className="flex-row items-center mb-2">
                        <Ionicons name="star" size={16} color="#FFD700" />
                        <Text className="text-white text-xs font-bold ml-1">FEATURED</Text>
                      </View>
                    )}
                    <Text className="text-white text-2xl font-bold mb-2">
                      {selectedScheme.title}
                    </Text>
                    {selectedScheme.short_description && (
                      <Text className="text-white text-sm opacity-90">
                        {selectedScheme.short_description}
                      </Text>
                    )}
                  </View>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={28} color="#ffffff" />
                  </TouchableOpacity>
                </View>

                <View className="flex-row items-center flex-wrap">
                  {selectedScheme.category && (
                    <View
                      className="px-3 py-1 rounded-full mr-2 mb-2"
                      style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                    >
                      <Text className="text-white text-xs font-semibold">
                        {selectedScheme.category}
                      </Text>
                    </View>
                  )}
                  {selectedScheme.level && (
                    <View
                      className="px-3 py-1 rounded-full mr-2 mb-2"
                      style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                    >
                      <Text className="text-white text-xs font-semibold uppercase">
                        {selectedScheme.level}
                      </Text>
                    </View>
                  )}
                  {selectedScheme.scheme_code && (
                    <View
                      className="px-3 py-1 rounded-full mb-2"
                      style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                    >
                      <Text className="text-white text-xs font-mono">
                        {selectedScheme.scheme_code}
                      </Text>
                    </View>
                  )}
                </View>
              </LinearGradient>

              <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                <View className="p-5">
                  {/* Description */}
                  <Card className="mb-4">
                    <View className="flex-row items-center mb-3">
                      <Ionicons name="information-circle" size={24} color={theme.primary} />
                      <Text className="text-lg font-bold ml-2" style={{ color: theme.text }}>
                        Description
                      </Text>
                    </View>
                    <Text className="text-gray-700">{selectedScheme.description}</Text>
                  </Card>

                  {/* Eligibility Criteria */}
                  {selectedScheme.eligibility_criteria && (
                    <Card className="mb-4">
                      <View className="flex-row items-center mb-3">
                        <Ionicons name="checkmark-circle" size={24} color={theme.primary} />
                        <Text className="text-lg font-bold ml-2" style={{ color: theme.text }}>
                          Eligibility Criteria
                        </Text>
                      </View>
                      <Text className="text-gray-700">{selectedScheme.eligibility_criteria}</Text>
                    </Card>
                  )}

                  {/* Benefits */}
                  {selectedScheme.benefits && (
                    <Card className="mb-4">
                      <View className="flex-row items-center mb-3">
                        <Ionicons name="gift" size={24} color={theme.primary} />
                        <Text className="text-lg font-bold ml-2" style={{ color: theme.text }}>
                          Benefits
                        </Text>
                      </View>
                      <Text className="text-gray-700">{selectedScheme.benefits}</Text>
                    </Card>
                  )}

                  {/* Application Process */}
                  {selectedScheme.application_process && (
                    <Card className="mb-4">
                      <View className="flex-row items-center mb-3">
                        <Ionicons name="list" size={24} color={theme.primary} />
                        <Text className="text-lg font-bold ml-2" style={{ color: theme.text }}>
                          Application Process
                        </Text>
                      </View>
                      {selectedScheme.application_process.split('\n').map((line, idx) => (
                        <Text key={idx} className="text-gray-700 mb-1">
                          {line}
                        </Text>
                      ))}
                    </Card>
                  )}

                  {/* Required Documents */}
                  {selectedScheme.required_documents && (
                    <Card className="mb-4">
                      <View className="flex-row items-center mb-3">
                        <Ionicons name="document-text" size={24} color={theme.primary} />
                        <Text className="text-lg font-bold ml-2" style={{ color: theme.text }}>
                          Required Documents
                        </Text>
                      </View>
                      <Text className="text-gray-700">{selectedScheme.required_documents}</Text>
                    </Card>
                  )}

                  {/* Contact Information */}
                  {selectedScheme.contact_information && (
                    <Card className="mb-4">
                      <View className="flex-row items-center mb-3">
                        <Ionicons name="call" size={24} color={theme.primary} />
                        <Text className="text-lg font-bold ml-2" style={{ color: theme.text }}>
                          Contact Information
                        </Text>
                      </View>
                      <Text className="text-gray-700">{selectedScheme.contact_information}</Text>
                    </Card>
                  )}

                  {/* Dates */}
                  {(selectedScheme.start_date || selectedScheme.end_date) && (
                    <Card className="mb-4">
                      <View className="flex-row items-center mb-3">
                        <Ionicons name="calendar" size={24} color={theme.primary} />
                        <Text className="text-lg font-bold ml-2" style={{ color: theme.text }}>
                          Important Dates
                        </Text>
                      </View>
                      <View>
                        {selectedScheme.start_date && (
                          <View className="flex-row items-center mb-2">
                            <Text className="text-sm text-gray-600 w-24">Start Date:</Text>
                            <Text className="text-base font-semibold text-gray-800">
                              {formatDate(selectedScheme.start_date)}
                            </Text>
                          </View>
                        )}
                        {selectedScheme.end_date && (
                          <View className="flex-row items-center">
                            <Text className="text-sm text-gray-600 w-24">End Date:</Text>
                            <Text className="text-base font-semibold text-gray-800">
                              {formatDate(selectedScheme.end_date)}
                            </Text>
                          </View>
                        )}
                      </View>
                    </Card>
                  )}

                  {/* Location */}
                  {(selectedScheme.state || selectedScheme.district) && (
                    <Card className="mb-4">
                      <View className="flex-row items-center mb-3">
                        <Ionicons name="location" size={24} color={theme.primary} />
                        <Text className="text-lg font-bold ml-2" style={{ color: theme.text }}>
                          Location
                        </Text>
                      </View>
                      <Text className="text-gray-700">
                        {selectedScheme.state && `State: ${selectedScheme.state}`}
                        {selectedScheme.state && selectedScheme.district && '\n'}
                        {selectedScheme.district && `District: ${selectedScheme.district}`}
                      </Text>
                    </Card>
                  )}
                </View>
              </ScrollView>

              {/* Bottom Action Button */}
              {selectedScheme.official_website && (
                <View
                  className="px-5 pt-3 pb-6 border-t"
                  style={{ borderColor: theme.border, backgroundColor: theme.background }}
                >
                  <Button
                    title="Visit Official Website"
                    onPress={() => handleViewWebsite(selectedScheme.official_website!)}
                    variant="primary"
                    size="lg"
                    fullWidth
                  />
                </View>
              )}
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      {/* Header with Search */}
      <View className="px-4 pt-4 pb-3" style={{ backgroundColor: theme.background }}>
        <Text className="text-3xl font-bold mb-4" style={{ color: theme.text }}>
          Schemes & Opportunities
        </Text>

        {/* Search Bar */}
        <View
          className="flex-row items-center px-4 py-3 rounded-xl"
          style={{
            backgroundColor: theme.surface || '#f8fafc',
            borderWidth: 1,
            borderColor: theme.border,
          }}
        >
          <Ionicons name="search" size={20} color={theme.textSecondary} />
          <TextInput
            className="flex-1 ml-3"
            style={{ color: theme.text }}
            placeholder="Search schemes, categories, or keywords..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Results Count */}
        {!loading && (
          <Text className="text-sm text-gray-600 mt-3">
            {filteredSchemes.length} scheme{filteredSchemes.length !== 1 ? 's' : ''} found
          </Text>
        )}
      </View>

      {/* Content */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={theme.primary} />
          <Text className="mt-4 text-gray-600">Loading schemes...</Text>
        </View>
      ) : filteredSchemes.length === 0 ? (
        <View className="flex-1 justify-center items-center px-4">
          <Ionicons name="search-outline" size={64} color={theme.textSecondary} />
          <Text className="text-lg font-semibold mt-4 text-center" style={{ color: theme.text }}>
            {searchQuery ? 'No schemes found' : 'No schemes available'}
          </Text>
          <Text className="text-sm text-gray-600 mt-2 text-center">
            {searchQuery
              ? 'Try adjusting your search terms'
              : 'Check back later for new opportunities'}
          </Text>
        </View>
      ) : (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="px-4 pt-2 pb-8">
            {filteredSchemes.map((scheme, index) => renderSchemeCard(scheme, index))}
          </View>
        </ScrollView>
      )}

      {/* Detail Modal */}
      {renderDetailModal()}
    </SafeAreaView>
  );
};

