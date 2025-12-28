import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'context/ThemeContext';
import { Card } from 'components/Card';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  LineChart,
  BarChart,
  PieChart,
  ProgressChart,
} from 'react-native-chart-kit';
import {
  attendanceService,
  AttendanceAnalytics,
} from 'services/attendanceService';
import { commonStyles } from 'config/theme';

const screenWidth = Dimensions.get('window').width;

type TabType = 'overview' | 'subjects' | 'monthly' | 'weekly' | 'trends';

export const SchoolAttendanceScreen = () => {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [analytics, setAnalytics] = useState<AttendanceAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await attendanceService.getMyAnalytics();
      setAnalytics(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load attendance analytics');
      console.error('Error loading attendance:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const tabs = [
    { id: 'overview' as TabType, label: 'Overview', icon: 'stats-chart' },
    { id: 'subjects' as TabType, label: 'Subjects', icon: 'book' },
    { id: 'monthly' as TabType, label: 'Monthly', icon: 'calendar' },
    { id: 'weekly' as TabType, label: 'Weekly', icon: 'time' },
    { id: 'trends' as TabType, label: 'Trends', icon: 'trending-up' },
  ];

  const chartConfig = {
    backgroundColor: theme.background,
    backgroundGradientFrom: theme.background,
    backgroundGradientTo: theme.surface || '#f8fafc',
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`, // Blue
    labelColor: (opacity = 1) => `rgba(30, 41, 59, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: theme.primary,
    },
  };

  const renderOverview = () => {
    if (!analytics) return null;

    const { overall_statistics, summary } = analytics;
    const percentage = overall_statistics.attendance_percentage;

    return (
      <View>
        {/* Main Stats Card */}
        <LinearGradient
          colors={[theme.primary, theme.primaryLight || '#60a5fa']}
          className="rounded-2xl p-6 mb-4"
          style={commonStyles.shadowLarge}
        >
          <View className="flex-row items-center justify-between mb-4">
            <View>
              <Text className="text-white text-sm opacity-90 mb-1">Overall Attendance</Text>
              <Text className="text-white text-4xl font-bold">{percentage.toFixed(1)}%</Text>
            </View>
            <View className="w-20 h-20 rounded-full items-center justify-center bg-white/20">
              <Ionicons name="checkmark-circle" size={40} color="#ffffff" />
            </View>
          </View>

          <View className="flex-row justify-between">
            <View className="items-center">
              <Text className="text-white text-2xl font-bold">{overall_statistics.present_days}</Text>
              <Text className="text-white text-xs opacity-80">Present</Text>
            </View>
            <View className="items-center">
              <Text className="text-white text-2xl font-bold">{overall_statistics.absent_days}</Text>
              <Text className="text-white text-xs opacity-80">Absent</Text>
            </View>
            <View className="items-center">
              <Text className="text-white text-2xl font-bold">{overall_statistics.total_days}</Text>
              <Text className="text-white text-xs opacity-80">Total Days</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Progress Chart */}
        <Card className="mb-4">
          <Text className="text-lg font-bold mb-4" style={{ color: theme.text }}>
            Attendance Progress
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 8,
            }}
          >
            {/* Chart on the left */}
            <View style={{ width: 140, height: 140, alignItems: 'center', justifyContent: 'center' }}>
              <ProgressChart
                data={{
                  labels: ['Attendance'],
                  data: [percentage / 100],
                }}
                width={140}
                height={140}
                strokeWidth={12}
                radius={50}
                chartConfig={chartConfig}
                hideLegend={true}
                style={{
                  borderRadius: 16,
                }}
              />
            </View>

            {/* Text info on the right */}
            <View style={{ flex: 1, marginLeft: 20, alignItems: 'flex-start' }}>
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    fontSize: 42,
                    fontWeight: '700',
                    color: theme.primary,
                    marginBottom: 4,
                  }}
                >
                  {percentage.toFixed(1)}%
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: 8,
                  }}
                >
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: theme.success,
                      marginRight: 8,
                    }}
                  />
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '600',
                      color: theme.text,
                    }}
                  >
                    {overall_statistics.present_days} Present
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: 6,
                  }}
                >
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: theme.error,
                      marginRight: 8,
                    }}
                  />
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '600',
                      color: theme.text,
                    }}
                  >
                    {overall_statistics.absent_days} Absent
                  </Text>
                </View>
              </View>
              <View
                style={{
                  backgroundColor: theme.surface,
                  borderRadius: 12,
                  padding: 12,
                  width: '100%',
                  borderWidth: 1,
                  borderColor: theme.border,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    color: theme.textSecondary,
                    marginBottom: 4,
                  }}
                >
                  Total Days
                </Text>
                <Text
                  style={{
                    fontSize: 20,
                    fontWeight: '700',
                    color: theme.text,
                  }}
                >
                  {overall_statistics.total_days}
                </Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Stats Grid */}
        <View className="flex-row flex-wrap justify-between mb-4">
          <Card className="mb-3" style={{ width: '48%' }}>
            <View className="flex-row items-center mb-2">
              <View
                className="w-10 h-10 rounded-full items-center justify-center mr-2"
                style={{ backgroundColor: `${theme.success}20` }}
              >
                <Ionicons name="flame" size={20} color={theme.success} />
              </View>
              <View>
                <Text className="text-xs text-gray-600">Current Streak</Text>
                <Text className="text-lg font-bold" style={{ color: theme.text }}>
                  {analytics.current_streak_days} days
                </Text>
              </View>
            </View>
          </Card>

          <Card className="mb-3" style={{ width: '48%' }}>
            <View className="flex-row items-center mb-2">
              <View
                className="w-10 h-10 rounded-full items-center justify-center mr-2"
                style={{ backgroundColor: `${theme.primary}20` }}
              >
                <Ionicons name="trophy" size={20} color={theme.primary} />
              </View>
              <View>
                <Text className="text-xs text-gray-600">Best Streak</Text>
                <Text className="text-lg font-bold" style={{ color: theme.text }}>
                  {analytics.longest_present_streak} days
                </Text>
              </View>
            </View>
          </Card>

          <Card className="mb-3" style={{ width: '48%' }}>
            <View className="flex-row items-center mb-2">
              <View
                className="w-10 h-10 rounded-full items-center justify-center mr-2"
                style={{ backgroundColor: `${theme.warning}20` }}
              >
                <Ionicons name="calendar" size={20} color={theme.warning} />
              </View>
              <View>
                <Text className="text-xs text-gray-600">Best Month</Text>
                <Text className="text-lg font-bold" style={{ color: theme.text }}>
                  {overall_statistics.best_month || 'N/A'}
                </Text>
              </View>
            </View>
          </Card>

          <Card className="mb-3" style={{ width: '48%' }}>
            <View className="flex-row items-center mb-2">
              <View
                className="w-10 h-10 rounded-full items-center justify-center mr-2"
                style={{ backgroundColor: `${theme.error}20` }}
              >
                <Ionicons name="alert-circle" size={20} color={theme.error} />
              </View>
              <View>
                <Text className="text-xs text-gray-600">Risk Score</Text>
                <Text className="text-lg font-bold" style={{ color: theme.text }}>
                  {analytics.risk_score.toFixed(1)}%
                </Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Day of Week Breakdown */}
        <Card>
          <Text className="text-lg font-bold mb-4" style={{ color: theme.text }}>
            Day-wise Performance
          </Text>
          <BarChart
            data={{
              labels: analytics.day_of_week_breakdown.map((d) => d.day_name.substring(0, 3)),
              datasets: [
                {
                  data: analytics.day_of_week_breakdown.map((d) => d.attendance_percentage),
                },
              ],
            }}
            width={screenWidth - 64}
            height={220}
            yAxisLabel=""
            yAxisSuffix="%"
            chartConfig={chartConfig}
            verticalLabelRotation={0}
            showValuesOnTopOfBars
            style={{
              marginVertical: 8,
              borderRadius: 16,
            }}
          />
        </Card>
      </View>
    );
  };

  const renderSubjects = () => {
    if (!analytics) return null;

    return (
      <View>
        {analytics.subject_wise_analytics.map((subject, index) => (
          <Card key={index} className="mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-1">
                <Text className="text-lg font-bold mb-1" style={{ color: theme.text }}>
                  {subject.subject?.name || 'Overall'}
                </Text>
                {subject.subject?.code && (
                  <Text className="text-sm text-gray-600">{subject.subject.code}</Text>
                )}
              </View>
              <View className="items-end">
                <Text className="text-2xl font-bold" style={{ color: theme.primary }}>
                  {subject.attendance_percentage.toFixed(1)}%
                </Text>
                <View className="flex-row items-center mt-1">
                  <Ionicons
                    name={
                      subject.trend === 'improving'
                        ? 'trending-up'
                        : subject.trend === 'declining'
                        ? 'trending-down'
                        : 'remove'
                    }
                    size={16}
                    color={
                      subject.trend === 'improving'
                        ? theme.success
                        : subject.trend === 'declining'
                        ? theme.error
                        : theme.textSecondary
                    }
                  />
                  <Text
                    className="text-xs ml-1 capitalize"
                    style={{
                      color:
                        subject.trend === 'improving'
                          ? theme.success
                          : subject.trend === 'declining'
                          ? theme.error
                          : theme.textSecondary,
                    }}
                  >
                    {subject.trend}
                  </Text>
                </View>
              </View>
            </View>

            <View className="flex-row justify-between mb-2">
              <View className="flex-1">
                <Text className="text-xs text-gray-600 mb-1">Present</Text>
                <Text className="text-base font-semibold" style={{ color: theme.text }}>
                  {subject.present_days} / {subject.total_days}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-xs text-gray-600 mb-1">Absent</Text>
                <Text className="text-base font-semibold" style={{ color: theme.text }}>
                  {subject.absent_days}
                </Text>
              </View>
            </View>

            <View className="h-2 bg-gray-200 rounded-full overflow-hidden mt-2">
              <View
                className="h-full rounded-full"
                style={{
                  width: `${subject.attendance_percentage}%`,
                  backgroundColor: theme.primary,
                }}
              />
            </View>
          </Card>
        ))}
      </View>
    );
  };

  const renderMonthly = () => {
    if (!analytics) return null;

    return (
      <View>
        <Card className="mb-4">
          <Text className="text-lg font-bold mb-4" style={{ color: theme.text }}>
            Monthly Attendance
          </Text>
          <BarChart
            data={{
              labels: analytics.monthly_breakdown.map((m) => {
                const date = new Date(m.month + '-01');
                return date.toLocaleDateString('en-US', { month: 'short' });
              }),
              datasets: [
                {
                  data: analytics.monthly_breakdown.map((m) => m.attendance_percentage),
                },
              ],
            }}
            width={screenWidth - 64}
            height={220}
            yAxisLabel=""
            yAxisSuffix="%"
            chartConfig={chartConfig}
            verticalLabelRotation={30}
            showValuesOnTopOfBars
            style={{
              marginVertical: 8,
              borderRadius: 16,
            }}
          />
        </Card>

        {analytics.monthly_breakdown.map((month, index) => (
          <Card key={index} className="mb-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-base font-semibold mb-1" style={{ color: theme.text }}>
                  {new Date(month.month + '-01').toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                  })}
                </Text>
                <Text className="text-sm text-gray-600">
                  {month.present_days} present / {month.total_days} total
                </Text>
              </View>
              <View className="items-end">
                <Text className="text-xl font-bold" style={{ color: theme.primary }}>
                  {month.attendance_percentage.toFixed(1)}%
                </Text>
              </View>
            </View>
          </Card>
        ))}
      </View>
    );
  };

  const renderWeekly = () => {
    if (!analytics) return null;

    return (
      <View>
        <Card className="mb-4">
          <Text className="text-lg font-bold mb-4" style={{ color: theme.text }}>
            Weekly Breakdown
          </Text>
          <BarChart
            data={{
              labels: analytics.weekly_breakdown.map((w) => `W${w.week_number}`),
              datasets: [
                {
                  data: analytics.weekly_breakdown.map((w) => w.attendance_percentage),
                },
              ],
            }}
            width={screenWidth - 64}
            height={220}
            yAxisLabel=""
            yAxisSuffix="%"
            chartConfig={chartConfig}
            verticalLabelRotation={0}
            showValuesOnTopOfBars
            style={{
              marginVertical: 8,
              borderRadius: 16,
            }}
          />
        </Card>

        {analytics.weekly_breakdown.map((week, index) => {
          const percentage = week.attendance_percentage;
          // Determine gradient colors based on attendance percentage
          const getGradientColors = () => {
            if (percentage >= 90) return ['#10b981', '#34d399']; // Green
            if (percentage >= 75) return ['#3b82f6', '#60a5fa']; // Blue
            if (percentage >= 60) return ['#f59e0b', '#fbbf24']; // Yellow/Orange
            return ['#ef4444', '#f87171']; // Red
          };

          const gradientColors = getGradientColors() as [string, string];

          return (
            <LinearGradient
              key={index}
              colors={gradientColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                borderRadius: 16,
                padding: 16,
                marginBottom: 12,
                ...commonStyles.shadow,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        backgroundColor: 'rgba(255, 255, 255, 0.25)',
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginRight: 12,
                      }}
                    >
                      <Ionicons name="calendar" size={20} color="#ffffff" />
                    </View>
                    <View>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: '700',
                          color: '#ffffff',
                        }}
                      >
                        Week {week.week_number}
                      </Text>
                      <Text
                        style={{
                          fontSize: 11,
                          color: 'rgba(255, 255, 255, 0.85)',
                          marginTop: 2,
                        }}
                      >
                        {new Date(week.week_start).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        -{' '}
                        {new Date(week.week_end).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </Text>
                    </View>
                  </View>
                </View>
                <View
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.25)',
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 24,
                      fontWeight: '700',
                      color: '#ffffff',
                    }}
                  >
                    {percentage.toFixed(1)}%
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-around',
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  borderRadius: 12,
                  padding: 12,
                }}
              >
                <View style={{ alignItems: 'center' }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginBottom: 4,
                    }}
                  >
                    <Ionicons name="checkmark-circle" size={16} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text
                      style={{
                        fontSize: 11,
                        color: 'rgba(255, 255, 255, 0.9)',
                        fontWeight: '500',
                      }}
                    >
                      Present
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: '700',
                      color: '#ffffff',
                    }}
                  >
                    {week.present_days}
                  </Text>
                </View>
                <View style={{ width: 1, backgroundColor: 'rgba(255, 255, 255, 0.3)', marginHorizontal: 8 }} />
                <View style={{ alignItems: 'center' }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginBottom: 4,
                    }}
                  >
                    <Ionicons name="close-circle" size={16} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text
                      style={{
                        fontSize: 11,
                        color: 'rgba(255, 255, 255, 0.9)',
                        fontWeight: '500',
                      }}
                    >
                      Absent
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: '700',
                      color: '#ffffff',
                    }}
                  >
                    {week.absent_days}
                  </Text>
                </View>
                <View style={{ width: 1, backgroundColor: 'rgba(255, 255, 255, 0.3)', marginHorizontal: 8 }} />
                <View style={{ alignItems: 'center' }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginBottom: 4,
                    }}
                  >
                    <Ionicons name="calendar-outline" size={16} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text
                      style={{
                        fontSize: 11,
                        color: 'rgba(255, 255, 255, 0.9)',
                        fontWeight: '500',
                      }}
                    >
                      Total
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: '700',
                      color: '#ffffff',
                    }}
                  >
                    {week.total_days}
                  </Text>
                </View>
              </View>
            </LinearGradient>
          );
        })}
      </View>
    );
  };

  const renderTrends = () => {
    if (!analytics) return null;

    // Get last 14 days and format labels to prevent overlapping
    const trendData = analytics.attendance_trend.slice(-14);
    const labels = trendData.map((t, index) => {
      const date = new Date(t.date);
      // Show only day number for most labels, full date for first, middle, and last
      if (index === 0 || index === Math.floor(trendData.length / 2) || index === trendData.length - 1) {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }
      return date.getDate().toString();
    });

    return (
      <View>
        <Card className="mb-4">
          <Text className="text-lg font-bold mb-4" style={{ color: theme.text }}>
            Attendance Trend
          </Text>
          <LineChart
            data={{
              labels: labels,
              datasets: [
                {
                  data: trendData.map((t) => t.attendance_percentage),
                  color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
                  strokeWidth: 3,
                },
              ],
            }}
            width={screenWidth - 64}
            height={240}
            yAxisLabel=""
            yAxisSuffix="%"
            chartConfig={{
              ...chartConfig,
              labelColor: (opacity = 1) => `rgba(30, 41, 59, ${opacity})`,
              propsForLabels: {
                fontSize: 10,
              },
            }}
            bezier
            verticalLabelRotation={-45}
            fromZero={false}
            style={{
              marginVertical: 8,
              borderRadius: 16,
            }}
          />
        </Card>

        <Card>
          <Text className="text-lg font-bold mb-4" style={{ color: theme.text }}>
            Attendance Distribution
          </Text>
          <PieChart
            data={[
              {
                name: 'Present',
                population: analytics.overall_statistics.present_days,
                color: theme.success,
                legendFontColor: theme.text,
                legendFontSize: 12,
              },
              {
                name: 'Absent',
                population: analytics.overall_statistics.absent_days,
                color: theme.error,
                legendFontColor: theme.text,
                legendFontSize: 12,
              },
              {
                name: 'Late',
                population: analytics.overall_statistics.late_days,
                color: theme.warning,
                legendFontColor: theme.text,
                legendFontSize: 12,
              },
            ]}
            width={screenWidth - 64}
            height={220}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={{
              marginVertical: 8,
              borderRadius: 16,
            }}
          />
        </Card>
      </View>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'subjects':
        return renderSubjects();
      case 'monthly':
        return renderMonthly();
      case 'weekly':
        return renderWeekly();
      case 'trends':
        return renderTrends();
      default:
        return renderOverview();
    }
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="flex-1">
        <View className="px-4 pt-4">
          <Text className="text-3xl font-bold mb-2" style={{ color: theme.text }}>
            Attendance
          </Text>
          <Text className="text-sm text-gray-600 mb-4">Track your attendance analytics</Text>

          {/* Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mb-4"
            contentContainerStyle={{ paddingRight: 16 }}
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id)}
                  className="px-4 py-2 rounded-xl mr-2"
                  style={{
                    backgroundColor: isActive ? theme.primary : theme.surface,
                  }}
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
          </ScrollView>
        </View>

        {/* Content */}
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="px-4 pb-8">
            {loading ? (
              <View className="items-center py-12">
                <ActivityIndicator size="large" color={theme.primary} />
                <Text className="mt-4 text-gray-600">Loading attendance analytics...</Text>
              </View>
            ) : error ? (
              <Card>
                <View className="items-center py-8">
                  <Ionicons name="alert-circle" size={48} color={theme.error} />
                  <Text className="mt-4 text-lg font-semibold text-center" style={{ color: theme.error }}>
                    {error}
                  </Text>
                  <TouchableOpacity
                    onPress={loadAnalytics}
                    className="mt-4 px-6 py-3 rounded-lg"
                    style={{ backgroundColor: theme.primary }}
                  >
                    <Text className="text-white font-semibold">Retry</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ) : (
              renderContent()
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

