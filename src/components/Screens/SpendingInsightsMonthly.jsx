import React, { useState, useEffect, useContext } from "react";
import { View, Text, StyleSheet, ScrollView, Dimensions } from "react-native";
import { ProgressBar } from "react-native-paper";
import { PieChart } from "react-native-chart-kit";
import { Ionicons } from "@expo/vector-icons";
import * as Speech from "expo-speech";
import SpeakOnPress from "./SpeakOnPress";
import { UserIDManager, API_CONFIG } from "../../utils/apiConfig";
import { useAccessibility } from "./AccessibilityContext";
import { LanguageContext } from "./LanguageContext";
import { CurrencyContext } from "./CurrencyContext";

const screenWidth = Dimensions.get("window").width;

const translations = {
  en: {
    thisMonth: "This Month",
    lastMonth: "Last Month",
    messagePrefix: "Comparison: ",
    overspent: "Heap up! You spent more this month than last month."
  },
  ur: {
    thisMonth: "اس ماہ",
    lastMonth: "گزشتہ ماہ",
    messagePrefix: "موازنہ: ",
    overspent: "خبردار! آپ نے اس ماہ پچھلے ماہ سے زیادہ خرچ کیا۔"
  },
  ar: {
    thisMonth: "هذا الشهر",
    lastMonth: "الشهر الماضي",
    messagePrefix: "المقارنة: ",
    overspent: "تحذير! لقد أنفقت هذا الشهر أكثر من الشهر الماضي."
  },
  fr: {
    thisMonth: "Ce Mois",
    lastMonth: "Mois dernier",
    messagePrefix: "Comparaison: ",
    overspent: "Attention ! Vous avez dépensé plus ce mois-ci que le mois dernier."
  },
  es: {
    thisMonth: "Este Mes",
    lastMonth: "Mes pasado",
    messagePrefix: "Comparación: ",
    overspent: "¡Cuidado! Has gastado más este mes que el mes pasado."
  },
};

const SpendingInsightsMonthly = () => {
  const [currentMonthExpense, setCurrentMonthExpense] = useState(0);
  const [lastMonthExpense, setLastMonthExpense] = useState(0);

  const { accessibilityMode } = useAccessibility();
  const { language } = useContext(LanguageContext);
  const { currency } = useContext(CurrencyContext);
  const t = translations[language] || translations.en;

  useEffect(() => { fetchMonthlySpending(); }, [language, currency]);

  const fetchMonthlySpending = async () => {
    try {
      const userId = await UserIDManager.getCurrentUserID();
      if (!userId) return;

      const API_URL = `${API_CONFIG.BASE_URL}/api/month/compare-monthly-spending?userId=${userId}`;
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Failed to fetch monthly spending");

      const data = await response.json();

      // Currency conversion
      const currentConverted = (data.currentMonthExpense || 0) * (currency.rate || 1);
      const lastConverted = (data.lastMonthExpense || 0) * (currency.rate || 1);

      setCurrentMonthExpense(currentConverted);
      setLastMonthExpense(lastConverted);
    } catch (error) {
      console.error("Error fetching monthly spending:", error.message);
    }
  };

  const speakIfEnabled = (text) => {
    if (accessibilityMode && text) Speech.speak(text, { language });
  };

  const getProgress = (value, total) => (total > 0 ? value / total : 0);

  const chartData = [
    { name: `${t.thisMonth} (${currency.symbol}${currentMonthExpense.toFixed(2)})`, amount: currentMonthExpense, color: "#FF6384", legendFontColor: "#333", legendFontSize: 13 },
    { name: `${t.lastMonth} (${currency.symbol}${lastMonthExpense.toFixed(2)})`, amount: lastMonthExpense, color: "#36A2EB", legendFontColor: "#333", legendFontSize: 13 },
  ];

  // Determine message
  const comparisonMessage = currentMonthExpense > lastMonthExpense ? t.overspent : "";

  return (
    <ScrollView style={styles.container}>
      {/* Pie Chart */}
      <View style={styles.pieChartContainer}>
        <PieChart
          data={chartData}
          width={screenWidth * 0.9}
          height={200}
          chartConfig={{
            backgroundColor: "#ffffff",
            backgroundGradientFrom: "#f8f9fa",
            backgroundGradientTo: "#f8f9fa",
            decimalPlaces: 2,
            color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
          }}
          accessor="amount"
          backgroundColor="transparent"
          paddingLeft="15"
        />
      </View>

      {/* This Month */}
      <SpeakOnPress onPress={() => speakIfEnabled(`${t.thisMonth}: ${currency.symbol}${currentMonthExpense.toFixed(2)}`)}>
        <View style={styles.card}>
          <Ionicons name="wallet" size={28} color="#FF6384" />
          <Text style={styles.text}>{t.thisMonth}: {currency.symbol}{currentMonthExpense.toFixed(2)}</Text>
          <ProgressBar progress={getProgress(currentMonthExpense, currentMonthExpense + lastMonthExpense)} color="#FF6384" style={styles.progress} />
        </View>
      </SpeakOnPress>

      {/* Last Month */}
      <SpeakOnPress onPress={() => speakIfEnabled(`${t.lastMonth}: ${currency.symbol}${lastMonthExpense.toFixed(2)}`)}>
        <View style={styles.card}>
          <Ionicons name="cash" size={28} color="#36A2EB" />
          <Text style={styles.text}>{t.lastMonth}: {currency.symbol}{lastMonthExpense.toFixed(2)}</Text>
          <ProgressBar progress={getProgress(lastMonthExpense, currentMonthExpense + lastMonthExpense)} color="#36A2EB" style={styles.progress} />
        </View>
      </SpeakOnPress>

      {/* Overspent / Comparison Message */}
      {comparisonMessage ? (
        <SpeakOnPress onPress={() => speakIfEnabled(comparisonMessage)}>
          <Text style={styles.comparison}>{comparisonMessage}</Text>
        </SpeakOnPress>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8f9fa" },
  pieChartContainer: { alignItems: "center", marginBottom: 20 },
  card: { backgroundColor: "#ffffff", borderRadius: 15, padding: 20, marginBottom: 15, alignItems: "center", elevation: 5, width: "90%", alignSelf: "center" },
  text: { fontSize: 18, color: "#333", marginBottom: 10, fontWeight: "500", textAlign: "center" },
  progress: { width: "100%", height: 10, borderRadius: 5, marginTop: 5 },
  comparison: { fontSize: 18, fontWeight: "bold", color: "#007bff", textAlign: "center", marginTop: 20 },
});

export default SpendingInsightsMonthly;
