import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import {
  opportunitiesService,
  SchoolOpportunitiesResponse,
  TopCollege,
  Certificate,
  Challenge,
} from 'services/opportunitiesService';
import { Ionicons } from '@expo/vector-icons';
import { commonStyles } from 'config/theme';

type TabType = 'colleges' | 'certifications' | 'competitions';

export const SchoolRecommendationsScreen = () => {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabType>('colleges');
  const [data, setData] = useState<SchoolOpportunitiesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    loadOpportunities();
  }, []);

  const loadOpportunities = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await opportunitiesService.getSchoolOpportunities();
      setData(response);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load recommendations');
      console.error('Error loading opportunities:', err);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'colleges' as TabType, label: 'Top Colleges', icon: 'school' },
    { id: 'certifications' as TabType, label: 'Certifications', icon: 'ribbon' },
    { id: 'competitions' as TabType, label: 'Competitions', icon: 'trophy' },
  ];

  const getCardGradient = (index: number): string[] => {
    const gradients = [
      ['#2563eb', '#60a5fa', '#93c5fd'], // Bright blue
      ['#A073E5', '#C5AEEA'], // Purple to Lavender
      ['#FDBE54', '#FFD89B'], // Orange
      ['#A4C6FF', '#C5D9FF'], // Light blue
      ['#FF91F4', '#FFB3F7'], // Bright pink
    ];
    return gradients[index % gradients.length];
  };

  const handleOpenWebsite = async (url: string) => {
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

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const renderCollegeCard = (college: TopCollege, index: number) => {
    const gradientColors = getCardGradient(index);

    return (
      <TouchableOpacity
        key={college.id}
        onPress={() => {
          setSelectedItem(college);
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
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="p-5"
          >
            <View className="flex-row items-start justify-between mb-3">
              <View className="flex-1 mr-3">
                <View className="flex-row items-center mb-2">
                  <View
                    className="px-3 py-1 rounded-full mr-2"
                    style={{ backgroundColor: 'rgba(255,255,255,0.3)' }}
                  >
                    <Text className="text-white text-xs font-bold">#{college.ranking}</Text>
                  </View>
                  <Ionicons name="school" size={20} color="#ffffff" />
                </View>
                <Text className="text-white text-xl font-bold mb-2" numberOfLines={2}>
                  {college.name}
                </Text>
                <View className="flex-row items-center mb-2">
                  <Ionicons name="location" size={16} color="rgba(255,255,255,0.9)" />
                  <Text className="text-white text-sm ml-2 opacity-90">{college.location}</Text>
                </View>
                <Text className="text-white text-sm opacity-80" numberOfLines={2}>
                  {college.description}
                </Text>
              </View>
            </View>

            {/* Courses */}
            {college.courses && college.courses.length > 0 && (
              <View className="flex-row flex-wrap mb-3">
                {college.courses.slice(0, 3).map((course, idx) => (
                  <View
                    key={idx}
                    className="px-2 py-1 rounded mr-2 mb-2"
                    style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                  >
                    <Text className="text-white text-xs font-semibold">{course}</Text>
                  </View>
                ))}
                {college.courses.length > 3 && (
                  <View
                    className="px-2 py-1 rounded mb-2"
                    style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                  >
                    <Text className="text-white text-xs font-semibold">
                      +{college.courses.length - 3}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Key Info */}
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name="calendar" size={14} color="rgba(255,255,255,0.9)" />
                <Text className="text-white text-xs ml-1 opacity-90">
                  Est. {college.established_year}
                </Text>
              </View>
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  handleOpenWebsite(college.website);
                }}
                className="px-4 py-2 rounded-full"
                style={{ backgroundColor: 'rgba(255,255,255,0.3)' }}
              >
                <Text className="text-white text-sm font-semibold">View</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </TouchableOpacity>
    );
  };

  const renderCertificateCard = (cert: Certificate, index: number) => {
    const gradientColors = getCardGradient(index);

    return (
      <TouchableOpacity
        key={cert.id}
        onPress={() => {
          setSelectedItem(cert);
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
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="p-5"
          >
            <View className="flex-row items-start justify-between mb-3">
              <View className="flex-1 mr-3">
                <View className="w-14 h-14 rounded-2xl items-center justify-center mb-3" style={{ backgroundColor: 'rgba(255,255,255,0.25)' }}>
                  <Ionicons name="ribbon" size={32} color="#ffffff" />
                </View>
                <Text className="text-white text-xl font-bold mb-2" numberOfLines={2}>
                  {cert.name}
                </Text>
                <View className="flex-row items-center mb-2">
                  <Ionicons name="business" size={16} color="rgba(255,255,255,0.9)" />
                  <Text className="text-white text-sm ml-2 opacity-90">{cert.provider}</Text>
                </View>
                <Text className="text-white text-sm opacity-80" numberOfLines={2}>
                  {cert.description}
                </Text>
              </View>
            </View>

            {/* Skills & Info */}
            <View className="mb-3">
              {cert.skills_covered && cert.skills_covered.length > 0 && (
                <View className="flex-row flex-wrap mb-2">
                  {cert.skills_covered.slice(0, 3).map((skill, idx) => (
                    <View
                      key={idx}
                      className="px-2 py-1 rounded mr-2 mb-2"
                      style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                    >
                      <Text className="text-white text-xs font-semibold">{skill}</Text>
                    </View>
                  ))}
                </View>
              )}
              <View className="flex-row items-center flex-wrap">
                <View className="flex-row items-center mr-4 mb-1">
                  <Ionicons name="time" size={14} color="rgba(255,255,255,0.9)" />
                  <Text className="text-white text-xs ml-1 opacity-90">{cert.duration}</Text>
                </View>
                <View className="flex-row items-center mr-4 mb-1">
                  <Ionicons name="layers" size={14} color="rgba(255,255,255,0.9)" />
                  <Text className="text-white text-xs ml-1 opacity-90">{cert.level}</Text>
                </View>
                <View className="flex-row items-center mb-1">
                  <Ionicons name="cash" size={14} color="rgba(255,255,255,0.9)" />
                  <Text className="text-white text-xs ml-1 opacity-90">{cert.cost}</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                handleOpenWebsite(cert.website);
              }}
              className="px-4 py-2 rounded-full self-start"
              style={{ backgroundColor: 'rgba(255,255,255,0.3)' }}
            >
              <Text className="text-white text-sm font-semibold">Learn More</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </TouchableOpacity>
    );
  };

  const renderChallengeCard = (challenge: Challenge, index: number) => {
    const gradientColors = getCardGradient(index);

    return (
      <TouchableOpacity
        key={challenge.id}
        onPress={() => {
          setSelectedItem(challenge);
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
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="p-5"
          >
            <View className="flex-row items-start justify-between mb-3">
              <View className="flex-1 mr-3">
                <View className="w-14 h-14 rounded-2xl items-center justify-center mb-3" style={{ backgroundColor: 'rgba(255,255,255,0.25)' }}>
                  <Ionicons name="trophy" size={32} color="#ffffff" />
                </View>
                <Text className="text-white text-xl font-bold mb-2" numberOfLines={2}>
                  {challenge.name}
                </Text>
                <View className="flex-row items-center mb-2">
                  <Ionicons name="people" size={16} color="rgba(255,255,255,0.9)" />
                  <Text className="text-white text-sm ml-2 opacity-90">{challenge.organizer}</Text>
                </View>
                <Text className="text-white text-sm opacity-80" numberOfLines={2}>
                  {challenge.description}
                </Text>
              </View>
            </View>

            {/* Prize & Type */}
            <View className="mb-3">
              <View className="flex-row items-center mb-2">
                <View
                  className="px-3 py-1 rounded-full mr-2"
                  style={{ backgroundColor: 'rgba(255,255,255,0.3)' }}
                >
                  <Text className="text-white text-xs font-bold">{challenge.type}</Text>
                </View>
                {challenge.prize && (
                  <View
                    className="px-3 py-1 rounded-full"
                    style={{ backgroundColor: 'rgba(255,255,255,0.3)' }}
                  >
                    <Ionicons name="gift" size={12} color="#ffffff" />
                    <Text className="text-white text-xs font-bold ml-1">{challenge.prize}</Text>
                  </View>
                )}
              </View>
              <View className="flex-row items-center flex-wrap">
                <View className="flex-row items-center mr-4 mb-1">
                  <Ionicons name="location" size={14} color="rgba(255,255,255,0.9)" />
                  <Text className="text-white text-xs ml-1 opacity-90">{challenge.location}</Text>
                </View>
                <View className="flex-row items-center mb-1">
                  <Ionicons name="calendar" size={14} color="rgba(255,255,255,0.9)" />
                  <Text className="text-white text-xs ml-1 opacity-90">
                    {formatDate(challenge.start_date)}
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                handleOpenWebsite(challenge.website);
              }}
              className="px-4 py-2 rounded-full self-start"
              style={{ backgroundColor: 'rgba(255,255,255,0.3)' }}
            >
              <Text className="text-white text-sm font-semibold">Register</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </TouchableOpacity>
    );
  };

  const renderDetailModal = () => {
    if (!selectedItem) return null;

    const isCollege = 'ranking' in selectedItem;
    const isCertificate = 'provider' in selectedItem && 'duration' in selectedItem && !('ranking' in selectedItem);
    const isChallenge = 'organizer' in selectedItem && 'prize' in selectedItem;

    const gradientColors = getCardGradient(0);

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
                    <Text className="text-white text-2xl font-bold mb-2">
                      {isCollege
                        ? selectedItem.name
                        : isCertificate
                          ? selectedItem.name
                          : selectedItem.name}
                    </Text>
                    {isCollege && (
                      <View className="flex-row items-center">
                        <View
                          className="px-3 py-1 rounded-full mr-2"
                          style={{ backgroundColor: 'rgba(255,255,255,0.3)' }}
                        >
                          <Text className="text-white text-xs font-bold">
                            Rank #{selectedItem.ranking}
                          </Text>
                        </View>
                        <Text className="text-white text-sm opacity-90">
                          {selectedItem.location}
                        </Text>
                      </View>
                    )}
                    {isCertificate && (
                      <Text className="text-white text-sm opacity-90">{selectedItem.provider}</Text>
                    )}
                    {isChallenge && (
                      <Text className="text-white text-sm opacity-90">{selectedItem.organizer}</Text>
                    )}
                  </View>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={28} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              </LinearGradient>

              <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                <View className="p-5">
                  {/* Description */}
                  <View className="mb-4">
                    <Text className="text-lg font-bold mb-2" style={{ color: theme.text }}>
                      Description
                    </Text>
                    <Text className="text-gray-700">{selectedItem.description}</Text>
                  </View>

                  {/* College Details */}
                  {isCollege && (
                    <>
                      {selectedItem.courses && selectedItem.courses.length > 0 && (
                        <View className="mb-4">
                          <Text className="text-lg font-bold mb-2" style={{ color: theme.text }}>
                            Courses Offered
                          </Text>
                          <View className="flex-row flex-wrap">
                            {selectedItem.courses.map((course: string, idx: number) => (
                              <View
                                key={idx}
                                className="px-3 py-2 rounded-lg mr-2 mb-2"
                                style={{ backgroundColor: `${theme.primary}20` }}
                              >
                                <Text className="text-sm font-semibold" style={{ color: theme.primary }}>
                                  {course}
                                </Text>
                              </View>
                            ))}
                          </View>
                        </View>
                      )}
                      <View className="mb-4">
                        <Text className="text-lg font-bold mb-2" style={{ color: theme.text }}>
                          Admission Details
                        </Text>
                        <View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">Admission Process:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.admission_process}
                            </Text>
                          </View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">Eligibility:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.eligibility}
                            </Text>
                          </View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">Fees:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.fees}
                            </Text>
                          </View>
                          <View className="flex-row items-start">
                            <Text className="text-sm text-gray-600 w-32">Established:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.established_year}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </>
                  )}

                  {/* Certificate Details */}
                  {isCertificate && (
                    <>
                      {selectedItem.skills_covered && selectedItem.skills_covered.length > 0 && (
                        <View className="mb-4">
                          <Text className="text-lg font-bold mb-2" style={{ color: theme.text }}>
                            Skills Covered
                          </Text>
                          <View className="flex-row flex-wrap">
                            {selectedItem.skills_covered.map((skill: string, idx: number) => (
                              <View
                                key={idx}
                                className="px-3 py-2 rounded-lg mr-2 mb-2"
                                style={{ backgroundColor: `${theme.primary}20` }}
                              >
                                <Text className="text-sm font-semibold" style={{ color: theme.primary }}>
                                  {skill}
                                </Text>
                              </View>
                            ))}
                          </View>
                        </View>
                      )}
                      <View className="mb-4">
                        <Text className="text-lg font-bold mb-2" style={{ color: theme.text }}>
                          Details
                        </Text>
                        <View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">Duration:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.duration}
                            </Text>
                          </View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">Level:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.level}
                            </Text>
                          </View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">Cost:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.cost}
                            </Text>
                          </View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">Exam Format:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.exam_format}
                            </Text>
                          </View>
                          <View className="flex-row items-start">
                            <Text className="text-sm text-gray-600 w-32">Validity:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.validity}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </>
                  )}

                  {/* Challenge Details */}
                  {isChallenge && (
                    <>
                      <View className="mb-4">
                        <Text className="text-lg font-bold mb-2" style={{ color: theme.text }}>
                          Competition Details
                        </Text>
                        <View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">Type:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.type}
                            </Text>
                          </View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">Prize:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.prize}
                            </Text>
                          </View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">Location:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.location}
                            </Text>
                          </View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">Start Date:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {formatDate(selectedItem.start_date)}
                            </Text>
                          </View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">End Date:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {formatDate(selectedItem.end_date)}
                            </Text>
                          </View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">Registration:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {formatDate(selectedItem.registration_deadline)}
                            </Text>
                          </View>
                          <View className="flex-row items-start mb-2">
                            <Text className="text-sm text-gray-600 w-32">Eligibility:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.eligibility}
                            </Text>
                          </View>
                          <View className="flex-row items-start">
                            <Text className="text-sm text-gray-600 w-32">Team Size:</Text>
                            <Text className="text-sm font-semibold text-gray-800 flex-1">
                              {selectedItem.team_size}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </>
                  )}
                </View>
              </ScrollView>

              {/* Bottom Action Button */}
              <View
                className="px-5 pt-3 pb-6 border-t"
                style={{ borderColor: theme.border, backgroundColor: theme.background }}
              >
                <TouchableOpacity
                  onPress={() => {
                    const url = isCollege
                      ? selectedItem.website
                      : isCertificate
                        ? selectedItem.website
                        : selectedItem.website;
                    handleOpenWebsite(url);
                  }}
                  className="py-4 rounded-xl items-center"
                  style={{ backgroundColor: theme.primary }}
                >
                  <Text className="text-white text-base font-bold">
                    {isChallenge ? 'Register Now' : 'Visit Website'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <View className="items-center py-8">
          <ActivityIndicator size="large" color={theme.primary} />
          <Text className="mt-4 text-gray-600">Loading recommendations...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View className="items-center py-8">
          <Ionicons name="alert-circle" size={48} color={theme.error || '#ef4444'} />
          <Text className="mt-4 text-lg font-semibold text-center" style={{ color: theme.error || '#ef4444' }}>
            {error}
          </Text>
          <TouchableOpacity
            onPress={loadOpportunities}
            className="mt-4 px-6 py-3 rounded-lg"
            style={{ backgroundColor: theme.primary }}
          >
            <Text className="text-white font-semibold">Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (!data) {
      return (
        <View className="items-center py-8">
          <Ionicons name="search-outline" size={48} color={theme.textSecondary} />
          <Text className="mt-4 text-lg font-semibold text-center" style={{ color: theme.text }}>
            No Data Available
          </Text>
        </View>
      );
    }

    if (activeTab === 'colleges') {
      if (!data.top_colleges || data.top_colleges.length === 0) {
        return (
          <View className="items-center py-8">
            <Ionicons name="school-outline" size={48} color={theme.textSecondary} />
            <Text className="mt-4 text-sm text-center text-gray-600">No colleges available</Text>
          </View>
        );
      }
      return data.top_colleges.map((college, index) => renderCollegeCard(college, index));
    }

    if (activeTab === 'certifications') {
      if (!data.certificates || data.certificates.length === 0) {
        return (
          <View className="items-center py-8">
            <Ionicons name="ribbon-outline" size={48} color={theme.textSecondary} />
            <Text className="mt-4 text-sm text-center text-gray-600">No certifications available</Text>
          </View>
        );
      }
      return data.certificates.map((cert, index) => renderCertificateCard(cert, index));
    }

    if (activeTab === 'competitions') {
      if (!data.challenges || data.challenges.length === 0) {
        return (
          <View className="items-center py-8">
            <Ionicons name="trophy-outline" size={48} color={theme.textSecondary} />
            <Text className="mt-4 text-sm text-center text-gray-600">No competitions available</Text>
          </View>
        );
      }
      return data.challenges.map((challenge, index) => renderChallengeCard(challenge, index));
    }

    return null;
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="flex-1">
        <View className="px-4 pt-4">
          <Text className="text-3xl font-bold mb-6" style={{ color: theme.text }}>
            Recommendations
          </Text>

          {/* Toggle Tabs */}
          <View
            className="flex-row mb-4 rounded-xl p-1"
            style={{ backgroundColor: theme.surface || '#f8fafc' }}
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id)}
                  className="flex-1 py-3 px-2 rounded-lg items-center"
                  style={{
                    backgroundColor: isActive ? theme.primary : 'transparent',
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
        </View>

        {/* Content Area */}
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="px-4 pb-8">{renderContent()}</View>
        </ScrollView>
      </View>

      {/* Detail Modal */}
      {renderDetailModal()}
    </SafeAreaView>
  );
};
