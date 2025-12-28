import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Linking,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'context/ThemeContext';
import { Card } from 'components/Card';
import { Button } from 'components/Button';
import { DocumentUploadForm } from 'components/DocumentUploadForm';
import { documentsService, Document } from 'services/documentsService';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { commonStyles } from 'config/theme';

export const SchoolDocumentsScreen = () => {
  const { theme } = useTheme();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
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
      Alert.alert('Error', 'Failed to load documents. Please try again.');
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDocuments();
    setRefreshing(false);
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

      // Create FormData for API
      const uploadFormData = new FormData();
      uploadFormData.append('file', {
        uri: formData.fileUri,
        name: formData.fileName,
        type: 'application/octet-stream',
      } as any);

      // Only append optional fields if they have values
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
      loadDocuments(); // Reload documents
    } catch (error: any) {
      Alert.alert('Upload Failed', error.response?.data?.detail || 'Failed to upload document');
      console.error('Upload error:', error);
      throw error; // Re-throw to let form handle it
    } finally {
      setUploading(false);
    }
  };

  const handleOpenDocument = async (doc: Document) => {
    if (doc.file_url) {
      try {
        await Linking.openURL(doc.file_url);
      } catch (error) {
        Alert.alert('Error', 'Failed to open document. Please check the URL.');
      }
    } else {
      Alert.alert('No URL', 'Document URL is not available.');
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('image')) return 'image';
    if (fileType.includes('pdf')) return 'document-text';
    if (fileType.includes('word') || fileType.includes('doc')) return 'document';
    if (fileType.includes('excel') || fileType.includes('sheet')) return 'document-attach';
    return 'document-outline';
  };

  const getFileTypeColor = (fileType: string) => {
    if (fileType.includes('image')) return '#10b981';
    if (fileType.includes('pdf')) return '#ef4444';
    if (fileType.includes('word') || fileType.includes('doc')) return '#2563eb';
    if (fileType.includes('excel') || fileType.includes('sheet')) return '#10b981';
    return '#64748b';
  };

  const formatFileSize = (bytes: string) => {
    const size = parseFloat(bytes);
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <View className="flex-1">
        {/* Header with Gradient */}
        <LinearGradient
          colors={['#2563eb', '#60a5fa']}
          className="px-4 pt-4 pb-6"
          style={{
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
            ...commonStyles.shadowLarge,
          }}
        >
          <View className="flex-row items-center justify-between mb-4">
            <View>
              <Text className="text-3xl font-bold text-white mb-1">Documents</Text>
              <Text className="text-white text-sm opacity-90">
                Manage your academic files and certificates
              </Text>
            </View>
            <View
              className="w-14 h-14 rounded-full items-center justify-center"
              style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
            >
              <Ionicons name="folder" size={28} color="#ffffff" />
            </View>
          </View>

          {/* Upload Button */}
          <TouchableOpacity
            onPress={handleUploadDocument}
            disabled={uploading}
            className="flex-row items-center justify-center py-4 rounded-xl"
            style={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              opacity: uploading ? 0.6 : 1,
            }}
          >
            {uploading ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <>
                <Ionicons name="cloud-upload" size={24} color="#ffffff" />
                <Text className="text-white font-semibold text-base ml-2">Upload Document</Text>
              </>
            )}
          </TouchableOpacity>
        </LinearGradient>

        {/* Documents List */}
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <View className="px-4 pt-6 pb-8">
            {/* Stats Card */}
            <Card className="mb-4" style={{ backgroundColor: theme.surface }}>
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <View
                    className="w-12 h-12 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: `${theme.primary}20` }}
                  >
                    <Ionicons name="documents" size={24} color={theme.primary} />
                  </View>
                  <View>
                    <Text className="text-sm text-gray-600">Total Documents</Text>
                    <Text className="text-2xl font-bold" style={{ color: theme.text }}>
                      {documents.length}
                    </Text>
                  </View>
                </View>
                <View className="items-end">
                  <Text className="text-sm text-gray-600">Public</Text>
                  <Text className="text-lg font-semibold" style={{ color: theme.primary }}>
                    {documents.filter((d) => d.is_public).length}
                  </Text>
                </View>
              </View>
            </Card>

            {loading && !refreshing ? (
              <View className="items-center py-12">
                <ActivityIndicator size="large" color={theme.primary} />
                <Text className="mt-4 text-gray-600">Loading documents...</Text>
              </View>
            ) : documents.length === 0 ? (
              <Card>
                <View className="items-center py-12">
                  <LinearGradient
                    colors={['#2563eb', '#60a5fa']}
                    className="w-20 h-20 rounded-full items-center justify-center mb-4"
                  >
                    <Ionicons name="document-text-outline" size={40} color="#ffffff" />
                  </LinearGradient>
                  <Text className="text-lg font-semibold mb-2" style={{ color: theme.text }}>
                    No Documents Yet
                  </Text>
                  <Text className="text-sm text-gray-600 text-center mb-6 px-8">
                    Upload your first document to get started. You can add certificates, academic
                    records, and more.
                  </Text>
                  <Button
                    title="Upload Document"
                    onPress={handleUploadDocument}
                    variant="primary"
                    size="md"
                  />
                </View>
              </Card>
            ) : (
              <>
                <Text className="text-lg font-bold mb-4" style={{ color: theme.text }}>
                  My Documents
                </Text>
                {documents.map((doc) => (
                  <TouchableOpacity
                    key={doc.id}
                    onPress={() => handleOpenDocument(doc)}
                    activeOpacity={0.7}
                  >
                    <Card className="mb-3" style={{ backgroundColor: theme.surface }}>
                      <View className="flex-row items-start">
                        {/* File Icon */}
                        <LinearGradient
                          colors={[getFileTypeColor(doc.file_type), `${getFileTypeColor(doc.file_type)}80`]}
                          className="w-14 h-14 rounded-xl items-center justify-center mr-4"
                        >
                          <Ionicons
                            name={getFileIcon(doc.file_type) as any}
                            size={28}
                            color="#ffffff"
                          />
                        </LinearGradient>

                        {/* Document Info */}
                        <View className="flex-1">
                          <View className="flex-row items-start justify-between mb-2">
                            <View className="flex-1 mr-2">
                              <Text
                                className="text-base font-bold mb-1"
                                style={{ color: theme.text }}
                                numberOfLines={2}
                              >
                                {doc.name}
                              </Text>
                              {doc.description && (
                                <Text className="text-sm text-gray-600 mb-2" numberOfLines={2}>
                                  {doc.description}
                                </Text>
                              )}
                            </View>
                            {doc.is_public && (
                              <View
                                className="px-2 py-1 rounded-full"
                                style={{ backgroundColor: `${theme.success}20` }}
                              >
                                <View className="flex-row items-center">
                                  <Ionicons name="globe" size={12} color={theme.success} />
                                  <Text
                                    className="text-xs font-semibold ml-1"
                                    style={{ color: theme.success }}
                                  >
                                    Public
                                  </Text>
                                </View>
                              </View>
                            )}
                          </View>

                          {/* Metadata */}
                          <View className="flex-row items-center flex-wrap">
                            <View className="flex-row items-center mr-4 mb-1">
                              <Ionicons name="calendar" size={14} color={theme.textSecondary} />
                              <Text className="text-xs text-gray-600 ml-1">
                                {new Date(doc.created_at).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}
                              </Text>
                            </View>
                            <View className="flex-row items-center mr-4 mb-1">
                              <Ionicons name="document" size={14} color={theme.textSecondary} />
                              <Text className="text-xs text-gray-600 ml-1">
                                {formatFileSize(doc.file_size)}
                              </Text>
                            </View>
                            <View className="flex-row items-center mb-1">
                              <Ionicons name="open-outline" size={14} color={theme.primary} />
                              <Text
                                className="text-xs font-semibold ml-1"
                                style={{ color: theme.primary }}
                              >
                                Tap to open
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    </Card>
                  </TouchableOpacity>
                ))}
              </>
            )}
          </View>
        </ScrollView>

        {/* Document Upload Form Modal */}
        <DocumentUploadForm
          visible={showUploadForm}
          onClose={() => setShowUploadForm(false)}
          onUpload={handleFormUpload}
        />
      </View>
    </SafeAreaView>
  );
};

