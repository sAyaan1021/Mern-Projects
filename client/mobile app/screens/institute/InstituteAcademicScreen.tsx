import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'context/ThemeContext';
import { useAuth } from 'context/AuthContext';
import { Card } from 'components/Card';
import { marksService, AcademicReport } from 'services/marksService';
import { LineChart, BarChart, PieChart, ProgressChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';

const screenWidth = Dimensions.get('window').width;

export const InstituteAcademicScreen = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [academicReport, setAcademicReport] = useState<AcademicReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAcademicData();
  }, []);

  const loadAcademicData = async () => {
    try {
      setLoading(true);
      setError(null);
      const report = await marksService.getAcademicReport();
      setAcademicReport(report);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load academic data');
      console.error('Error loading academic data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={theme.primary} />
          <Text className="mt-4 text-gray-600">Loading academic data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
        <View className="flex-1 justify-center items-center px-4">
          <Ionicons name="alert-circle" size={48} color={theme.error} />
          <Text className="mt-4 text-lg font-semibold text-center" style={{ color: theme.error }}>
            {error}
          </Text>
          <Text className="mt-2 text-sm text-center text-gray-600">
            Please try again later
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!academicReport) {
    return (
      <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
        <View className="flex-1 justify-center items-center px-4">
          <Ionicons name="document-text-outline" size={48} color={theme.textSecondary} />
          <Text className="mt-4 text-lg font-semibold text-center" style={{ color: theme.text }}>
            No Academic Data
          </Text>
          <Text className="mt-2 text-sm text-center text-gray-600">
            Your academic records will appear here once marks are uploaded
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const { aggregate, subjects } = academicReport;

  // Prepare data for charts
  const subjectNames = subjects.map((s) => s.subject.name);
  const subjectPercentages = subjects.map((s) => s.percentage);
  const subjectMarks = subjects.map((s) => s.total_marks);
  const maxMarks = subjects.map((s) => s.max_marks);

  // Grade distribution data for pie chart
  const gradeData = subjects.map((subject) => ({
    name: subject.subject.name,
    percentage: subject.percentage,
    color: getGradeColor(subject.grade),
    legendFontColor: theme.text,
    legendFontSize: 12,
  }));

  // Progress chart data
  const progressData = {
    labels: ['Overall'],
    data: [aggregate.aggregate_percentage / 100],
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 pt-4 pb-8">
          {/* Header */}
          <View className="mb-6">
            <Text className="text-3xl font-bold mb-2" style={{ color: theme.text }}>
              Academic Performance
            </Text>
            <Text className="text-base text-gray-600">
              {academicReport.academic_year.name} • {academicReport.current_class}
            </Text>
          </View>

          {/* Overall Performance Card */}
          <Card className="mb-4">
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-sm text-gray-600 mb-1">Overall Performance</Text>
                <Text className="text-3xl font-bold" style={{ color: theme.primary }}>
                  {aggregate.aggregate_percentage.toFixed(1)}%
                </Text>
                <Text className="text-base mt-1" style={{ color: getGradeColor(aggregate.overall_grade) }}>
                  Grade: {aggregate.overall_grade}
                </Text>
              </View>
              <View className="items-end">
                <View className="flex-row items-center mb-1">
                  <Ionicons name="checkmark-circle" size={20} color={theme.success} />
                  <Text className="ml-2 text-sm font-semibold" style={{ color: theme.success }}>
                    {aggregate.passed_subjects}/{aggregate.total_subjects} Subjects
                  </Text>
                </View>
                <Text className="text-xs text-gray-500">
                  {aggregate.total_marks_obtained.toFixed(0)} / {aggregate.total_max_marks.toFixed(0)} Marks
                </Text>
              </View>
            </View>

            {/* Progress Chart */}
            <ProgressChart
              data={progressData}
              width={screenWidth - 64}
              height={120}
              strokeWidth={16}
              radius={32}
              chartConfig={{
                backgroundColor: theme.surface,
                backgroundGradientFrom: theme.surface,
                backgroundGradientTo: theme.surface,
                color: (opacity = 1) => theme.primary,
                labelColor: (opacity = 1) => theme.text,
                style: {
                  borderRadius: 16,
                },
              }}
              hideLegend={false}
            />
          </Card>

          {/* Subject Performance Bar Chart */}
          <Card className="mb-4">
            <Text className="text-lg font-semibold mb-4" style={{ color: theme.text }}>
              Subject-wise Performance
            </Text>
            <BarChart
              data={{
                labels: subjectNames,
                datasets: [
                  {
                    data: subjectPercentages,
                  },
                ],
              }}
              width={screenWidth - 64}
              height={220}
              yAxisLabel=""
              yAxisSuffix="%"
              chartConfig={{
                backgroundColor: theme.surface,
                backgroundGradientFrom: theme.surface,
                backgroundGradientTo: theme.surface,
                decimalPlaces: 0,
                color: (opacity = 1) => theme.primary,
                labelColor: (opacity = 1) => theme.text,
                style: {
                  borderRadius: 16,
                },
                barPercentage: 0.7,
              }}
              verticalLabelRotation={45}
              showValuesOnTopOfBars
              fromZero
            />
          </Card>

          {/* Grade Distribution Pie Chart */}
          <Card className="mb-4">
            <Text className="text-lg font-semibold mb-4" style={{ color: theme.text }}>
              Grade Distribution
            </Text>
            <PieChart
              data={gradeData}
              width={screenWidth - 64}
              height={220}
              chartConfig={{
                color: (opacity = 1) => theme.text,
              }}
              accessor="percentage"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          </Card>

          {/* Subject Details */}
          <View className="mb-4">
            <Text className="text-lg font-semibold mb-4" style={{ color: theme.text }}>
              Subject Details
            </Text>
            {subjects.map((subject, index) => (
              <Card key={index} className="mb-3">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-base font-semibold" style={{ color: theme.text }}>
                    {subject.subject.name}
                  </Text>
                  <View className="flex-row items-center">
                    <View
                      className="px-3 py-1 rounded-full"
                      style={{ backgroundColor: `${getGradeColor(subject.grade)}20` }}
                    >
                      <Text
                        className="text-sm font-bold"
                        style={{ color: getGradeColor(subject.grade) }}
                      >
                        {subject.grade}
                      </Text>
                    </View>
                  </View>
                </View>
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="text-sm text-gray-600">Marks</Text>
                    <Text className="text-base font-semibold" style={{ color: theme.text }}>
                      {subject.total_marks.toFixed(0)} / {subject.max_marks.toFixed(0)}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-sm text-gray-600">Percentage</Text>
                    <Text className="text-base font-semibold" style={{ color: theme.primary }}>
                      {subject.percentage.toFixed(1)}%
                    </Text>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// Helper function to get grade color
const getGradeColor = (grade: string): string => {
  switch (grade) {
    case 'A+':
      return '#10b981'; // Green
    case 'A':
      return '#3b82f6'; // Blue
    case 'B':
      return '#8b5cf6'; // Purple
    case 'C':
      return '#f59e0b'; // Orange
    case 'D':
      return '#f97316'; // Orange-red
    case 'E':
      return '#ef4444'; // Red
    case 'F':
      return '#dc2626'; // Dark red
    default:
      return '#6b7280'; // Gray
  }
};
