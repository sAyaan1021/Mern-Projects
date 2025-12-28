import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'context/ThemeContext';
import { useAuth } from 'context/AuthContext';
import { Card } from 'components/Card';
import { Button } from 'components/Button';
import { DocumentUploadForm } from 'components/DocumentUploadForm';
import { documentsService, Document } from 'services/documentsService';
import { Ionicons } from '@expo/vector-icons';

export const InstituteProfileScreen = () => {
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const docs = await documentsService.getDocuments();
      setDocuments(docs);
    } catch (error: any) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadDocument = () => {
    setShowUploadForm(true);
  };

  const handleFormUpload = async (formData: {
    fileUri: string;
    fileName: string;
    name?: string;
    description?: string;
    isPublic: boolean;
  }) => {
    try {
      setUploading(true);

      const uploadFormData = new FormData();
      uploadFormData.append('file', {
        uri: formData.fileUri,
        name: formData.fileName,
        type: 'application/octet-stream',
      } as any);

      if (formData.name) {
        uploadFormData.append('name', formData.name);
      } else {
        uploadFormData.append('name', formData.fileName);
      }

      if (formData.description) {
        uploadFormData.append('description', formData.description);
      }

      uploadFormData.append('is_public', formData.isPublic ? 'true' : 'false');

      await documentsService.uploadDocument(uploadFormData);
      Alert.alert('Success', 'Document uploaded successfully');
      loadDocuments();
    } catch (error: any) {
      Alert.alert('Upload Failed', error.response?.data?.detail || 'Failed to upload document');
      console.error('Upload error:', error);
      throw error;
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('image')) return 'image';
    if (fileType.includes('pdf')) return 'document-text';
    if (fileType.includes('word')) return 'document';
    return 'document-attach';
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 pt-4 pb-8">
          <Text className="text-3xl font-bold mb-6" style={{ color: theme.text }}>
            Profile
          </Text>

          <Card className="mb-4">
            <View className="flex-row items-center mb-4">
              <View
                className="w-16 h-16 rounded-full items-center justify-center mr-4"
                style={{ backgroundColor: `${theme.primary}20` }}
              >
                <Ionicons name="person" size={32} color={theme.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-xl font-bold mb-1" style={{ color: theme.text }}>
                  {user?.student_data?.first_name} {user?.student_data?.last_name}
                </Text>
                <Text className="text-sm text-gray-600 mb-1">{user?.email}</Text>
                <View className="flex-row items-center">
                  <Ionicons name="school" size={14} color={theme.textSecondary} />
                  <Text className="text-sm text-gray-600 ml-1">
                    {user?.student_data?.current_class} • {user?.student_data?.enrollment_number}
                  </Text>
                </View>
              </View>
            </View>
          </Card>

          <Card className="mb-4">
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center">
                <Ionicons name="cloud-upload" size={24} color={theme.primary} />
                <Text className="text-lg font-semibold ml-2" style={{ color: theme.text }}>
                  Document Upload
                </Text>
              </View>
            </View>
            <Text className="text-sm text-gray-600 mb-4">
              Upload and manage your academic documents, certificates, and other files.
            </Text>
            <Button
              title="Upload Document"
              onPress={handleUploadDocument}
              variant="primary"
              size="md"
              fullWidth
              disabled={uploading}
            />
          </Card>

          {/* Document Upload Form Modal */}
          <DocumentUploadForm
            visible={showUploadForm}
            onClose={() => setShowUploadForm(false)}
            onUpload={handleFormUpload}
          />

          <View className="mb-4">
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center">
                <Ionicons name="documents" size={24} color={theme.primary} />
                <Text className="text-lg font-semibold ml-2" style={{ color: theme.text }}>
                  My Documents
                </Text>
              </View>
              {loading && <ActivityIndicator size="small" color={theme.primary} />}
            </View>

            {documents.length === 0 ? (
              <Card>
                <View className="items-center py-8">
                  <Ionicons name="document-text-outline" size={48} color={theme.textSecondary} />
                  <Text className="text-sm text-gray-600 mt-4 text-center">
                    No documents uploaded yet
                  </Text>
                </View>
              </Card>
            ) : (
              documents.map((doc) => (
                <Card key={doc.id} className="mb-3">
                  <View className="flex-row items-center">
                    <View
                      className="w-12 h-12 rounded-lg items-center justify-center mr-3"
                      style={{ backgroundColor: `${theme.primary}20` }}
                    >
                      <Ionicons name={getFileIcon(doc.file_type) as any} size={24} color={theme.primary} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-semibold mb-1" style={{ color: theme.text }}>
                        {doc.name}
                      </Text>
                      {doc.description && (
                        <Text className="text-sm text-gray-600 mb-1">{doc.description}</Text>
                      )}
                      <View className="flex-row items-center">
                        <Ionicons name="calendar" size={12} color={theme.textSecondary} />
                        <Text className="text-xs text-gray-500 ml-1">
                          {new Date(doc.created_at).toLocaleDateString()}
                        </Text>
                        <Text className="text-xs text-gray-500 ml-2">• {doc.file_size}</Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        Alert.alert('Document', `Open: ${doc.name}`);
                      }}
                    >
                      <Ionicons name="open-outline" size={24} color={theme.primary} />
                    </TouchableOpacity>
                  </View>
                </Card>
              ))
            )}
          </View>

          <View className="mt-4 mb-8">
            <Button
              title="Logout"
              onPress={handleLogout}
              variant="outline"
              size="md"
              fullWidth
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};


