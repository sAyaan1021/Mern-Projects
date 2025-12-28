import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'context/ThemeContext';
import { Card } from 'components/Card';
import { Button } from 'components/Button';
import { chatService, ChatMessage } from 'services/chatService';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { commonStyles } from 'config/theme';

// AI Features
const aiFeatures = [
  {
    id: 1,
    title: 'Study Plan Generator',
    description: 'Get personalized study plans',
    icon: 'calendar-outline',
    prompt: 'Create a study plan for me',
  },
  {
    id: 2,
    title: 'Subject Recommendations',
    description: 'AI-powered subject suggestions',
    icon: 'bulb-outline',
    prompt: 'What subjects should I focus on?',
  },
  {
    id: 3,
    title: 'Performance Analysis',
    description: 'Detailed performance insights',
    icon: 'analytics-outline',
    prompt: 'Analyze my academic performance',
  },
  {
    id: 4,
    title: 'Career Guidance',
    description: 'Get career recommendations',
    icon: 'briefcase-outline',
    prompt: 'What career paths suit me?',
  },
];

export const SchoolAIAssistanceScreen = () => {
  const { theme } = useTheme();
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    // Scroll to bottom when new message is added
    if (messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSendMessage = async (customQuery?: string) => {
    const messageToSend = customQuery || query.trim();
    if (!messageToSend) return;

    // Add user message to state
    const userMessage: ChatMessage = {
      role: 'user',
      content: messageToSend,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setQuery('');
    setLoading(true);
    setError(null);

    try {
      // Prepare past_messages (exclude the current user message for API)
      const pastMessagesForAPI =
        messages.length > 0
          ? messages.map((msg) => ({
              role: msg.role,
              content: msg.content,
            }))
          : null;

      // Call API
      const response = await chatService.sendMessage({
        query: messageToSend,
        past_messages: pastMessagesForAPI,
      });

      // Add AI response - use response.response or message.content
      const aiContent = response.response || response.message?.content || 'I apologize, but I could not generate a response.';
      const aiMessage: ChatMessage = {
        role: 'assistant',
        content: aiContent,
      };

      setMessages([...updatedMessages, aiMessage]);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to get AI response. Please try again.');
      console.error('Chat error:', err);

      // Add error message
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      };
      setMessages([...updatedMessages, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (prompt: string) => {
    setQuery(prompt);
    handleSendMessage(prompt);
  };

  const handleNewChat = () => {
    setMessages([]);
    setQuery('');
    setError(null);
  };

  const renderMessage = (message: ChatMessage, index: number) => {
    const isUser = message.role === 'user';

    // Parse markdown-like formatting (bold, headers, lists)
    const parseContent = (text: string) => {
      const lines = text.split('\n');
      const elements: any[] = [];
      
      lines.forEach((line, lineIndex) => {
        // Skip empty lines
        if (!line.trim() && lineIndex > 0) {
          elements.push(<View key={`empty-${lineIndex}`} className="h-2" />);
          return;
        }

        // Handle headers (###)
        if (line.trim().startsWith('###')) {
          elements.push(
            <Text
              key={lineIndex}
              className="text-base font-bold mt-3 mb-2"
              style={{ color: isUser ? '#ffffff' : theme.text }}
            >
              {line.replace(/^###\s*/, '')}
            </Text>
          );
          return;
        }

        // Handle list items (* or -)
        if (line.trim().startsWith('*') || line.trim().startsWith('-')) {
          const listContent = line.trim().substring(1).trim();
          elements.push(
            <View key={lineIndex} className="flex-row mb-1">
              <Text className="text-sm mr-2" style={{ color: isUser ? '#ffffff' : theme.text }}>
                •
              </Text>
              <Text className="text-sm flex-1 leading-5" style={{ color: isUser ? '#ffffff' : theme.text }}>
                {parseBoldText(listContent)}
              </Text>
            </View>
          );
          return;
        }

        // Regular text with bold support
        elements.push(
          <Text
            key={lineIndex}
            className="text-sm leading-5 mb-1"
            style={{ color: isUser ? '#ffffff' : theme.text }}
          >
            {parseBoldText(line)}
          </Text>
        );
      });

      return elements;
    };

    // Parse bold text (**text**)
    const parseBoldText = (text: string) => {
      const parts = text.split(/(\*\*[^*]+\*\*)/g);
      return parts.map((part, partIndex) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <Text key={partIndex} style={{ fontWeight: 'bold' }}>
              {part.slice(2, -2)}
            </Text>
          );
        }
        return part;
      });
    };

    return (
      <View
        key={index}
        className={`mb-4 flex-row ${isUser ? 'justify-end' : 'justify-start'}`}
      >
        <View
          className="max-w-[85%] rounded-2xl px-4 py-3"
          style={{
            backgroundColor: isUser ? theme.primary : theme.surface,
            ...commonStyles.shadow,
          }}
        >
          {!isUser && (
            <View className="flex-row items-center mb-2">
              <View
                className="w-6 h-6 rounded-full items-center justify-center mr-2"
                style={{ backgroundColor: `${theme.primary}20` }}
              >
                <Ionicons name="sparkles" size={14} color={theme.primary} />
              </View>
              <Text className="text-xs font-semibold" style={{ color: theme.primary }}>
                AI Assistant
              </Text>
            </View>
          )}
          <View>{parseContent(message.content)}</View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View className="flex-1">
          {/* Header */}
          <View className="px-4 pt-4 pb-3">
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-3xl font-bold mb-1" style={{ color: theme.text }}>
                  AI Assistance
                </Text>
                <Text className="text-sm text-gray-600">Get personalized guidance</Text>
              </View>
              {messages.length > 0 && (
                <TouchableOpacity
                  onPress={handleNewChat}
                  className="px-4 py-2 rounded-lg"
                  style={{ backgroundColor: `${theme.primary}20` }}
                >
                  <View className="flex-row items-center">
                    <Ionicons name="add" size={18} color={theme.primary} />
                    <Text className="text-sm font-semibold ml-2" style={{ color: theme.primary }}>
                      New Chat
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>

            {/* Quick Actions */}
            {messages.length === 0 && (
              <View className="mb-4">
                <Text className="text-sm font-semibold mb-3 text-gray-600">Quick Actions</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View className="flex-row  py-1">
                    {aiFeatures.map((feature) => (
                      <TouchableOpacity
                        key={feature.id}
                        onPress={() => handleQuickAction(feature.prompt)}
                        className="mr-3"
                      >
                        <View
                          className="px-4 py-3 rounded-xl"
                          style={{
                            backgroundColor: theme.surface,
                            ...commonStyles.shadow,
                          }}
                        >
                          <View className="flex-row items-center">
                            <Ionicons name={feature.icon as any} size={20} color={theme.primary} />
                            <Text className="text-sm font-semibold ml-2" style={{ color: theme.text }}>
                              {feature.title}
                            </Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>
            )}
          </View>

          {/* Chat Messages */}
          <ScrollView
            ref={scrollViewRef}
            className="flex-1"
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
            showsVerticalScrollIndicator={false}
          >
            {messages.length === 0 ? (
              <View className="flex-1 justify-center items-center py-12">
                <LinearGradient
                  colors={[theme.primary, theme.primaryLight || '#60a5fa']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  className="w-24 h-24 rounded-full items-center justify-center mb-4"
                >
                  <Ionicons name="sparkles" size={48} color="#ffffff" />
                </LinearGradient>
                <Text className="text-xl font-bold mb-2" style={{ color: theme.text }}>
                  AI Assistant
                </Text>
                <Text className="text-sm text-gray-600 text-center px-8">
                  Ask me anything about your studies, career, or academic performance. I'm here to help!
                </Text>
              </View>
            ) : (
              messages.map((message, index) => renderMessage(message, index))
            )}

            {loading && (
              <View className="mb-4 flex-row justify-start">
                <View
                  className="rounded-2xl px-4 py-3"
                  style={{
                    backgroundColor: theme.surface,
                    ...commonStyles.shadow,
                  }}
                >
                  <View className="flex-row items-center">
                    <ActivityIndicator size="small" color={theme.primary} />
                    <Text className="text-sm ml-2 text-gray-600">AI is thinking...</Text>
                  </View>
                </View>
              </View>
            )}

            {error && (
              <View className="mb-4">
                <View
                  className="rounded-xl px-4 py-3"
                  style={{
                    backgroundColor: '#fee2e2',
                    borderWidth: 1,
                    borderColor: '#fecaca',
                  }}
                >
                  <View className="flex-row items-center">
                    <Ionicons name="alert-circle" size={18} color="#ef4444" />
                    <Text className="text-sm ml-2" style={{ color: '#dc2626' }}>
                      {error}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Input Area */}
          <View
            className="px-4 pt-2 pb-4 border-t"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.background,
            }}
          >
            <View className="flex-row items-end">
              <View
                className="flex-1 border rounded-2xl px-4 py-1 mr-3 "
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface || '#ffffff',
                  maxHeight: 100,
                }}
              >
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Ask me anything..."
                  placeholderTextColor={theme.textSecondary}
                  style={{
                    color: theme.text,
                    fontSize: 15,
                  }}
                  multiline
                  editable={!loading}
                  onSubmitEditing={() => handleSendMessage()}
                />
              </View>
              <TouchableOpacity
                onPress={() => handleSendMessage()}
                disabled={loading || !query.trim()}
                className="w-12 h-12 rounded-full items-center justify-center"
                style={{
                  backgroundColor: loading || !query.trim() ? theme.textSecondary : theme.primary,
                  opacity: loading || !query.trim() ? 0.5 : 1,
                }}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Ionicons name="send" size={20} color="#ffffff" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
