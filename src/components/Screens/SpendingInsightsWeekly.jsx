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
  en: { thisWeek: "This Week", lastWeek: "Last Week", comparison: "Comparison" },
  ur: { thisWeek: "اس ہفتے", lastWeek: "گزشتہ ہفتے", comparison: "موازنہ" },
  ar: { thisWeek: "هذا الأسبوع", lastWeek: "الأسبوع الماضي", comparison: "المقارنة" },
  fr: { thisWeek: "Cette Semaine", lastWeek: "Semaine dernière", comparison: "Comparaison" },
  es: { thisWeek: "Esta Semana", lastWeek: "Semana pasada", comparison: "Comparación" },
};

const SpendingInsightsWeekly = () => {
  const [currentWeek, setCurrentWeek] = useState(0);
  const [lastWeek, setLastWeek] = useState(0);
  const [comparisonMessage, setComparisonMessage] = useState("");

  const { accessibilityMode } = useAccessibility();
  const { language } = useContext(LanguageContext);
  const { currency } = useContext(CurrencyContext);
  const t = translations[language] || translations.en;

  useEffect(() => { fetchWeeklySpending(); }, [language, currency]);

  const fetchWeeklySpending = async () => {
    try {
      const userId = await UserIDManager.getCurrentUserID();
      if (!userId) return;

      const API_URL = `${API_CONFIG.BASE_URL}/api/week/compare-weekly-spending?userId=${userId}`;
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Failed to fetch weekly spending");

      const data = await response.json();

      // ✅ Apply currency conversion
      const currentConverted = (parseFloat(data.currentWeekExpense) || 0) * (currency.rate || 1);
      const lastConverted = (parseFloat(data.lastWeekExpense) || 0) * (currency.rate || 1);

      setCurrentWeek(currentConverted);
      setLastWeek(lastConverted);

      // ✅ Generate comparison message dynamically with currency
      let message = "";
      if (currentConverted < lastConverted) message = `${t.thisWeek} ${currency.symbol}${currentConverted.toFixed(2)} < ${t.lastWeek} ${currency.symbol}${lastConverted.toFixed(2)} ✅`;
      else if (currentConverted > lastConverted) message = `${t.thisWeek} ${currency.symbol}${currentConverted.toFixed(2)} > ${t.lastWeek} ${currency.symbol}${lastConverted.toFixed(2)} ⚠️`;
      else message = `${t.thisWeek} ${currency.symbol}${currentConverted.toFixed(2)} = ${t.lastWeek} ${currency.symbol}${lastConverted.toFixed(2)} ⚖️`;

      setComparisonMessage(message);

      // ✅ Accessibility speech
      if (accessibilityMode) Speech.speak(message, { language });
    } catch (error) {
      console.error("Error fetching weekly spending:", error.message);
    }
  };

  const getProgress = (value, total) => (total > 0 ? value / total : 0);

  const chartData = [
    { name: `${t.thisWeek} (${currency.symbol}${currentWeek.toFixed(2)})`, amount: currentWeek, color: "#FF6384", legendFontColor: "#333", legendFontSize: 13 },
    { name: `${t.lastWeek} (${currency.symbol}${lastWeek.toFixed(2)})`, amount: lastWeek, color: "#36A2EB", legendFontColor: "#333", legendFontSize: 13 },
  ];

  return (
    <ScrollView style={styles.container}>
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

      {/* This Week */}
      <SpeakOnPress onPress={() => accessibilityMode && Speech.speak(`${t.thisWeek}: ${currency.symbol}${currentWeek.toFixed(2)}`, { language })}>
        <View style={styles.card}>
          <Ionicons name="wallet" size={28} color="#FF6384" />
          <Text style={styles.text}>{t.thisWeek}: {currency.symbol}{currentWeek.toFixed(2)}</Text>
          <ProgressBar progress={getProgress(currentWeek, currentWeek + lastWeek)} color="#FF6384" style={styles.progress} />
        </View>
      </SpeakOnPress>

      {/* Last Week */}
      <SpeakOnPress onPress={() => accessibilityMode && Speech.speak(`${t.lastWeek}: ${currency.symbol}${lastWeek.toFixed(2)}`, { language })}>
        <View style={styles.card}>
          <Ionicons name="cash" size={28} color="#36A2EB" />
          <Text style={styles.text}>{t.lastWeek}: {currency.symbol}{lastWeek.toFixed(2)}</Text>
          <ProgressBar progress={getProgress(lastWeek, currentWeek + lastWeek)} color="#36A2EB" style={styles.progress} />
        </View>
      </SpeakOnPress>

      {/* Comparison */}
      <SpeakOnPress onPress={() => accessibilityMode && Speech.speak(comparisonMessage, { language })}>
        <Text style={styles.comparison}>{comparisonMessage}</Text>
      </SpeakOnPress>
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

export default SpendingInsightsWeekly;
