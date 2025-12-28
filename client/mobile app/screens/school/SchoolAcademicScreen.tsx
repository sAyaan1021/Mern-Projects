import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'context/ThemeContext';
import { Card } from 'components/Card';
import {
  marksService,
  ComprehensiveMarksReport,
  ComprehensiveSubject,
  ExamTypePerformance,
} from 'services/marksService';
import { LineChart, BarChart, PieChart, ProgressChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';

const screenWidth = Dimensions.get('window').width;

type ViewMode = 'overview' | 'subjects' | 'exams' | 'analytics';

export const SchoolAcademicScreen = () => {
  const { theme } = useTheme();
  const [report, setReport] = useState<ComprehensiveMarksReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [selectedSubject, setSelectedSubject] = useState<ComprehensiveSubject | null>(null);
  const [selectedExamType, setSelectedExamType] = useState<ExamTypePerformance | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    loadComprehensiveData();
  }, []);

  const loadComprehensiveData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await marksService.getComprehensiveReport();
      setReport(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load academic data');
      console.error('Error loading comprehensive data:', err);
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
          <Ionicons name="alert-circle" size={48} color={theme.error || '#ef4444'} />
          <Text className="mt-4 text-lg font-semibold text-center" style={{ color: theme.error || '#ef4444' }}>
            {error}
          </Text>
          <TouchableOpacity
            onPress={loadComprehensiveData}
            className="mt-4 px-6 py-3 rounded-lg"
            style={{ backgroundColor: theme.primary }}
          >
            <Text className="text-white font-semibold">Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!report) {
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

  const { aggregate_metrics, subjects, exam_type_performance, exam_type_wise_marks } = report;

  // Toggle Button Component
  const ToggleButton = ({ mode, label, icon }: { mode: ViewMode; label: string; icon: string }) => (
    <TouchableOpacity
      onPress={() => setViewMode(mode)}
      className={`flex-1 mx-1 py-3 px-2 rounded-lg items-center ${
        viewMode === mode ? '' : 'opacity-60'
      }`}
      style={{
        backgroundColor: viewMode === mode ? theme.primary : `${theme.primary}20`,
      }}
    >
      <Ionicons
        name={icon as any}
        size={20}
        color={viewMode === mode ? '#ffffff' : theme.primary}
      />
      <Text
        className="text-xs font-semibold mt-1"
        style={{ color: viewMode === mode ? '#ffffff' : theme.primary }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  // Render Overview Section
  const renderOverview = () => {
    const progressData = {
      labels: ['Overall'],
      data: [aggregate_metrics.aggregate_percentage / 100],
    };

    // Grade Distribution Pie Chart Data
    const gradeData = [
      {
        name: 'A+',
        count: aggregate_metrics.grade_distribution.a_plus_count,
        color: '#10b981',
        legendFontColor: theme.text,
        legendFontSize: 12,
      },
      {
        name: 'A',
        count: aggregate_metrics.grade_distribution.a_count,
        color: '#3b82f6',
        legendFontColor: theme.text,
        legendFontSize: 12,
      },
      {
        name: 'B+',
        count: aggregate_metrics.grade_distribution.b_plus_count,
        color: '#8b5cf6',
        legendFontColor: theme.text,
        legendFontSize: 12,
      },
      {
        name: 'B',
        count: aggregate_metrics.grade_distribution.b_count,
        color: '#f59e0b',
        legendFontColor: theme.text,
        legendFontSize: 12,
      },
      {
        name: 'C',
        count: aggregate_metrics.grade_distribution.c_count,
        color: '#f97316',
        legendFontColor: theme.text,
        legendFontSize: 12,
      },
      {
        name: 'D',
        count: aggregate_metrics.grade_distribution.d_count,
        color: '#ef4444',
        legendFontColor: theme.text,
        legendFontSize: 12,
      },
      {
        name: 'F',
        count: aggregate_metrics.grade_distribution.f_count,
        color: '#dc2626',
        legendFontColor: theme.text,
        legendFontSize: 12,
      },
    ].filter((item) => item.count > 0);

    // Subject Performance Bar Chart
    const subjectNames = subjects.map((s) => s.subject.name.substring(0, 6));
    const subjectPercentages = subjects.map((s) => s.overall_percentage);

    return (
      <View>
        {/* Overall Performance Card */}
        <Card className="mb-4">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-1">
              <Text className="text-sm text-gray-600 mb-1">Overall Performance</Text>
              <Text className="text-4xl font-bold mb-1" style={{ color: theme.primary }}>
                {aggregate_metrics.aggregate_percentage.toFixed(2)}%
              </Text>
              <View className="flex-row items-center mt-2">
                <View
                  className="px-3 py-1 rounded-full mr-2"
                  style={{ backgroundColor: `${getGradeColor(aggregate_metrics.overall_grade)}20` }}
                >
                  <Text
                    className="text-sm font-bold"
                    style={{ color: getGradeColor(aggregate_metrics.overall_grade) }}
                  >
                    Grade: {aggregate_metrics.overall_grade}
                  </Text>
                </View>
              </View>
            </View>
            <View className="items-end">
              <View className="flex-row items-center mb-2">
                <Ionicons name="checkmark-circle" size={20} color={theme.success || '#10b981'} />
                <Text className="ml-2 text-sm font-semibold" style={{ color: theme.success || '#10b981' }}>
                  {aggregate_metrics.passed_subjects}/{aggregate_metrics.total_subjects} Subjects
                </Text>
              </View>
              <View className="flex-row items-center mb-2">
                <Ionicons name="document-text" size={16} color={theme.textSecondary} />
                <Text className="ml-1 text-xs text-gray-500">
                  {aggregate_metrics.total_exams} Exams
                </Text>
              </View>
              <Text className="text-xs text-gray-500">
                {aggregate_metrics.total_marks_obtained.toFixed(0)} / {aggregate_metrics.total_max_marks.toFixed(0)} Marks
              </Text>
            </View>
          </View>

          {/* Progress Chart */}
          <ProgressChart
            data={progressData}
            width={screenWidth - 64}
            height={140}
            strokeWidth={20}
            radius={40}
            chartConfig={{
              backgroundColor: theme.surface || '#ffffff',
              backgroundGradientFrom: theme.surface || '#ffffff',
              backgroundGradientTo: theme.surface || '#ffffff',
              color: (opacity = 1) => theme.primary,
              labelColor: (opacity = 1) => theme.text,
            }}
            hideLegend={false}
          />
        </Card>

        {/* Key Metrics Grid */}
        <View className="flex-row flex-wrap mb-4" style={{ marginHorizontal: -6 }}>
          <View className="w-1/2 px-2 mb-3">
            <Card>
              <View className="items-center py-3">
                <Ionicons name="trophy" size={24} color={theme.primary} />
                <Text className="text-2xl font-bold mt-2" style={{ color: theme.primary }}>
                  {aggregate_metrics.pass_percentage.toFixed(1)}%
                </Text>
                <Text className="text-xs text-gray-600 mt-1">Pass Percentage</Text>
              </View>
            </Card>
          </View>
          <View className="w-1/2 px-2 mb-3">
            <Card>
              <View className="items-center py-3">
                <Ionicons name="stats-chart" size={24} color={theme.primary} />
                <Text className="text-2xl font-bold mt-2" style={{ color: theme.primary }}>
                  {aggregate_metrics.exam_pass_percentage.toFixed(1)}%
                </Text>
                <Text className="text-xs text-gray-600 mt-1">Exam Pass Rate</Text>
              </View>
            </Card>
          </View>
          <View className="w-1/2 px-2 mb-3">
            <Card>
              <View className="items-center py-3">
                <Ionicons name="star" size={24} color={theme.primary} />
                <Text className="text-lg font-bold mt-2" style={{ color: theme.primary }}>
                  {aggregate_metrics.performance_indicators.best_subject}
                </Text>
                <Text className="text-xs text-gray-600 mt-1">Best Subject</Text>
              </View>
            </Card>
          </View>
          <View className="w-1/2 px-2 mb-3">
            <Card>
              <View className="items-center py-3">
                <Ionicons name="trending-up" size={24} color={theme.primary} />
                <Text className="text-lg font-bold mt-2" style={{ color: theme.primary }}>
                  {aggregate_metrics.performance_indicators.best_subject_percentage.toFixed(1)}%
                </Text>
                <Text className="text-xs text-gray-600 mt-1">Best Score</Text>
              </View>
            </Card>
          </View>
        </View>

        {/* Subject Performance Bar Chart */}
        <Card className="mb-4">
          <Text className="text-lg font-semibold mb-4" style={{ color: theme.text }}>
            Subject-wise Performance
          </Text>
          <BarChart
            data={{
              labels: subjectNames,
              datasets: [{ data: subjectPercentages }],
            }}
            width={screenWidth - 64}
            height={240}
            yAxisLabel=""
            yAxisSuffix="%"
            chartConfig={{
              backgroundColor: theme.surface || '#ffffff',
              backgroundGradientFrom: theme.surface || '#ffffff',
              backgroundGradientTo: theme.surface || '#ffffff',
              decimalPlaces: 0,
              color: (opacity = 1) => theme.primary,
              labelColor: (opacity = 1) => theme.text,
              barPercentage: 0.7,
            }}
            verticalLabelRotation={45}
            showValuesOnTopOfBars
            fromZero
          />
        </Card>

        {/* Grade Distribution Pie Chart */}
        {gradeData.length > 0 && (
          <Card className="mb-4">
            <Text className="text-lg font-semibold mb-4" style={{ color: theme.text }}>
              Grade Distribution
            </Text>
            <PieChart
              data={gradeData}
              width={screenWidth - 64}
              height={240}
              chartConfig={{
                color: (opacity = 1) => theme.text,
              }}
              accessor="count"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          </Card>
        )}
      </View>
    );
  };

  // Render Subjects Section
  const renderSubjects = () => {
    return (
      <View>
        {subjects.map((subject, index) => (
          <Card key={index} className="mb-4">
            <TouchableOpacity
              onPress={() => {
                setSelectedSubject(subject);
                setModalVisible(true);
              }}
            >
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-1">
                  <Text className="text-lg font-bold mb-1" style={{ color: theme.text }}>
                    {subject.subject.name}
                  </Text>
                  <Text className="text-sm text-gray-600">{subject.subject.code}</Text>
                </View>
                <View className="items-end">
                  <View
                    className="px-3 py-1 rounded-full mb-2"
                    style={{ backgroundColor: `${getGradeColor(subject.overall_grade)}20` }}
                  >
                    <Text
                      className="text-sm font-bold"
                      style={{ color: getGradeColor(subject.overall_grade) }}
                    >
                      {subject.overall_grade}
                    </Text>
                  </View>
                  <Text className="text-2xl font-bold" style={{ color: theme.primary }}>
                    {subject.overall_percentage.toFixed(1)}%
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center justify-between mb-3">
                <View>
                  <Text className="text-xs text-gray-600">Marks</Text>
                  <Text className="text-base font-semibold" style={{ color: theme.text }}>
                    {subject.total_marks_obtained.toFixed(0)} / {subject.total_max_marks.toFixed(0)}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-xs text-gray-600">Exams</Text>
                  <Text className="text-base font-semibold" style={{ color: theme.text }}>
                    {subject.passed_exams}/{subject.exam_count} Passed
                  </Text>
                </View>
              </View>

              {/* Exam Type Breakdown */}
              <View className="mt-3 pt-3 border-t" style={{ borderColor: theme.border }}>
                <Text className="text-xs font-semibold mb-2 text-gray-600">Exam Performance</Text>
                <View className="flex-row flex-wrap">
                  {subject.exam_type_breakdown.slice(0, 3).map((exam, idx) => (
                    <View
                      key={idx}
                      className="px-2 py-1 rounded mr-2 mb-2"
                      style={{ backgroundColor: `${theme.primary}10` }}
                    >
                      <Text className="text-xs font-semibold" style={{ color: theme.primary }}>
                        {exam.exam_type_code}: {exam.percentage.toFixed(0)}%
                      </Text>
                    </View>
                  ))}
                  {subject.exam_type_breakdown.length > 3 && (
                    <View
                      className="px-2 py-1 rounded"
                      style={{ backgroundColor: `${theme.textSecondary}10` }}
                    >
                      <Text className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                        +{subject.exam_type_breakdown.length - 3} more
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              <View className="flex-row items-center justify-center mt-3">
                <Text className="text-xs text-gray-500">Tap to view details</Text>
                <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
              </View>
            </TouchableOpacity>
          </Card>
        ))}
      </View>
    );
  };

  // Render Exam Performance Section
  const renderExams = () => {
    return (
      <View>
        {exam_type_performance.map((examType, index) => (
          <Card key={index} className="mb-4">
            <TouchableOpacity
              onPress={() => {
                setSelectedExamType(examType);
                setModalVisible(true);
              }}
            >
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-1">
                  <Text className="text-lg font-bold mb-1" style={{ color: theme.text }}>
                    {examType.exam_type.name}
                  </Text>
                  <Text className="text-sm text-gray-600">{examType.exam_type.code}</Text>
                </View>
                <View className="items-end">
                  <Text className="text-2xl font-bold" style={{ color: theme.primary }}>
                    {examType.average_percentage.toFixed(1)}%
                  </Text>
                  <Text className="text-xs text-gray-600 mt-1">Average</Text>
                </View>
              </View>

              <View className="flex-row items-center justify-between mb-3">
                <View>
                  <Text className="text-xs text-gray-600">Total Marks</Text>
                  <Text className="text-base font-semibold" style={{ color: theme.text }}>
                    {examType.total_marks_obtained.toFixed(0)} / {examType.total_max_marks.toFixed(0)}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-xs text-gray-600">Pass Rate</Text>
                  <Text className="text-base font-semibold" style={{ color: theme.success || '#10b981' }}>
                    {examType.passed_exams}/{examType.exam_count}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className="text-xs text-gray-600 mb-1">Best Subject</Text>
                  <View className="flex-row items-center">
                    <Ionicons name="trophy" size={16} color={theme.primary} />
                    <Text className="text-sm font-semibold ml-1" style={{ color: theme.text }}>
                      {examType.best_subject}
                    </Text>
                  </View>
                </View>
                <View className="flex-1 items-end">
                  <Text className="text-xs text-gray-600 mb-1">Needs Improvement</Text>
                  <View className="flex-row items-center">
                    <Ionicons name="alert-circle" size={16} color={theme.error || '#ef4444'} />
                    <Text className="text-sm font-semibold ml-1" style={{ color: theme.text }}>
                      {examType.worst_subject}
                    </Text>
                  </View>
                </View>
              </View>

              <View className="flex-row items-center justify-center mt-3">
                <Text className="text-xs text-gray-500">Tap to view details</Text>
                <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
              </View>
            </TouchableOpacity>
          </Card>
        ))}
      </View>
    );
  };

  // Render Analytics Section
  const renderAnalytics = () => {
    // Exam Type Performance Comparison
    const examTypeLabels = exam_type_performance.map((e) => e.exam_type.code);
    const examTypePercentages = exam_type_performance.map((e) => e.average_percentage);

    // Subject Trend Line Chart (using exam_type_wise_marks)
    const subjectTrendData = subjects.map((subject) => {
      const trendPoints = exam_type_wise_marks.map((examType) => {
        const subjectMark = examType.subject_marks.find((sm) => sm.subject_id === subject.subject.id);
        return subjectMark ? subjectMark.percentage : 0;
      });
      return {
        name: subject.subject.name.substring(0, 6),
        data: trendPoints,
      };
    });

    return (
      <View>
        {/* Exam Type Performance Comparison */}
        <Card className="mb-4">
          <Text className="text-lg font-semibold mb-4" style={{ color: theme.text }}>
            Exam Type Performance
          </Text>
          <BarChart
            data={{
              labels: examTypeLabels,
              datasets: [{ data: examTypePercentages }],
            }}
            width={screenWidth - 64}
            height={240}
            yAxisLabel=""
            yAxisSuffix="%"
            chartConfig={{
              backgroundColor: theme.surface || '#ffffff',
              backgroundGradientFrom: theme.surface || '#ffffff',
              backgroundGradientTo: theme.surface || '#ffffff',
              decimalPlaces: 0,
              color: (opacity = 1) => theme.primary,
              labelColor: (opacity = 1) => theme.text,
              barPercentage: 0.7,
            }}
            showValuesOnTopOfBars
            fromZero
          />
        </Card>

        {/* Performance Indicators */}
        <Card className="mb-4">
          <Text className="text-lg font-semibold mb-4" style={{ color: theme.text }}>
            Performance Indicators
          </Text>
          <View>
            {aggregate_metrics.performance_indicators.excellent_subjects.length > 0 && (
              <View className="mb-4">
                <View className="flex-row items-center mb-2">
                  <Ionicons name="star" size={20} color="#10b981" />
                  <Text className="text-sm font-semibold ml-2" style={{ color: theme.text }}>
                    Excellent Subjects
                  </Text>
                </View>
                <View className="flex-row flex-wrap">
                  {aggregate_metrics.performance_indicators.excellent_subjects.map((subject, idx) => (
                    <View
                      key={idx}
                      className="px-3 py-1 rounded-full mr-2 mb-2"
                      style={{ backgroundColor: '#10b98120' }}
                    >
                      <Text className="text-xs font-semibold" style={{ color: '#10b981' }}>
                        {subject}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {aggregate_metrics.performance_indicators.good_subjects.length > 0 && (
              <View className="mb-4">
                <View className="flex-row items-center mb-2">
                  <Ionicons name="checkmark-circle" size={20} color={theme.primary} />
                  <Text className="text-sm font-semibold ml-2" style={{ color: theme.text }}>
                    Good Subjects
                  </Text>
                </View>
                <View className="flex-row flex-wrap">
                  {aggregate_metrics.performance_indicators.good_subjects.map((subject, idx) => (
                    <View
                      key={idx}
                      className="px-3 py-1 rounded-full mr-2 mb-2"
                      style={{ backgroundColor: `${theme.primary}20` }}
                    >
                      <Text className="text-xs font-semibold" style={{ color: theme.primary }}>
                        {subject}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {aggregate_metrics.performance_indicators.needs_improvement_subjects.length > 0 && (
              <View className="mb-4">
                <View className="flex-row items-center mb-2">
                  <Ionicons name="alert-circle" size={20} color={theme.error || '#ef4444'} />
                  <Text className="text-sm font-semibold ml-2" style={{ color: theme.text }}>
                    Needs Improvement
                  </Text>
                </View>
                <View className="flex-row flex-wrap">
                  {aggregate_metrics.performance_indicators.needs_improvement_subjects.map((subject, idx) => (
                    <View
                      key={idx}
                      className="px-3 py-1 rounded-full mr-2 mb-2"
                      style={{ backgroundColor: '#ef444420' }}
                    >
                      <Text className="text-xs font-semibold" style={{ color: '#ef4444' }}>
                        {subject}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </Card>

        {/* Summary Statistics */}
        <Card className="mb-4">
          <Text className="text-lg font-semibold mb-4" style={{ color: theme.text }}>
            Summary Statistics
          </Text>
          <View>
            <View className="flex-row items-center justify-between py-2 border-b" style={{ borderColor: theme.border }}>
              <Text className="text-sm text-gray-600">Total Exam Entries</Text>
              <Text className="text-base font-semibold" style={{ color: theme.text }}>
                {report.total_exam_entries}
              </Text>
            </View>
            <View className="flex-row items-center justify-between py-2 border-b" style={{ borderColor: theme.border }}>
              <Text className="text-sm text-gray-600">Subjects with Marks</Text>
              <Text className="text-base font-semibold" style={{ color: theme.text }}>
                {report.subjects_with_marks}
              </Text>
            </View>
            <View className="flex-row items-center justify-between py-2 border-b" style={{ borderColor: theme.border }}>
              <Text className="text-sm text-gray-600">Completion Rate</Text>
              <Text className="text-base font-semibold" style={{ color: theme.text }}>
                {report.completion_percentage.toFixed(1)}%
              </Text>
            </View>
            <View className="flex-row items-center justify-between py-2">
              <Text className="text-sm text-gray-600">Last Updated</Text>
              <Text className="text-xs text-gray-500">
                {new Date(report.last_updated).toLocaleDateString()}
              </Text>
            </View>
          </View>
        </Card>
      </View>
    );
  };

  // Subject Detail Modal
  const renderSubjectModal = () => {
    if (!selectedSubject) return null;

    const examTypeData = selectedSubject.exam_type_breakdown.map((exam) => exam.percentage);
    const examTypeLabels = selectedSubject.exam_type_breakdown.map((exam) => exam.exam_type_code);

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
              className="bg-white rounded-t-3xl"
              style={{ maxHeight: '90%', backgroundColor: theme.background }}
            >
              <View className="flex-row items-center justify-between p-4 border-b" style={{ borderColor: theme.border }}>
                <Text className="text-xl font-bold" style={{ color: theme.text }}>
                  {selectedSubject.subject.name}
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={28} color={theme.text} />
                </TouchableOpacity>
              </View>

              <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                <View className="p-4">
                  {/* Overall Stats */}
                  <Card className="mb-4">
                    <View className="items-center mb-4">
                      <Text className="text-4xl font-bold mb-2" style={{ color: theme.primary }}>
                        {selectedSubject.overall_percentage.toFixed(1)}%
                      </Text>
                      <View
                        className="px-4 py-2 rounded-full"
                        style={{ backgroundColor: `${getGradeColor(selectedSubject.overall_grade)}20` }}
                      >
                        <Text
                          className="text-lg font-bold"
                          style={{ color: getGradeColor(selectedSubject.overall_grade) }}
                        >
                          Grade: {selectedSubject.overall_grade}
                        </Text>
                      </View>
                    </View>
                    <View className="flex-row items-center justify-between mt-4">
                      <View className="items-center">
                        <Text className="text-2xl font-bold" style={{ color: theme.text }}>
                          {selectedSubject.total_marks_obtained.toFixed(0)}
                        </Text>
                        <Text className="text-xs text-gray-600">Marks Obtained</Text>
                      </View>
                      <View className="items-center">
                        <Text className="text-2xl font-bold" style={{ color: theme.text }}>
                          {selectedSubject.total_max_marks.toFixed(0)}
                        </Text>
                        <Text className="text-xs text-gray-600">Max Marks</Text>
                      </View>
                      <View className="items-center">
                        <Text className="text-2xl font-bold" style={{ color: theme.success || '#10b981' }}>
                          {selectedSubject.passed_exams}/{selectedSubject.exam_count}
                        </Text>
                        <Text className="text-xs text-gray-600">Exams Passed</Text>
                      </View>
                    </View>
                  </Card>

                  {/* Exam Type Breakdown Chart */}
                  {examTypeData.length > 0 && (
                    <Card className="mb-4">
                      <Text className="text-lg font-semibold mb-4" style={{ color: theme.text }}>
                        Exam Type Performance
                      </Text>
                      <BarChart
                        data={{
                          labels: examTypeLabels,
                          datasets: [{ data: examTypeData }],
                        }}
                        width={screenWidth - 96}
                        height={220}
                        yAxisLabel=""
                        yAxisSuffix="%"
                        chartConfig={{
                          backgroundColor: theme.surface || '#ffffff',
                          backgroundGradientFrom: theme.surface || '#ffffff',
                          backgroundGradientTo: theme.surface || '#ffffff',
                          decimalPlaces: 0,
                          color: (opacity = 1) => theme.primary,
                          labelColor: (opacity = 1) => theme.text,
                          barPercentage: 0.7,
                        }}
                        showValuesOnTopOfBars
                        fromZero
                      />
                    </Card>
                  )}

                  {/* Exam Details */}
                  <Card className="mb-4">
                    <Text className="text-lg font-semibold mb-4" style={{ color: theme.text }}>
                      Exam Details
                    </Text>
                    {selectedSubject.exam_type_breakdown.map((exam, idx) => (
                      <View
                        key={idx}
                        className="flex-row items-center justify-between py-3 border-b"
                        style={{ borderColor: theme.border }}
                      >
                        <View className="flex-1">
                          <Text className="text-base font-semibold" style={{ color: theme.text }}>
                            {exam.exam_type_name}
                          </Text>
                          <Text className="text-xs text-gray-600 mt-1">
                            {exam.exam_date ? new Date(exam.exam_date).toLocaleDateString() : 'N/A'}
                          </Text>
                        </View>
                        <View className="items-end">
                          <Text className="text-base font-semibold" style={{ color: theme.primary }}>
                            {exam.percentage.toFixed(1)}%
                          </Text>
                          <Text className="text-xs text-gray-600">
                            {exam.marks_obtained}/{exam.max_marks}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </Card>

                  {/* Performance Insights */}
                  <Card>
                    <Text className="text-lg font-semibold mb-4" style={{ color: theme.text }}>
                      Performance Insights
                    </Text>
                    <View>
                      <View className="flex-row items-center justify-between mb-3">
                        <View className="flex-row items-center">
                          <Ionicons name="trophy" size={20} color={theme.primary} />
                          <Text className="text-sm ml-2 text-gray-600">Best Exam</Text>
                        </View>
                        <Text className="text-sm font-semibold" style={{ color: theme.text }}>
                          {selectedSubject.best_exam_type} ({selectedSubject.best_exam_percentage.toFixed(1)}%)
                        </Text>
                      </View>
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center">
                          <Ionicons name="alert-circle" size={20} color={theme.error || '#ef4444'} />
                          <Text className="text-sm ml-2 text-gray-600">Needs Improvement</Text>
                        </View>
                        <Text className="text-sm font-semibold" style={{ color: theme.text }}>
                          {selectedSubject.worst_exam_type} ({selectedSubject.worst_exam_percentage.toFixed(1)}%)
                        </Text>
                      </View>
                    </View>
                  </Card>
                </View>
              </ScrollView>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  // Exam Type Detail Modal
  const renderExamTypeModal = () => {
    if (!selectedExamType) return null;

    const examTypeWiseData = exam_type_wise_marks.find(
      (e) => e.exam_type.id === selectedExamType.exam_type.id
    );

    if (!examTypeWiseData) return null;

    const subjectNames = examTypeWiseData.subject_marks.map((sm) => sm.subject_name.substring(0, 6));
    const subjectPercentages = examTypeWiseData.subject_marks.map((sm) => sm.percentage);

    return (
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View className="flex-1 justify-end items-center">
            <View
              className="bg-white rounded-t-3xl"
              style={{ maxHeight: '90%', backgroundColor: theme.background }}
            >
              <View className="flex-row items-center justify-between p-4 border-b" style={{ borderColor: theme.border }}>
                <Text className="text-xl font-bold" style={{ color: theme.text }}>
                  {selectedExamType.exam_type.name}
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={28} color={theme.text} />
                </TouchableOpacity>
              </View>

              <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                <View className="p-4">
                  {/* Overall Stats */}
                  <Card className="mb-4">
                    <View className="items-center mb-4">
                      <Text className="text-4xl font-bold mb-2" style={{ color: theme.primary }}>
                        {selectedExamType.average_percentage.toFixed(1)}%
                      </Text>
                      <Text className="text-sm text-gray-600">Average Performance</Text>
                    </View>
                    <View className="flex-row items-center justify-between mt-4">
                      <View className="items-center">
                        <Text className="text-2xl font-bold" style={{ color: theme.text }}>
                          {selectedExamType.total_marks_obtained.toFixed(0)}
                        </Text>
                        <Text className="text-xs text-gray-600">Total Marks</Text>
                      </View>
                      <View className="items-center">
                        <Text className="text-2xl font-bold" style={{ color: theme.text }}>
                          {selectedExamType.total_max_marks.toFixed(0)}
                        </Text>
                        <Text className="text-xs text-gray-600">Max Marks</Text>
                      </View>
                      <View className="items-center">
                        <Text className="text-2xl font-bold" style={{ color: theme.success || '#10b981' }}>
                          {selectedExamType.passed_exams}/{selectedExamType.exam_count}
                        </Text>
                        <Text className="text-xs text-gray-600">Passed</Text>
                      </View>
                    </View>
                  </Card>

                  {/* Subject Performance Chart */}
                  <Card className="mb-4">
                    <Text className="text-lg font-semibold mb-4" style={{ color: theme.text }}>
                      Subject Performance
                    </Text>
                    <BarChart
                      data={{
                        labels: subjectNames,
                        datasets: [{ data: subjectPercentages }],
                      }}
                      width={screenWidth - 96}
                      height={220}
                      yAxisLabel=""
                      yAxisSuffix="%"
                      chartConfig={{
                        backgroundColor: theme.surface || '#ffffff',
                        backgroundGradientFrom: theme.surface || '#ffffff',
                        backgroundGradientTo: theme.surface || '#ffffff',
                        decimalPlaces: 0,
                        color: (opacity = 1) => theme.primary,
                        labelColor: (opacity = 1) => theme.text,
                        barPercentage: 0.7,
                      }}
                      verticalLabelRotation={45}
                      showValuesOnTopOfBars
                      fromZero
                    />
                  </Card>

                  {/* Subject Details */}
                  <Card>
                    <Text className="text-lg font-semibold mb-4" style={{ color: theme.text }}>
                      Subject Details
                    </Text>
                    {examTypeWiseData.subject_marks.map((subject, idx) => (
                      <View
                        key={idx}
                        className="flex-row items-center justify-between py-3 border-b"
                        style={{ borderColor: theme.border }}
                      >
                        <View className="flex-1">
                          <Text className="text-base font-semibold" style={{ color: theme.text }}>
                            {subject.subject_name}
                          </Text>
                          <Text className="text-xs text-gray-600 mt-1">{subject.subject_code}</Text>
                        </View>
                        <View className="items-end">
                          <Text className="text-base font-semibold" style={{ color: theme.primary }}>
                            {subject.percentage.toFixed(1)}%
                          </Text>
                          <Text className="text-xs text-gray-600">
                            {subject.marks_obtained}/{subject.max_marks}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </Card>
                </View>
              </ScrollView>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      {/* Header */}
      <View className="px-4 pt-4 pb-2">
        <Text className="text-3xl font-bold mb-1" style={{ color: theme.text }}>
          Academic Performance
        </Text>
        <Text className="text-sm text-gray-600">
          {report.academic_year.name} • {report.current_class} • {report.enrollment_number}
        </Text>
      </View>

      {/* Toggle Buttons */}
      <View className="px-4 py-3 flex-row">
        <ToggleButton mode="overview" label="Overview" icon="grid" />
        <ToggleButton mode="subjects" label="Subjects" icon="book" />
        <ToggleButton mode="exams" label="Exams" icon="document-text" />
        <ToggleButton mode="analytics" label="Analytics" icon="stats-chart" />
      </View>

      {/* Content */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 pt-2 pb-8">
          {viewMode === 'overview' && renderOverview()}
          {viewMode === 'subjects' && renderSubjects()}
          {viewMode === 'exams' && renderExams()}
          {viewMode === 'analytics' && renderAnalytics()}
        </View>
      </ScrollView>

      {/* Modals */}
      {selectedSubject && renderSubjectModal()}
      {selectedExamType && renderExamTypeModal()}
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
    case 'B+':
      return '#8b5cf6'; // Purple
    case 'B':
      return '#f59e0b'; // Orange
    case 'C':
      return '#f97316'; // Orange-red
    case 'D':
      return '#ef4444'; // Red
    case 'E':
    case 'F':
      return '#dc2626'; // Dark red
    default:
      return '#6b7280'; // Gray
  }
};
