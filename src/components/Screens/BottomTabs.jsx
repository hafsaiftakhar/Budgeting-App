import React, { useContext } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, Text, TouchableOpacity } from "react-native";
import { Home, BarChart, Plus, Lightbulb, MoreHorizontal, Menu } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import * as Speech from "expo-speech";

import TransactionScreen from "./TransactionScreen";
import ReportsScreen from "./ReportsScreen";
import Dashboard from "./Dashboard";
import BudgetScreen from "./BudgetScreen";
import MoreScreen from "./MoreScreen";

import { useAccessibility } from "./AccessibilityContext";
import { LanguageContext } from "./LanguageContext";

// Translations
const translations = {
  en: { home: "Home", budgets: "Budgets", transactions: "Transactions", reports: "Reports", more: "More", openMenu: "Open Menu" },
  ur: { home: "ہوم", budgets: "بجٹ", transactions: "لین دین", reports: "رپورٹس", more: "مزید", openMenu: "مینو کھولیں" },
  fr: { home: "Accueil", budgets: "Budgets", transactions: "Transactions", reports: "Rapports", more: "Plus", openMenu: "Ouvrir le menu" },
  ar: { home: "الرئيسية", budgets: "الميزانيات", transactions: "المعاملات", reports: "التقارير", more: "المزيد", openMenu: "افتح القائمة" },
  es: { home: "Inicio", budgets: "Presupuestos", transactions: "Transacciones", reports: "Informes", more: "Más", openMenu: "Abrir menú" },
};

// Map app language to Expo Speech codes
const languageCodes = { en: "en-US", ur: "ur-PK", fr: "fr-FR", ar: "ar-SA", es: "es-ES" };

const Tab = createBottomTabNavigator();

const BottomTabs = () => {
  const navigation = useNavigation();
  const { accessibilityMode } = useAccessibility();
  const { language } = useContext(LanguageContext);

  const speak = (text) => {
    if (accessibilityMode) {
      Speech.speak(text, { language: languageCodes[language] || "en-US" });
    }
  };

  const renderTabIcon = (iconComponent, label) => (
    <TouchableOpacity onPress={() => speak(translations[language][label])}>
      {iconComponent}
    </TouchableOpacity>
  );

  const CustomPlusButton = ({ onPress, accessibilityState }) => {
    const focused = accessibilityState?.selected;

    const handlePress = () => {
      if (accessibilityMode) {
        Speech.speak(translations[language].transactions, { language: languageCodes[language] || "en-US" });
      }
      onPress && onPress(); // Automatically switches to Transactions screen
    };

    return (
      <TouchableOpacity
        onPress={handlePress}
        style={{
          position: "absolute",
          bottom: 10,
          left: "50%",
          transform: [{ translateX: -30 }],
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: focused ? "blue" : "#000",
          borderRadius: 50,
          width: 60,
          height: 60,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 4,
        }}
      >
        <Plus size={32} color="#fff" />
      </TouchableOpacity>
    );
  };

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          position: "relative",
          bottom: 0,
          backgroundColor: "#fff",
          borderRadius: 15,
          height: 70,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -10 },
          shadowOpacity: 0.1,
          shadowRadius: 10,
        },
        tabBarActiveTintColor: "blue",
        tabBarInactiveTintColor: "gray",
      }}
    >
      {/* Dashboard */}
      <Tab.Screen
        name="Dashboard"
        component={Dashboard}
        options={{
          tabBarIcon: ({ color }) =>
            renderTabIcon(<Home size={28} color={color} />, "home"),
          tabBarLabel: () => <Text>{translations[language].home}</Text>,
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => {
                speak(translations[language].openMenu);
                navigation.openDrawer();
              }}
              style={{ marginLeft: 15 }}
            >
              <Menu size={30} color="black" />
            </TouchableOpacity>
          ),
        }}
      />

      {/* Budgets */}
      <Tab.Screen
        name="Budgets"
        component={BudgetScreen}
        options={{
          tabBarIcon: ({ color }) =>
            renderTabIcon(<MoreHorizontal size={28} color={color} />, "budgets"),
          tabBarLabel: () => <Text>{translations[language].budgets}</Text>,
          headerShown: false,
        }}
      />

      {/* Transactions */}
      <Tab.Screen
        name="Transactions" // <-- Name matches for navigation
        component={TransactionScreen}
        options={{
          tabBarButton: (props) => <CustomPlusButton {...props} />,
          tabBarLabel: () => null,
          headerShown: false,
        }}
      />

      {/* Reports */}
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          tabBarIcon: ({ color }) =>
            renderTabIcon(<BarChart size={28} color={color} />, "reports"),
          tabBarLabel: () => <Text>{translations[language].reports}</Text>,
          headerShown: false,
        }}
      />

      {/* More */}
      <Tab.Screen
        name="More"
        component={MoreScreen}
        options={{
          tabBarIcon: ({ color }) =>
            renderTabIcon(<Lightbulb size={28} color={color} />, "more"),
          tabBarLabel: () => <Text>{translations[language].more}</Text>,
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
};

export default BottomTabs;
