"use client"
import { View, Text, ScrollView, TouchableOpacity, Dimensions } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useTheme } from "context/ThemeContext"
import { useNavigation } from "@react-navigation/native"
import { Ionicons } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import { commonStyles } from "config/theme"

const screenWidth = Dimensions.get("window").width
const padding = 16
const gap = 12
const colWidth = (screenWidth - padding * 2 - gap) / 2

interface DashboardCard {
  id: string
  title: string
  subtitle: string
  icon: string
  route: string
  colors: string[]
  colSpan: 1 | 2
  rowHeight: "short" | "medium" | "tall"
  cornerIcon?: string
  cornerIconColor?: string
}

export const SchoolDashboardScreen = () => {
  const { theme } = useTheme()
  const navigation = useNavigation<any>()

  const cards: DashboardCard[] = [
    {
      id: "academics",
      title: "Academics",
      subtitle: "View your performance",
      icon: "book",
      route: "Academic",
      colors: ["#2563eb", "#60a5fa"],
      colSpan: 1,
      rowHeight: "medium",
      cornerIcon: "trending-up",
      cornerIconColor: "#ffffff",
    },
    {
      id: "recommendations",
      title: "Recommendations",
      subtitle: "Colleges & courses",
      icon: "star",
      route: "Recommendations",
      colors: ["#A073E5", "#C5AEEA"],
      colSpan: 1,
      rowHeight: "medium",
      cornerIcon: "sparkles",
      cornerIconColor: "#ffffff",
    },
    {
      id: "ai-assistance",
      title: "AI Assistance",
      subtitle: "Get help anytime",
      icon: "sparkles",
      route: "AI Assistance",
      colors: ["#FDBE54", "#FFD89B"],
      colSpan: 2,
      rowHeight: "short",
      cornerIcon: "bulb",
      cornerIconColor: "#ffffff",
    },
    {
      id: "upload-document",
      title: "Documents",
      subtitle: "Manage files",
      icon: "cloud-upload",
      route: "Documents",
      colors: ["#2563eb", "#60a5fa"],
      colSpan: 1,
      rowHeight: "medium",
      cornerIcon: "document-text",
      cornerIconColor: "#ffffff",
    },
    {
      id: "schemes",
      title: "Schemes",
      subtitle: "Opportunities",
      icon: "gift",
      route: "Schemes",
      colors: ["#FF91F4", "#FFB3F7"],
      colSpan: 1,
      rowHeight: "medium",
      cornerIcon: "trophy",
      cornerIconColor: "#ffffff",
    },
    {
      id: "attendance",
      title: "Attendance",
      subtitle: "Track your presence",
      icon: "calendar",
      route: "Attendance",
      colors: ["#10b981", "#34d399"],
      colSpan: 2,
      rowHeight: "short",
      cornerIcon: "checkmark-circle",
      cornerIconColor: "#ffffff",
    },
  ]

  const handleCardPress = (route: string) => {
    navigation.navigate(route)
  }

  const getCardHeight = (rowHeight: string) => {
    switch (rowHeight) {
      case "short":
        return 140
      case "medium":
        return 180
      case "tall":
        return 220
      default:
        return 180
    }
  }

  const renderCard = (card: DashboardCard) => {
    const width = card.colSpan === 2 ? screenWidth - padding * 2 : colWidth
    const height = getCardHeight(card.rowHeight)

    return (
      <TouchableOpacity
        key={card.id}
        onPress={() => handleCardPress(card.route)}
        activeOpacity={0.85}
        style={{
          width,
          height,
          borderRadius: 20,
          overflow: "hidden",
          ...commonStyles.shadowLarge,
        }}
      >
        <LinearGradient
          colors={card.colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: "100%",
            height: "100%",
            padding: 16,
            justifyContent: "space-between",
          }}
        >
          {/* Corner Icon */}
          {card.cornerIcon && (
            <View style={{ position: "absolute", top: 12, right: 12 }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: "rgba(255,255,255,0.3)",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Ionicons name={card.cornerIcon as any} size={20} color={card.cornerIconColor} />
              </View>
            </View>
          )}

          {/* Content */}
          <View style={{ flex: 1, justifyContent: "space-between" }}>
            {/* Icon and Text */}
            <View>
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 16,
                  backgroundColor: "rgba(255,255,255,0.25)",
                  justifyContent: "center",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <Ionicons name={card.icon as any} size={28} color="#ffffff" />
              </View>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "700",
                  color: "#ffffff",
                  marginBottom: 4,
                  letterSpacing: -0.3,
                }}
              >
                {card.title}
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "500",
                  color: "rgba(255,255,255,0.85)",
                  letterSpacing: 0.2,
                }}
              >
                {card.subtitle}
              </Text>
            </View>

            {/* Arrow Button */}
            {/* <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: "rgba(255,255,255,0.25)",
                justifyContent: "center",
                alignItems: "center",
                alignSelf: "flex-start",
              }}
            >
              <Ionicons name="arrow-forward" size={20} color="#ffffff" />
            </View> */}
          </View>
        </LinearGradient>
      </TouchableOpacity>
    )
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <View style={{ paddingHorizontal: padding, paddingTop: 24 }}>
          {/* Header */}
          <View style={{ marginBottom: 28 }}>
            <Text
              style={{
                fontSize: 32,
                fontWeight: "800",
                color: theme.text,
                marginBottom: 8,
                letterSpacing: -0.5,
                fontFamily: 'Pacifico_400Regular',
              }}
            >
              Dashboard
            </Text>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "500",
                color: theme.textSecondary || "#7a8290",
                letterSpacing: 0.1,
              }}
            >
              Welcome back! Explore your options
            </Text>
          </View>

          {/* Cards Grid - Row 1 */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: gap,
              gap: gap,
            }}
          >
            {renderCard(cards[0])} {/* Academics */}
            {renderCard(cards[1])} {/* Recommendations */}
          </View>

          {/* Cards Grid - Row 2 (Full Width) */}
          <View style={{ marginBottom: gap }}>
            {renderCard(cards[2])} {/* AI Assistance */}
          </View>

          {/* Cards Grid - Row 3 */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: gap,
              gap: gap,
            }}
          >
            {renderCard(cards[3])} {/* Upload Document */}
            {renderCard(cards[4])} {/* Schemes */}
          </View>

          {/* Cards Grid - Row 4 (Full Width) */}
          <View style={{ marginBottom: gap }}>
            {renderCard(cards[5])} {/* Attendance */}
          </View>

          {/* Quick Stats Section */}
          <View style={{ marginTop: 16 }}>
            <View
              style={{
                borderRadius: 16,
                padding: 20,
                backgroundColor: theme.surface,
                ...commonStyles.shadow,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "500",
                      color: "#7a8290",
                      marginBottom: 4,
                      letterSpacing: 0.1,
                    }}
                  >
                    Quick Access
                  </Text>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "700",
                      color: theme.text,
                      letterSpacing: -0.3,
                    }}
                  >
                    All features at your fingertips
                  </Text>
                </View>
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 28,
                    backgroundColor: `${theme.primary}20`,
                    justifyContent: "center",
                    alignItems: "center",
                    marginLeft: 16,
                  }}
                >
                  <Ionicons name="apps" size={28} color={theme.primary} />
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
