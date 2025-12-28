import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'context/ThemeContext';
import { useAuth } from 'context/AuthContext';
import { Card } from 'components/Card';
import { Button } from 'components/Button';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { commonStyles } from 'config/theme';

const screenWidth = Dimensions.get('window').width;

export const SchoolProfileScreen = () => {
  const { theme } = useTheme();
  const { user, logout } = useAuth();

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

  const infoItems = [
    {
      icon: 'mail-outline',
      label: 'Email',
      value: user?.email || 'N/A',
      color: '#2563eb',
    },
    {
      icon: 'school-outline',
      label: 'Class',
      value: user?.student_data?.current_class || 'N/A',
      color: '#10b981',
    },
    {
      icon: 'id-card-outline',
      label: 'Enrollment',
      value: user?.student_data?.enrollment_number || 'N/A',
      color: '#f59e0b',
    },
    {
      icon: 'business-outline',
      label: 'Institute Type',
      value: user?.student_data?.institute_type || 'N/A',
      color: '#8b5cf6',
    },
  ];

  const accountItems = [
    {
      icon: 'shield-checkmark-outline',
      label: 'Account Status',
      value: user?.is_active ? 'Active' : 'Inactive',
      color: user?.is_active ? '#10b981' : '#ef4444',
    },
    {
      icon: 'checkmark-circle-outline',
      label: 'Verification',
      value: user?.is_verified ? 'Verified' : 'Not Verified',
      color: user?.is_verified ? '#10b981' : '#f59e0b',
    },
    {
      icon: 'calendar-outline',
      label: 'Member Since',
      value: user?.created_at
        ? new Date(user.created_at).toLocaleDateString('en-US', {
            month: 'short',
            year: 'numeric',
          })
        : 'N/A',
      color: '#6366f1',
    },
  ];

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: theme.background }}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Gradient Header */}
        <LinearGradient
          colors={[theme.primary, theme.primaryLight || theme.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingTop: 24,
            paddingBottom: 40,
            paddingHorizontal: 20,
            borderBottomLeftRadius: 32,
            borderBottomRightRadius: 32,
          }}
        >
          <Text
            style={{
              fontSize: 36,
              color: '#ffffff',
              marginBottom: 24,
              fontFamily: 'Pacifico_400Regular',
            }}
          >
            Profile
          </Text>

          {/* Profile Avatar Section */}
          <View style={{ alignItems: 'center', marginTop: 8 }}>
            <View
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                backgroundColor: 'rgba(255, 255, 255, 0.25)',
                justifyContent: 'center',
                alignItems: 'center',
                borderWidth: 4,
                borderColor: '#ffffff',
                marginBottom: 16,
                ...commonStyles.shadowLarge,
              }}
            >
              <Ionicons name="person" size={64} color="#ffffff" />
            </View>
            <Text
              style={{
                fontSize: 24,
                fontWeight: '700',
                color: '#ffffff',
                marginBottom: 4,
                textAlign: 'center',
              }}
            >
              {user?.student_data?.first_name} {user?.student_data?.last_name}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: 'rgba(255, 255, 255, 0.9)',
                textAlign: 'center',
              }}
            >
              {user?.student_data?.current_class} • {user?.student_data?.enrollment_number}
            </Text>
          </View>
        </LinearGradient>

        <View style={{ paddingHorizontal: 20, paddingTop: 24, paddingBottom: 32 }}>
          {/* Quick Info Cards */}
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              marginBottom: 24,
              gap: 12,
            }}
          >
            {infoItems.map((item, index) => (
              <View
                key={index}
                style={{
                  width: (screenWidth - 52) / 2,
                  backgroundColor: theme.surface,
                  borderRadius: 16,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: theme.border,
                  ...commonStyles.shadow,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: `${item.color}15`,
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginRight: 10,
                    }}
                  >
                    <Ionicons name={item.icon as any} size={20} color={item.color} />
                  </View>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '600',
                      color: theme.textSecondary,
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                    }}
                  >
                    {item.label}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '600',
                    color: theme.text,
                    marginLeft: 46,
                  }}
                  numberOfLines={1}
                >
                  {item.value}
                </Text>
              </View>
            ))}
          </View>

          {/* Account Information Section */}
          <Card style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '700',
                color: theme.text,
                marginBottom: 20,
              }}
            >
              Account Information
            </Text>
            {accountItems.map((item, index) => (
              <View
                key={index}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 16,
                  borderBottomWidth: index < accountItems.length - 1 ? 1 : 0,
                  borderBottomColor: theme.border,
                }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: `${item.color}15`,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 16,
                  }}
                >
                  <Ionicons name={item.icon as any} size={22} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '500',
                      color: theme.textSecondary,
                      marginBottom: 4,
                    }}
                  >
                    {item.label}
                  </Text>
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: '600',
                      color: theme.text,
                    }}
                  >
                    {item.value}
                  </Text>
                </View>
              </View>
            ))}
          </Card>

          {/* Additional Details Card */}
          <Card style={{ marginBottom: 24 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: `${theme.primary}15`,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 12,
                }}
              >
                <Ionicons name="information-circle-outline" size={22} color={theme.primary} />
              </View>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '700',
                  color: theme.text,
                }}
              >
                Additional Details
              </Text>
            </View>
            <View style={{ gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons
                  name="person-outline"
                  size={18}
                  color={theme.textSecondary}
                  style={{ marginRight: 12, width: 24 }}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: theme.textSecondary,
                      marginBottom: 2,
                    }}
                  >
                    Username
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '600',
                      color: theme.text,
                    }}
                  >
                    {user?.username || 'N/A'}
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons
                  name="key-outline"
                  size={18}
                  color={theme.textSecondary}
                  style={{ marginRight: 12, width: 24 }}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: theme.textSecondary,
                      marginBottom: 2,
                    }}
                  >
                    Role
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '600',
                      color: theme.text,
                      textTransform: 'capitalize',
                    }}
                  >
                    {user?.role || 'N/A'}
                  </Text>
                </View>
              </View>
              {user?.last_login && (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons
                    name="time-outline"
                    size={18}
                    color={theme.textSecondary}
                    style={{ marginRight: 12, width: 24 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 12,
                        color: theme.textSecondary,
                        marginBottom: 2,
                      }}
                    >
                      Last Login
                    </Text>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: '600',
                        color: theme.text,
                      }}
                    >
                      {new Date(user.last_login).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </Card>

          {/* Logout Button */}
          <TouchableOpacity
            onPress={handleLogout}
            style={{
              backgroundColor: theme.surface,
              borderRadius: 16,
              padding: 16,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 2,
              borderColor: theme.error,
              ...commonStyles.shadow,
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="log-out-outline" size={20} color={theme.error} style={{ marginRight: 8 }} />
            <Text
              style={{
                fontSize: 16,
                fontWeight: '600',
                color: theme.error,
              }}
            >
              Logout
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
