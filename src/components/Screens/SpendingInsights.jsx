import React, { useState, useEffect, useContext } from "react";
import { View, Text, StyleSheet, ScrollView, Dimensions } from "react-native";
import { ProgressBar } from "react-native-paper";
import { PieChart } from "react-native-chart-kit";
import { Ionicons } from "@expo/vector-icons";
import SpeakOnPress from "./SpeakOnPress";
import { API_CONFIG, UserIDManager } from '../../utils/apiConfig';
import { useAccessibility } from './AccessibilityContext';
import * as Speech from 'expo-speech';
import { LanguageContext } from './LanguageContext';
import { CurrencyContext } from './CurrencyContext';

const screenWidth = Dimensions.get("window").width;

const translations = {
  en: {
    todayExpense: "Today's Expense",
    yesterdayExpense: "Yesterday's Expense",
    greatJob: "Great job! You spent less today than yesterday. Keep it up!",
    headsUp: "Heads up! Your spending increased today. Try cutting back tomorrow!",
    steady: "Steady spending! You spent the same as yesterday. Aim to save more!"
  },
  ur: {
    todayExpense: "آج کے اخراجات",
    yesterdayExpense: "کل کے اخراجات",
    greatJob: "زبردست! آپ نے آج کل کے مقابلے میں کم خرچ کیا ہے۔ جاری رکھیں!",
    headsUp: "خبردار! آج آپ کے اخراجات بڑھ گئے ہیں۔ کل بچت کرنے کی کوشش کریں!",
    steady: "مستحکم خرچ! آپ نے کل کے برابر خرچ کیا ہے۔ مزید بچت کرنے کی کوشش کریں!"
  },
  ar: {
    todayExpense: "مصروفية اليوم",
    yesterdayExpense: "مصروفية الأمس",
    greatJob: "عمل رائع! لقد أنفقت أقل اليوم مقارنة بالأمس. استمر!",
    headsUp: "انتبه! زادت مصاريفك اليوم. حاول التوفير غدًا!",
    steady: "مصروفية ثابتة! أنفقت نفس ما أنفقته بالأمس. حاول التوفير أكثر!"
  },
  fr: {
    todayExpense: "Dépense d'aujourd'hui",
    yesterdayExpense: "Dépense d'hier",
    greatJob: "Bravo! Vous avez dépensé moins aujourd'hui qu'hier. Continuez!",
    headsUp: "Attention! Vos dépenses ont augmenté aujourd'hui. Essayez de réduire demain!",
    steady: "Dépenses stables! Vous avez dépensé autant qu'hier. Essayez d'économiser plus!"
  },
  es: {
    todayExpense: "Gasto de hoy",
    yesterdayExpense: "Gasto de ayer",
    greatJob: "¡Buen trabajo! Gastaste menos hoy que ayer. ¡Sigue así!",
    headsUp: "¡Cuidado! Tu gasto aumentó hoy. ¡Intenta reducirlo mañana!",
    steady: "Gasto constante! Gastaste lo mismo que ayer. ¡Intenta ahorrar más!"
  },
};

const SpendingInsights = () => {
  const [todayExpense, setTodayExpense] = useState(0);
  const [yesterdayExpense, setYesterdayExpense] = useState(0);
  const [comparison, setComparison] = useState("");

  const { accessibilityMode } = useAccessibility();
  const { language } = useContext(LanguageContext);
  const { currency } = useContext(CurrencyContext);
  const t = translations[language] || translations.en;

  useEffect(() => { fetchTransactions(); }, [language, currency]);

  const fetchTransactions = async () => {
    try {
      const userId = await UserIDManager.getCurrentUserID();
      if (!userId) return;

      const API_URL = `${API_CONFIG.BASE_URL}/api/compare-spending?userId=${userId}`;
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Failed to fetch transactions");

      const data = await response.json();
      processTransactions(data);
    } catch (error) {
      console.error("Error fetching transactions:", error.message);
    }
  };

  const processTransactions = (data) => {
    const todayTotal = parseFloat(data.todayExpense) || 0;
    const yesterdayTotal = parseFloat(data.yesterdayExpense) || 0;

    const todayConverted = todayTotal * (currency.rate || 1);
    const yesterdayConverted = yesterdayTotal * (currency.rate || 1);

    setTodayExpense(todayConverted);
    setYesterdayExpense(yesterdayConverted);
    compareBudget(todayConverted, yesterdayConverted);
  };

  const compareBudget = (today, yesterday) => {
    let message = "";
    if (today < yesterday) message = t.greatJob;
    else if (today > yesterday) message = t.headsUp;
    else message = t.steady;

    setComparison(message);
    speakIfEnabled(`${message} ${t.todayExpense}: ${currency.symbol}${today.toFixed(2)}, ${t.yesterdayExpense}: ${currency.symbol}${yesterday.toFixed(2)}`);
  };

  const getProgress = (value, total) => total > 0 ? value / total : 0;

  const speakIfEnabled = (text) => {
    if (accessibilityMode && text) Speech.speak(text, { language });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.pieChartContainer}>
        <PieChart
          data={[
            { name: "Today", amount: todayExpense, color: "#FF6384", legendFontColor: "#333", legendFontSize: 13 },
            { name: "Yesterday", amount: yesterdayExpense, color: "#36A2EB", legendFontColor: "#333", legendFontSize: 13 },
          ]}
          width={screenWidth * 0.9}
          height={200}
          chartConfig={{
            backgroundColor: "#ffffff",
            backgroundGradientFrom: "#f8f9fa",
            backgroundGradientTo: "#f8f9fa",
            decimalPlaces: 2,
            color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
          }}
          accessor={"amount"}
          backgroundColor={"transparent"}
          paddingLeft={"15"}
        />
      </View>

      <SpeakOnPress textToSpeak={`${t.todayExpense}: ${currency.symbol}${todayExpense.toFixed(2)}`}>
        <View style={styles.card}>
          <Ionicons name="wallet" size={28} color="#FF6384" />
          <Text style={styles.text}>{t.todayExpense}: {currency.symbol}{todayExpense.toFixed(2)}</Text>
          <ProgressBar progress={getProgress(todayExpense, todayExpense + yesterdayExpense)} color="#FF6384" style={styles.progress} />
        </View>
      </SpeakOnPress>

      <SpeakOnPress textToSpeak={`${t.yesterdayExpense}: ${currency.symbol}${yesterdayExpense.toFixed(2)}`}>
        <View style={styles.card}>
          <Ionicons name="cash" size={28} color="#36A2EB" />
          <Text style={styles.text}>{t.yesterdayExpense}: {currency.symbol}{yesterdayExpense.toFixed(2)}</Text>
          <ProgressBar progress={getProgress(yesterdayExpense, todayExpense + yesterdayExpense)} color="#36A2EB" style={styles.progress} />
        </View>
      </SpeakOnPress>

      <SpeakOnPress textToSpeak={comparison}>
        <Text style={styles.comparison}>{comparison}</Text>
      </SpeakOnPress>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8f9fa" },
  pieChartContainer: { alignItems: "center", marginBottom: 20 },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    alignItems: "center",
    elevation: 5,
    width: "90%",
    alignSelf: "center",
  },
  text: { fontSize: 18, color: "#333", marginBottom: 10, fontWeight: "500", textAlign: "center" },
  progress: { width: "100%", height: 10, borderRadius: 5, marginTop: 5 },
  comparison: { fontSize: 18, fontWeight: "bold", color: "#007bff", textAlign: "center", marginTop: 20 },
});

export default SpendingInsights;
