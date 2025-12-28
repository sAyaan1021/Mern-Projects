import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  Switch,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from 'context/ThemeContext';
import { Card } from './Card';
import { Button } from './Button';
import { Ionicons } from '@expo/vector-icons';

interface DocumentUploadFormProps {
  visible: boolean;
  onClose: () => void;
  onUpload: (formData: {
    fileUri: string;
    fileName: string;
    name?: string;
    description?: string;
    isPublic: boolean;
  }) => Promise<void>;
}

export const DocumentUploadForm: React.FC<DocumentUploadFormProps> = ({
  visible,
  onClose,
  onUpload,
}) => {
  const { theme } = useTheme();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ uri: string; fileName: string } | null>(null);

  const handleFileSelection = async (source: 'camera' | 'gallery' | 'document') => {
    try {
      // Request permissions for camera/gallery
      if (source !== 'document') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Please grant permission to access your files');
          return;
        }
      }

      let result: any = null;

      if (source === 'camera') {
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        });
        if (!result.canceled && result.assets[0]) {
          setSelectedFile({
            uri: result.assets[0].uri,
            fileName: result.assets[0].fileName || 'image.jpg',
          });
        }
      } else if (source === 'gallery') {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        });
        if (!result.canceled && result.assets[0]) {
          setSelectedFile({
            uri: result.assets[0].uri,
            fileName: result.assets[0].fileName || 'image.jpg',
          });
        }
      } else if (source === 'document') {
        result = await DocumentPicker.getDocumentAsync({
          type: '*/*',
          copyToCacheDirectory: true,
        });
        if (!result.canceled && result.assets[0]) {
          setSelectedFile({
            uri: result.assets[0].uri,
            fileName: result.assets[0].name,
          });
        }
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to select file');
      console.error('File selection error:', error);
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      Alert.alert('Error', 'Please select a file first');
      return;
    }

    try {
      setUploading(true);
      await onUpload({
        fileUri: selectedFile.uri,
        fileName: selectedFile.fileName,
        name: name.trim() || undefined,
        description: description.trim() || undefined,
        isPublic,
      });
      // Reset form
      setName('');
      setDescription('');
      setIsPublic(false);
      setSelectedFile(null);
      onClose();
    } catch (error) {
      // Error handling is done in parent component
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    if (!uploading) {
      setName('');
      setDescription('');
      setIsPublic(false);
      setSelectedFile(null);
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View className="flex-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <View className="flex-1 justify-end items-center">
          <View
            className="rounded-t-3xl"
            style={{
              maxHeight: '90%',
              backgroundColor: theme.background,
            }}
          >
            {/* Header */}
            <View
              className="flex-row items-center justify-between px-4 pt-4 pb-3 border-b"
              style={{ borderColor: theme.border }}
            >
              <Text className="text-xl font-bold" style={{ color: theme.text }}>
                Upload Document
              </Text>
              <TouchableOpacity onPress={handleClose} disabled={uploading}>
                <Ionicons
                  name="close"
                  size={28}
                  color={uploading ? theme.textSecondary : theme.text}
                />
              </TouchableOpacity>
            </View>

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
              <View className="px-4 pt-4 ">
                {/* File Selection Section */}
                {!selectedFile ? (
                  <View>
                    <Text className="text-base font-semibold mb-4" style={{ color: theme.text }}>
                      Select Document Source
                    </Text>
                    <View className="flex-row flex-wrap" style={{ marginHorizontal: -6 }}>
                      <TouchableOpacity
                        onPress={() => handleFileSelection('camera')}
                        disabled={uploading}
                        className="w-1/3 px-2 mb-3"
                      >
                        <Card>
                          <View className="items-center py-4">
                            <View
                              className="w-16 h-16 rounded-full items-center justify-center mb-3"
                              style={{ backgroundColor: `${theme.primary}20` }}
                            >
                              <Ionicons name="camera" size={32} color={theme.primary} />
                            </View>
                            <Text className="text-sm font-semibold" style={{ color: theme.text }}>
                              Camera
                            </Text>
                          </View>
                        </Card>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleFileSelection('gallery')}
                        disabled={uploading}
                        className="w-1/3 px-2 mb-3"
                      >
                        <Card>
                          <View className="items-center py-4">
                            <View
                              className="w-16 h-16 rounded-full items-center justify-center mb-3"
                              style={{ backgroundColor: `${theme.primary}20` }}
                            >
                              <Ionicons name="images" size={32} color={theme.primary} />
                            </View>
                            <Text className="text-sm font-semibold" style={{ color: theme.text }}>
                              Gallery
                            </Text>
                          </View>
                        </Card>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleFileSelection('document')}
                        disabled={uploading}
                        className="w-1/3 px-2 mb-3"
                      >
                        <Card>
                          <View className="items-center py-4">
                            <View
                              className="w-16 h-16 rounded-full items-center justify-center mb-3"
                              style={{ backgroundColor: `${theme.primary}20` }}
                            >
                              <Ionicons name="document-text" size={32} color={theme.primary} />
                            </View>
                            <Text className="text-sm font-semibold" style={{ color: theme.text }}>
                              Document
                            </Text>
                          </View>
                        </Card>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <View className="p-4  px-10" style = {{width: '100%'}}>
                    {/* Selected File Info */}
                    <Card className="mb-4">
                      <View className="flex-row items-center">
                        <View
                          className="w-12 h-12 rounded-lg items-center justify-center mr-3"
                          style={{ backgroundColor: `${theme.primary}20` }}
                        >
                          <Ionicons name="document-text" size={24} color={theme.primary} />
                        </View>
                        <View className="flex-1">
                          <Text className="text-base font-semibold" style={{ color: theme.text }}>
                            {selectedFile.fileName}
                          </Text>
                          <Text className="text-xs text-gray-500 mt-1">File selected</Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => setSelectedFile(null)}
                          disabled={uploading}
                        >
                          <Ionicons name="close-circle" size={24} color={theme.textSecondary} />
                        </TouchableOpacity>
                      </View>
                    </Card>

                    {/* Document Name */}
                    <View className="mb-4">
                      <Text className="text-sm font-semibold mb-2" style={{ color: theme.text }}>
                        Document Name <Text className="text-gray-500">(Optional)</Text>
                      </Text>
                      <TextInput
                        className="border rounded-lg px-4 py-3"
                        style={{
                          borderColor: theme.border,
                          backgroundColor: theme.surface || '#ffffff',
                          color: theme.text,
                        }}
                        placeholder="Enter document name"
                        placeholderTextColor={theme.textSecondary}
                        value={name}
                        onChangeText={setName}
                        editable={!uploading}
                      />
                      <Text className="text-xs text-gray-500 mt-1">
                        If not provided, file name will be used
                      </Text>
                    </View>

                    {/* Description */}
                    <View className="mb-4">
                      <Text className="text-sm font-semibold mb-2" style={{ color: theme.text }}>
                        Description <Text className="text-gray-500">(Optional)</Text>
                      </Text>
                      <TextInput
                        className="border rounded-lg px-4 py-3"
                        style={{
                          borderColor: theme.border,
                          backgroundColor: theme.surface || '#ffffff',
                          color: theme.text,
                          minHeight: 100,
                          textAlignVertical: 'top',
                        }}
                        placeholder="Enter document description"
                        placeholderTextColor={theme.textSecondary}
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        numberOfLines={4}
                        editable={!uploading}
                      />
                    </View>

                    {/* Public/Private Toggle */}
                    <Card className="mb-4">
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1 mr-4">
                          <View className="flex-row items-center mb-1">
                            <Ionicons
                              name={isPublic ? 'globe' : 'lock-closed'}
                              size={20}
                              color={isPublic ? theme.primary : theme.textSecondary}
                            />
                            <Text className="text-base font-semibold ml-2" style={{ color: theme.text }}>
                              {isPublic ? 'Public' : 'Private'}
                            </Text>
                          </View>
                          <Text className="text-xs text-gray-600 mt-1">
                            {isPublic
                              ? 'Document will be visible to others'
                              : 'Document will be private and only visible to you'}
                          </Text>
                        </View>
                        <Switch
                          value={isPublic}
                          onValueChange={setIsPublic}
                          disabled={uploading}
                          trackColor={{ false: theme.border, true: `${theme.primary}80` }}
                          thumbColor={isPublic ? theme.primary : '#f4f3f4'}
                          ios_backgroundColor={theme.border}
                        />
                      </View>
                    </Card>
                  </View>
                )}
              </View>
            </ScrollView>

            {/* Bottom Action Buttons */}
            <View
              className="px-4 pt-3 pb-6 border-t"
              style={{ borderColor: theme.border, backgroundColor: theme.background }}
            >
              {selectedFile && (
                <Button
                  title={uploading ? 'Uploading...' : 'Upload Document'}
                  onPress={handleSubmit}
                  variant="primary"
                  size="md"
                  fullWidth
                  loading={uploading}
                  disabled={uploading}
                  className="mb-3"
                />
              )}
              <TouchableOpacity
                onPress={handleClose}
                disabled={uploading}
                className="py-3 rounded-lg items-center"
                style={{ opacity: uploading ? 0.5 : 1 }}
              >
                <Text className="text-base font-semibold" style={{ color: theme.textSecondary }}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

