// src/components/Screens/ReportsScreen.js
import React, { useEffect, useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as Speech from 'expo-speech';
import { LanguageContext } from './LanguageContext';
import { CurrencyContext } from './CurrencyContext';
import { useAccessibility } from './AccessibilityContext';
import { API_CONFIG, UserIDManager } from '../../utils/apiConfig';

const translations = {
  en: { monthlyBudget: '📊 Monthly Report', weeklyBudget: '📆 Weekly Report', dailyBudget: '📅 Daily Report', remaining: 'Remaining', income: 'Income', expenses: 'Expenses', downloadPDF: '📄 Download PDF', noData: 'No data available to generate report.' },
  ur: { monthlyBudget: '📊 ماہانہ رپورٹ', weeklyBudget: '📆 ہفتہ وار رپورٹ', dailyBudget: '📅 روزانہ رپورٹ', remaining: 'باقی', income: 'آمدنی', expenses: 'اخراجات', downloadPDF: '📄 پی ڈی ایف ڈاؤن لوڈ کریں', noData: 'رپورٹ بنانے کے لئے کوئی ڈیٹا دستیاب نہیں۔' },
  ar: { monthlyBudget: '📊 التقرير الشهري', weeklyBudget: '📆 التقرير الأسبوعي', dailyBudget: '📅 التقرير اليومي', remaining: 'المتبقي', income: 'الدخل', expenses: 'المصروفات', downloadPDF: '📄 تحميل PDF', noData: 'لا توجد بيانات متاحة لإنشاء التقرير.' },
  fr: { monthlyBudget: '📊 Rapport Mensuel', weeklyBudget: '📆 Rapport Hebdomadaire', dailyBudget: '📅 Rapport Quotidien', remaining: 'Restant', income: 'Revenu', expenses: 'Dépenses', downloadPDF: '📄 Télécharger PDF', noData: 'Aucune donnée disponible pour générer le rapport.' },
  es: { monthlyBudget: '📊 Informe Mensual', weeklyBudget: '📆 Informe Semanal', dailyBudget: '📅 Informe Diario', remaining: 'Restante', income: 'Ingresos', expenses: 'Gastos', downloadPDF: '📄 Descargar PDF', noData: 'No hay datos disponibles para generar el informe.' },
};

// Safe date formatter
const formatDate = (rawDate) => {
  try {
    if (!rawDate) throw new Error('No date');
    const d = new Date(rawDate);
    if (isNaN(d)) throw new Error('Invalid date');
    return d.toISOString().split('T')[0]; // YYYY-MM-DD
  } catch (e) {
    return new Date().toISOString().split('T')[0]; // fallback to today
  }
};

const ReportsScreen = () => {
  const { language } = useContext(LanguageContext);
  const { currency } = useContext(CurrencyContext);
  const t = translations[language] || translations.en;
  const { accessibilityMode } = useAccessibility();

  const [budgetData, setBudgetData] = useState({ monthly: [], weekly: [], daily: [] });
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => { fetchBudgetData(selectedDate); }, [selectedDate]);

  const fetchBudgetData = async (date) => {
    try {
      const userId = await UserIDManager.getCurrentUserID();
      if (!userId) return;

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');

      const startOfWeek = new Date(date);
      startOfWeek.setDate(date.getDate() - date.getDay());
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);

      const monthResponse = await axios.get(`${API_CONFIG.BASE_URL}/api/reports/monthly?month=${month}&year=${year}&user_id=${userId}`);
      const weekResponse = await axios.get(`${API_CONFIG.BASE_URL}/api/reports/weekly?start_date=${startOfWeek.toISOString().split('T')[0]}&end_date=${endOfWeek.toISOString().split('T')[0]}&user_id=${userId}`);
      const dayResponse = await axios.get(`${API_CONFIG.BASE_URL}/api/reports/custom?start_date=${year}-${month}-${day}&end_date=${year}-${month}-${day}&user_id=${userId}`);

      const normalizeReport = (report) =>
        report.map(item => ({ ...item, date: formatDate(item.date || item.transaction_date || item.created_at) }));

      setBudgetData({
        monthly: normalizeReport(monthResponse.data.report || []),
        weekly: normalizeReport(weekResponse.data.report || []),
        daily: normalizeReport(dayResponse.data.report || []),
      });
    } catch (error) {
      console.error('Error fetching budget data:', error.response?.data || error.message);
    }
  };

  const generatePDF = async (title, data) => {
    if (isSharing) return;
    if (!data || data.length === 0) { alert(t.noData); return; }

    setIsSharing(true);
    const symbol = currency.symbol || '₨';
    const tableRows = data.map(item => `
      <tr>
        <td>${item.category || 'Unknown'}</td>
        <td>${item.type === 'income' ? symbol + (item.amount * (currency.rate || 1)).toFixed(2) : symbol + '0'}</td>
        <td>${item.type === 'expense' ? symbol + (item.amount * (currency.rate || 1)).toFixed(2) : symbol + '0'}</td>
        <td>${item.date}</td>
      </tr>`).join('');

    const htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: Arial; padding: 20px; text-align: center; }
            h1 { color: #333; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: center; }
            th { background-color: #f4f4f4; }
          </style>
        </head>
        <body>
          <h1>${title}</h1>
          <table>
            <tr>
              <th>Category</th>
              <th>${t.income} (${symbol})</th>
              <th>${t.expenses} (${symbol})</th>
              <th>Date</th>
            </tr>
            ${tableRows}
          </table>
        </body>
      </html>`;

    try {
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri);
      else alert('Sharing not available on this device.');
    } catch (error) { console.error('PDF Generation Error:', error); }
    finally { setIsSharing(false); }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={{ marginTop: 20, marginBottom: 30 }}>
        <Text style={styles.selectDateText}>{t.selectDate}</Text>
        <View style={styles.dateButton} onTouchStart={() => setShowPicker(true)}>
          <Text style={styles.dateText}>{selectedDate.toDateString()}</Text>
        </View>
      </View>

      {showPicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={(event, date) => { setShowPicker(false); if (date) setSelectedDate(date); }}
        />
      )}

      <BudgetCard title={t.monthlyBudget} data={budgetData.monthly} onDownload={() => generatePDF(t.monthlyBudget, budgetData.monthly)} currency={currency} t={t} accessibilityMode={accessibilityMode} />
      <BudgetCard title={t.weeklyBudget} data={budgetData.weekly} onDownload={() => generatePDF(t.weeklyBudget, budgetData.weekly)} currency={currency} t={t} accessibilityMode={accessibilityMode} />
      <BudgetCard title={t.dailyBudget} data={budgetData.daily} onDownload={() => generatePDF(t.dailyBudget, budgetData.daily)} currency={currency} t={t} accessibilityMode={accessibilityMode} />
    </ScrollView>
  );
};

const BudgetCard = ({ title, data, onDownload, currency, t, accessibilityMode }) => {
  const totalIncome = data.filter(i => i.type === 'income').reduce((sum, i) => sum + parseFloat(i.amount), 0) * (currency.rate || 1);
  const totalExpenses = data.filter(i => i.type === 'expense').reduce((sum, i) => sum + parseFloat(i.amount), 0) * (currency.rate || 1);
  const remaining = (totalIncome - totalExpenses).toFixed(2);
  const borderColor = totalExpenses > totalIncome ? 'red' : 'green';

  const handleSpeak = (text) => { if (accessibilityMode) Speech.speak(text); };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <View style={[styles.circle, { borderColor }]}>
        <Text style={styles.circleText}>{currency.symbol}{remaining}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label} onPress={() => handleSpeak(`${t.remaining}: ${currency.symbol}${remaining}`)}>{t.remaining}:</Text>
        <Text style={styles.value}>{currency.symbol}{remaining}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label} onPress={() => handleSpeak(`${t.income}: ${currency.symbol}${totalIncome.toFixed(2)}`)}>{t.income}:</Text>
        <Text style={styles.value}>{currency.symbol}{totalIncome.toFixed(2)}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label} onPress={() => handleSpeak(`${t.expenses}: ${currency.symbol}${totalExpenses.toFixed(2)}`)}>{t.expenses}:</Text>
        <Text style={styles.value}>{currency.symbol}{totalExpenses.toFixed(2)}</Text>
      </View>
      <View style={styles.downloadButtonContainer}>
        <Text style={styles.downloadText} onPress={() => { if (accessibilityMode) Speech.speak(t.downloadPDF); onDownload(); }}>{t.downloadPDF}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  selectDateText: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  dateButton: { backgroundColor: '#007bff', padding: 12, borderRadius: 5, alignItems: 'center' },
  dateText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 10, marginBottom: 20, borderWidth: 1, borderColor: '#ddd' },
  title: { fontSize: 18, fontWeight: 'bold', color: 'blue', marginBottom: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  label: { color: 'black', fontSize: 14 },
  value: { color: 'blue', fontSize: 14 },
  circle: { width: 90, height: 90, borderRadius: 45, borderWidth: 5, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginVertical: 15 },
  circleText: { color: 'black', fontSize: 18, fontWeight: 'bold' },
  downloadButtonContainer: { backgroundColor: '#007bff', padding: 12, borderRadius: 5, marginTop: 15, alignItems: 'center' },
  downloadText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
});

export default ReportsScreen;
