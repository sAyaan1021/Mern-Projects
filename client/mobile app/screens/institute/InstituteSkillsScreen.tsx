import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, Modal, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'context/ThemeContext';
import { useAuth } from 'context/AuthContext';
import { Card } from 'components/Card';
import { Button } from 'components/Button';
import { studentSkillsService, StudentSkill } from 'services/studentSkillsService';
import { studentCertificationsService, StudentCertification } from 'services/studentCertificationsService';
import { Ionicons } from '@expo/vector-icons';

type TabType = 'skills' | 'certifications';

export const InstituteSkillsScreen = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('skills');
  const [skills, setSkills] = useState<StudentSkill[]>([]);
  const [certifications, setCertifications] = useState<StudentCertification[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState<StudentSkill | null>(null);
  const [editingCert, setEditingCert] = useState<StudentCertification | null>(null);

  // Form states for skills
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState('');
  const [skillProficiency, setSkillProficiency] = useState('');

  // Form states for certifications
  const [certTitle, setCertTitle] = useState('');
  const [certOrganization, setCertOrganization] = useState('');
  const [certIssueDate, setCertIssueDate] = useState('');
  const [certCredentialId, setCertCredentialId] = useState('');
  const [certUrl, setCertUrl] = useState('');

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'skills') {
        const data = await studentSkillsService.getSkills();
        setSkills(data);
      } else {
        const data = await studentCertificationsService.getCertifications();
        setCertifications(data);
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to load data');
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = () => {
    setEditingSkill(null);
    setSkillName('');
    setSkillCategory('');
    setSkillProficiency('');
    setShowSkillModal(true);
  };

  const handleEditSkill = (skill: StudentSkill) => {
    setEditingSkill(skill);
    setSkillName(skill.name);
    setSkillCategory(skill.sub_category);
    setSkillProficiency(skill.proficiency.toString());
    setShowSkillModal(true);
  };

  const handleSaveSkill = async () => {
    if (!skillName.trim() || !skillCategory.trim() || !skillProficiency.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const proficiency = parseFloat(skillProficiency);
    if (isNaN(proficiency) || proficiency < 0 || proficiency > 100) {
      Alert.alert('Error', 'Proficiency must be between 0 and 100');
      return;
    }

    try {
      if (editingSkill) {
        await studentSkillsService.updateSkill(editingSkill.id, {
          name: skillName,
          sub_category: skillCategory,
          proficiency,
        });
        Alert.alert('Success', 'Skill updated successfully');
      } else {
        await studentSkillsService.createSkill({
          name: skillName,
          sub_category: skillCategory,
          proficiency,
        });
        Alert.alert('Success', 'Skill added successfully');
      }
      setShowSkillModal(false);
      loadData();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to save skill');
    }
  };

  const handleDeleteSkill = (skill: StudentSkill) => {
    Alert.alert('Delete Skill', `Are you sure you want to delete "${skill.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await studentSkillsService.deleteSkill(skill.id);
            Alert.alert('Success', 'Skill deleted successfully');
            loadData();
          } catch (error: any) {
            Alert.alert('Error', error.response?.data?.detail || 'Failed to delete skill');
          }
        },
      },
    ]);
  };

  const handleAddCert = () => {
    setEditingCert(null);
    setCertTitle('');
    setCertOrganization('');
    setCertIssueDate('');
    setCertCredentialId('');
    setCertUrl('');
    setShowCertModal(true);
  };

  const handleEditCert = (cert: StudentCertification) => {
    setEditingCert(cert);
    setCertTitle(cert.title);
    setCertOrganization(cert.issuing_organization);
    setCertIssueDate(cert.issue_date);
    setCertCredentialId(cert.credential_id || '');
    setCertUrl(cert.certificate_url || '');
    setShowCertModal(true);
  };

  const handleSaveCert = async () => {
    if (!certTitle.trim() || !certOrganization.trim() || !certIssueDate.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      if (editingCert) {
        await studentCertificationsService.updateCertification(editingCert.id, {
          title: certTitle,
          issuing_organization: certOrganization,
          issue_date: certIssueDate,
          credential_id: certCredentialId || undefined,
          certificate_url: certUrl || undefined,
        });
        Alert.alert('Success', 'Certification updated successfully');
      } else {
        await studentCertificationsService.createCertification({
          title: certTitle,
          issuing_organization: certOrganization,
          issue_date: certIssueDate,
          credential_id: certCredentialId || undefined,
          certificate_url: certUrl || undefined,
          verification_status: false,
        });
        Alert.alert('Success', 'Certification added successfully');
      }
      setShowCertModal(false);
      loadData();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to save certification');
    }
  };

  const handleDeleteCert = (cert: StudentCertification) => {
    Alert.alert('Delete Certification', `Are you sure you want to delete "${cert.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await studentCertificationsService.deleteCertification(cert.id);
            Alert.alert('Success', 'Certification deleted successfully');
            loadData();
          } catch (error: any) {
            Alert.alert('Error', error.response?.data?.detail || 'Failed to delete certification');
          }
        },
      },
    ]);
  };

  const getProficiencyLevel = (proficiency: number): string => {
    if (proficiency >= 90) return 'Expert';
    if (proficiency >= 70) return 'Advanced';
    if (proficiency >= 50) return 'Intermediate';
    return 'Beginner';
  };

  const getProficiencyColor = (proficiency: number) => {
    if (proficiency >= 90) return theme.success;
    if (proficiency >= 70) return theme.primary;
    if (proficiency >= 50) return '#f59e0b';
    return theme.textSecondary;
  };

  const renderSkills = () => (
    <View>
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-semibold" style={{ color: theme.text }}>
          My Skills
        </Text>
        <Button title="Add Skill" onPress={handleAddSkill} variant="primary" size="sm" />
      </View>

      {loading ? (
        <View className="items-center py-8">
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : skills.length === 0 ? (
        <Card>
          <View className="items-center py-8">
            <Ionicons name="construct-outline" size={48} color={theme.textSecondary} />
            <Text className="text-sm text-gray-600 mt-4 text-center">No skills added yet</Text>
          </View>
        </Card>
      ) : (
        skills.map((skill) => (
          <Card key={skill.id} className="mb-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-base font-semibold" style={{ color: theme.text }}>
                    {skill.name}
                  </Text>
                  <View className="flex-row items-center">
                    <TouchableOpacity
                      onPress={() => handleEditSkill(skill)}
                      className="mr-3"
                    >
                      <Ionicons name="create-outline" size={20} color={theme.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeleteSkill(skill)}>
                      <Ionicons name="trash-outline" size={20} color={theme.error} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View className="flex-row items-center mb-2">
                  <Ionicons name="pricetag" size={14} color={theme.textSecondary} />
                  <Text className="text-sm text-gray-600 ml-1">{skill.sub_category}</Text>
                </View>
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <View
                        className="h-full rounded-full"
                        style={{
                          width: `${skill.proficiency}%`,
                          backgroundColor: getProficiencyColor(skill.proficiency),
                        }}
                      />
                    </View>
                    <Text className="text-xs text-gray-500 mt-1">{skill.proficiency}%</Text>
                  </View>
                  <View
                    className="px-3 py-1 rounded-full ml-3"
                    style={{ backgroundColor: `${getProficiencyColor(skill.proficiency)}20` }}
                  >
                    <Text
                      className="text-xs font-semibold"
                      style={{ color: getProficiencyColor(skill.proficiency) }}
                    >
                      {getProficiencyLevel(skill.proficiency)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </Card>
        ))
      )}
    </View>
  );

  const renderCertifications = () => (
    <View>
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-semibold" style={{ color: theme.text }}>
          My Certifications
        </Text>
        <Button title="Add Certification" onPress={handleAddCert} variant="primary" size="sm" />
      </View>

      {loading ? (
        <View className="items-center py-8">
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : certifications.length === 0 ? (
        <Card>
          <View className="items-center py-8">
            <Ionicons name="ribbon-outline" size={48} color={theme.textSecondary} />
            <Text className="text-sm text-gray-600 mt-4 text-center">No certifications added yet</Text>
          </View>
        </Card>
      ) : (
        certifications.map((cert) => (
          <Card key={cert.id} className="mb-3">
            <View className="flex-row items-start justify-between mb-2">
              <View className="flex-1">
                <Text className="text-base font-semibold mb-1" style={{ color: theme.text }}>
                  {cert.title}
                </Text>
                <Text className="text-sm text-gray-600 mb-2">{cert.issuing_organization}</Text>
                <View className="flex-row items-center flex-wrap">
                  <View className="flex-row items-center mr-4 mb-1">
                    <Ionicons name="calendar" size={14} color={theme.textSecondary} />
                    <Text className="text-xs text-gray-500 ml-1">
                      {new Date(cert.issue_date).toLocaleDateString()}
                    </Text>
                  </View>
                  {cert.credential_id && (
                    <View className="flex-row items-center mr-4 mb-1">
                      <Ionicons name="key" size={14} color={theme.textSecondary} />
                      <Text className="text-xs text-gray-500 ml-1">{cert.credential_id}</Text>
                    </View>
                  )}
                  {cert.verification_status && (
                    <View className="flex-row items-center mb-1">
                      <Ionicons name="checkmark-circle" size={14} color={theme.success} />
                      <Text className="text-xs ml-1" style={{ color: theme.success }}>
                        Verified
                      </Text>
                    </View>
                  )}
                </View>
              </View>
              <View className="flex-row items-center ml-2">
                <TouchableOpacity
                  onPress={() => handleEditCert(cert)}
                  className="mr-3"
                >
                  <Ionicons name="create-outline" size={20} color={theme.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDeleteCert(cert)}>
                  <Ionicons name="trash-outline" size={20} color={theme.error} />
                </TouchableOpacity>
              </View>
            </View>
            {cert.certificate_url && (
              <TouchableOpacity
                onPress={() => {
                  // Open certificate URL
                  Alert.alert('Certificate', `Open: ${cert.certificate_url}`);
                }}
                className="flex-row items-center mt-2"
              >
                <Ionicons name="open-outline" size={16} color={theme.primary} />
                <Text className="text-sm ml-1" style={{ color: theme.primary }}>
                  View Certificate
                </Text>
              </TouchableOpacity>
            )}
          </Card>
        ))
      )}
    </View>
  );

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="flex-1">
        <View className="px-4 pt-4">
          <Text className="text-3xl font-bold mb-6" style={{ color: theme.text }}>
            Skills & Certifications
          </Text>

          {/* Toggle Tabs */}
          <View className="flex-row mb-4 bg-gray-100 rounded-xl p-1" style={{ backgroundColor: theme.surface }}>
            <TouchableOpacity
              onPress={() => setActiveTab('skills')}
              className="flex-1 py-2 px-3 rounded-lg items-center"
              style={{
                backgroundColor: activeTab === 'skills' ? theme.primary : 'transparent',
              }}
              activeOpacity={0.7}
            >
              <View className="flex-row items-center">
                <Ionicons
                  name="construct"
                  size={18}
                  color={activeTab === 'skills' ? '#ffffff' : theme.textSecondary}
                />
                <Text
                  className="text-sm font-semibold ml-2"
                  style={{
                    color: activeTab === 'skills' ? '#ffffff' : theme.textSecondary,
                  }}
                >
                  Skills
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab('certifications')}
              className="flex-1 py-2 px-3 rounded-lg items-center"
              style={{
                backgroundColor: activeTab === 'certifications' ? theme.primary : 'transparent',
              }}
              activeOpacity={0.7}
            >
              <View className="flex-row items-center">
                <Ionicons
                  name="ribbon"
                  size={18}
                  color={activeTab === 'certifications' ? '#ffffff' : theme.textSecondary}
                />
                <Text
                  className="text-sm font-semibold ml-2"
                  style={{
                    color: activeTab === 'certifications' ? '#ffffff' : theme.textSecondary,
                  }}
                >
                  Certifications
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Content Area */}
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="px-4 pb-8">
            {activeTab === 'skills' && renderSkills()}
            {activeTab === 'certifications' && renderCertifications()}
          </View>
        </ScrollView>
      </View>

      {/* Add/Edit Skill Modal */}
      <Modal
        visible={showSkillModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowSkillModal(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6" style={{ backgroundColor: theme.background }}>
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold" style={{ color: theme.text }}>
                {editingSkill ? 'Edit Skill' : 'Add Skill'}
              </Text>
              <TouchableOpacity onPress={() => setShowSkillModal(false)}>
                <Ionicons name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Skill Name"
              value={skillName}
              onChangeText={setSkillName}
              className="border rounded-xl px-4 py-3 mb-4"
              style={{ borderColor: theme.border, color: theme.text }}
            />

            <TextInput
              placeholder="Category (e.g., Programming, Web Development)"
              value={skillCategory}
              onChangeText={setSkillCategory}
              className="border rounded-xl px-4 py-3 mb-4"
              style={{ borderColor: theme.border, color: theme.text }}
            />

            <TextInput
              placeholder="Proficiency (0-100)"
              value={skillProficiency}
              onChangeText={setSkillProficiency}
              keyboardType="numeric"
              className="border rounded-xl px-4 py-3 mb-6"
              style={{ borderColor: theme.border, color: theme.text }}
            />

            <Button
              title={editingSkill ? 'Update Skill' : 'Add Skill'}
              onPress={handleSaveSkill}
              variant="primary"
              size="md"
              fullWidth
            />
          </View>
        </View>
      </Modal>

      {/* Add/Edit Certification Modal */}
      <Modal
        visible={showCertModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowCertModal(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <ScrollView className="bg-white rounded-t-3xl p-6" style={{ backgroundColor: theme.background }}>
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold" style={{ color: theme.text }}>
                {editingCert ? 'Edit Certification' : 'Add Certification'}
              </Text>
              <TouchableOpacity onPress={() => setShowCertModal(false)}>
                <Ionicons name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Certification Title"
              value={certTitle}
              onChangeText={setCertTitle}
              className="border rounded-xl px-4 py-3 mb-4"
              style={{ borderColor: theme.border, color: theme.text }}
            />

            <TextInput
              placeholder="Issuing Organization"
              value={certOrganization}
              onChangeText={setCertOrganization}
              className="border rounded-xl px-4 py-3 mb-4"
              style={{ borderColor: theme.border, color: theme.text }}
            />

            <TextInput
              placeholder="Issue Date (YYYY-MM-DD)"
              value={certIssueDate}
              onChangeText={setCertIssueDate}
              className="border rounded-xl px-4 py-3 mb-4"
              style={{ borderColor: theme.border, color: theme.text }}
            />

            <TextInput
              placeholder="Credential ID (Optional)"
              value={certCredentialId}
              onChangeText={setCertCredentialId}
              className="border rounded-xl px-4 py-3 mb-4"
              style={{ borderColor: theme.border, color: theme.text }}
            />

            <TextInput
              placeholder="Certificate URL (Optional)"
              value={certUrl}
              onChangeText={setCertUrl}
              className="border rounded-xl px-4 py-3 mb-6"
              style={{ borderColor: theme.border, color: theme.text }}
            />

            <Button
              title={editingCert ? 'Update Certification' : 'Add Certification'}
              onPress={handleSaveCert}
              variant="primary"
              size="md"
              fullWidth
            />
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};
