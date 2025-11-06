import React, { useEffect, useState, useCallback, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import { UserIDManager, API_CONFIG } from '../../utils/apiConfig';
import axios from 'axios';
import moment from 'moment';
import { PieChart } from 'react-native-chart-kit';
import { Menu, Provider } from 'react-native-paper';
import { Ionicons, Feather } from '@expo/vector-icons';
import Toast from 'react-native-root-toast';
import { useAccessibility } from './AccessibilityContext';  // accessibility context ka path check karo
import * as Speech from 'expo-speech';


import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';

import { CurrencyContext } from './CurrencyContext';
import { LanguageContext } from './LanguageContext';

const screenWidth = Dimensions.get('window').width;
const CATEGORY_COLORS = ['#f39c12', '#e74c3c', '#8e44ad', '#2ecc71', '#3498db', '#1abc9c', '#d35400', '#c0392b', '#9b59b6', '#27ae60'];

// (Translations and categoryTranslations objects remain same as your original)
// Translations for UI texts
const translations = {
  en: {
    totalBalance: 'Total Balance',
    income: 'Income',
    expense: 'Expense',
    budget: 'Budget',
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
    expenseBreakdown: 'Expense Breakdown',
    export: 'Export',
    settings: 'Settings',
    viewDetails: 'View Details',
    noExpenseData: 'No expense data',
    warningExpensesExceedIncome: 'Warning: Your expenses exceed your income!',
  },
  ur: {
    totalBalance: 'کل بیلنس',
    income: 'آمدنی',
    expense: 'اخراجات',
    budget: 'بجٹ',
    daily: 'روزانہ',
    weekly: 'ہفتہ وار',
    monthly: 'ماہانہ',
    expenseBreakdown: 'اخراجات کی تفصیل',
    export: 'برآمد کریں',
    settings: 'ترتیبات',
    viewDetails: 'تفصیلات دیکھیں',
    noExpenseData: 'کوئی اخراجات کا ڈیٹا نہیں',
    warningExpensesExceedIncome: 'خبردار: آپ کے اخراجات آمدنی سے زیادہ ہیں!',
  },
  ar: {
    totalBalance: 'الرصيد الكلي',
    income: 'الدخل',
    expense: 'المصروف',
    budget: 'الميزانية',
    daily: 'يومي',
    weekly: 'أسبوعي',
    monthly: 'شهري',
    expenseBreakdown: 'تفصيل المصروفات',
    export: 'تصدير',
    settings: 'الإعدادات',
    viewDetails: 'عرض التفاصيل',
    noExpenseData: 'لا توجد بيانات للمصروفات',
    warningExpensesExceedIncome: 'تحذير: مصروفاتك تتجاوز دخلك!',
  },
  fr: {
    totalBalance: 'Solde total',
    income: 'Revenu',
    expense: 'Dépense',
    budget: 'Budget',
    daily: 'Quotidien',
    weekly: 'Hebdomadaire',
    monthly: 'Mensuel',
    expenseBreakdown: 'Répartition des dépenses',
    export: 'Exporter',
    settings: 'Paramètres',
    viewDetails: 'Voir les détails',
    noExpenseData: "Pas de données de dépenses",
    warningExpensesExceedIncome: 'Attention : Vos dépenses dépassent vos revenus !',
  },
  es: {
    totalBalance: 'Saldo total',
    income: 'Ingresos',
    expense: 'Gastos',
    budget: 'Presupuesto',
    daily: 'Diario',
    weekly: 'Semanal',
    monthly: 'Mensual',
    expenseBreakdown: 'Desglose de gastos',
    export: 'Exportar',
    settings: 'Configuración',
    viewDetails: 'Ver detalles',
    noExpenseData: 'No hay datos de gastos',
    warningExpensesExceedIncome: '¡Advertencia: tus gastos superan tus ingresos!',
  },
};

// Category translations - add categories as needed
const categoryTranslations = {
  en: {
    Food: 'Food',
    Transport: 'Transport',
    Shopping: 'Shopping',
    Grocery: 'Grocery',
    FriendsOuting: 'Friends Outing',
    Travel: 'Travel',
    Entertainment: 'Entertainment',
    Utilities: 'Utilities',
    Beauty: 'Beauty',
    MobilePhone: 'Mobile Phone',
    Tax: 'Tax',
    Electronics: 'Electronics',
    Salary: 'Salary',
    Freelance: 'Freelance',
    Bonus: 'Bonus',
    Business: 'Business',
    Interest: 'Interest',
    RentalIncome: 'Rental Income',
    Dividends: 'Dividends',
    Savings: 'Savings',
    Loan: 'Loan',
    Pension: 'Pension',
    InsuranceClaim: 'Insurance Claim',
    Other: 'Other',
  },
  ur: {
    Food: 'خوراک',
    Transport: 'ٹرانسپورٹ',
    Shopping: 'خریداری',
    Grocery: 'کریانہ',
    FriendsOuting: 'دوستی کی محفل',
    Travel: 'سفر',
    Entertainment: 'تفریح',
    Utilities: 'یوٹیلیٹیز',
    Beauty: 'خوبصورتی',
    MobilePhone: 'موبائل فون',
    Tax: 'ٹیکس',
    Electronics: 'الیکٹرانکس',
    Salary: 'تنخواہ',
    Freelance: 'فری لانس',
    Bonus: 'بونس',
    Business: 'کاروبار',
    Interest: 'سود',
    RentalIncome: 'کرایہ آمدنی',
    Dividends: 'منافع',
    Savings: 'بچت',
    Loan: 'قرض',
    Pension: 'پنشن',
    InsuranceClaim: 'انشورنس کلیم',
    Other: 'دیگر',
  },
  ar: {
    Food: 'طعام',
    Transport: 'النقل',
    Shopping: 'التسوق',
    Grocery: 'البقالة',
    FriendsOuting: 'الخروج مع الأصدقاء',
    Travel: 'السفر',
    Entertainment: 'الترفيه',
    Utilities: 'المرافق',
    Beauty: 'الجمال',
    MobilePhone: 'الهاتف المحمول',
    Tax: 'الضرائب',
    Electronics: 'الإلكترونيات',
    Salary: 'الراتب',
    Freelance: 'عمل حر',
    Bonus: 'مكافأة',
    Business: 'الأعمال',
    Interest: 'الفائدة',
    RentalIncome: 'دخل الإيجار',
    Dividends: 'الأرباح',
    Savings: 'الادخار',
    Loan: 'قرض',
    Pension: 'المعاش',
    InsuranceClaim: 'مطالبة التأمين',
    Other: 'أخرى',
  },
  fr: {
    Food: 'Nourriture',
    Transport: 'Transport',
    Shopping: 'Shopping',
    Grocery: 'Épicerie',
    FriendsOuting: 'Sortie entre amis',
    Travel: 'Voyage',
    Entertainment: 'Divertissement',
    Utilities: 'Services publics',
    Beauty: 'Beauté',
    MobilePhone: 'Téléphone portable',
    Tax: 'Taxe',
    Electronics: 'Électronique',
    Salary: 'Salaire',
    Freelance: 'Freelance',
    Bonus: 'Prime',
    Business: 'Affaires',
    Interest: 'Intérêt',
    RentalIncome: 'Revenu locatif',
    Dividends: 'Dividendes',
    Savings: 'Économies',
    Loan: 'Prêt',
    Pension: 'Pension',
    InsuranceClaim: "Réclamation d'assurance",
    Other: 'Autre',
  },
  es: {
    Food: 'Comida',
    Transport: 'Transporte',
    Shopping: 'Compras',
    Grocery: 'Supermercado',
    FriendsOuting: 'Salida con amigos',
    Travel: 'Viaje',
    Entertainment: 'Entretenimiento',
    Utilities: 'Servicios',
    Beauty: 'Belleza',
    MobilePhone: 'Teléfono móvil',
    Tax: 'Impuesto',
    Electronics: 'Electrónica',
    Salary: 'Salario',
    Freelance: 'Freelance',
    Bonus: 'Bono',
    Business: 'Negocio',
    Interest: 'Interés',
    RentalIncome: 'Ingreso por alquiler',
    Dividends: 'Dividendos',
    Savings: 'Ahorros',
    Loan: 'Préstamo',
    Pension: 'Pensión',
    InsuranceClaim: 'Reclamo de seguro',
    Other: 'Otro',
  },
};

const DashboardScreen = () => {
  const { currency } = useContext(CurrencyContext);
  const { accessibilityMode } = useAccessibility();
  const { language } = useContext(LanguageContext);
  const t = translations[language] || translations.en;

  const navigation = useNavigation();

  // ✅ Use English keys internally
  const [selectedFilterKey, setSelectedFilterKey] = useState('Daily');
  const [transactions, setTransactions] = useState([]);
  const [menuVisible, setMenuVisible] = useState(false);
  const [categoryColorMap, setCategoryColorMap] = useState({});
  const [budgetTotal, setBudgetTotal] = useState(0);

  // Fetch transactions and budget on focus or filter change
  useFocusEffect(
    useCallback(() => {
      fetchTransactions();
      fetchBudget();
    }, [selectedFilterKey, language])
  );

  const speakOnPress = (text) => {
    if (accessibilityMode && language) {
      Speech.speak(text, { language: language });
    }
  };

  const fetchTransactions = async () => {
    try {
      const userId = await UserIDManager.getCurrentUserID();
      if (!userId) return;
      const res = await axios.get(`${API_CONFIG.BASE_URL}/transactions`, { params: { user_id: userId } });
      setTransactions(res.data);
      assignColors(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchBudget = async () => {
    try {
      const userId = await UserIDManager.getCurrentUserID();
      if (!userId) return;

      const today = moment().format('YYYY-MM-DD');
      let url = '';
      if (selectedFilterKey === 'Daily') url = `${API_CONFIG.BASE_URL}/api/budgets/data?filter=daily&userId=${userId}&date=${today}`;
      if (selectedFilterKey === 'Weekly') url = `${API_CONFIG.BASE_URL}/api/budgets/data?filter=weekly&userId=${userId}&startDate=${moment(today).startOf('isoWeek').format('YYYY-MM-DD')}&endDate=${moment(today).endOf('isoWeek').format('YYYY-MM-DD')}`;
      if (selectedFilterKey === 'Monthly') url = `${API_CONFIG.BASE_URL}/api/budgets/data?filter=monthly&userId=${userId}&startDate=${moment(today).startOf('month').format('YYYY-MM-DD')}&endDate=${moment(today).endOf('month').format('YYYY-MM-DD')}`;

      const res = await axios.get(url);
      const budgets = res.data.data || [];
      const total = budgets.reduce((sum, item) => sum + Number(item.amount || 0), 0);
      setBudgetTotal(total);
    } catch (err) { console.error(err); }
  };

  const assignColors = (txns) => {
    const uniqueCategories = Array.from(new Set(txns.map(t => t.category)));
    const colorMap = {};
    uniqueCategories.forEach((cat, idx) => colorMap[cat] = CATEGORY_COLORS[idx % CATEGORY_COLORS.length]);
    setCategoryColorMap(colorMap);
  };

  // Filtered transactions
  const getFilteredTransactions = () => {
    const now = moment();
    return transactions.filter((txn) => {
      const date = moment(txn.date);
      if (selectedFilterKey === 'Daily') return date.isSame(now, 'day');
      if (selectedFilterKey === 'Weekly') return date.isBetween(moment().startOf('isoWeek'), moment().endOf('isoWeek'), 'day', '[]');
      if (selectedFilterKey === 'Monthly') return date.isSame(now, 'month');
      return true;
    });
  };

  const getTotal = (type) => getFilteredTransactions().filter(t => t.type === type).reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

  const getExpenseBreakdown = () => {
    const expenses = getFilteredTransactions().filter(t => t.type === 'expense');
    const grouped = {};
    expenses.forEach(item => {
      const amount = parseFloat(item.amount) || 0;
      if (!grouped[item.category]) grouped[item.category] = { amount: 0, color: categoryColorMap[item.category] || '#ccc' };
      grouped[item.category].amount += amount;
    });
    return Object.entries(grouped).map(([name, { amount, color }]) => ({ name, amount, color, population: amount, legendFontColor: '#333', legendFontSize: 12 }));
  };

  const income = getTotal('income');
  const expense = getTotal('expense');
  const balance = income - expense;
  const pieChartData = getExpenseBreakdown();

  return (
    <Provider>
      <ScrollView style={styles.container}>
        {/* Header Cards */}
        <View style={styles.cardContainer}>
          {[{ label: t.totalBalance, value: balance }, { label: t.income, value: income }, { label: t.expense, value: expense }, { label: t.budget, value: budgetTotal }]
            .map((item, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.card}
                onPress={() => speakOnPress(`${item.label}: ${currency.symbol}${(item.value * currency.rate).toFixed(2)}`)}
              >
                <Text style={styles.label}>{item.label}</Text>
                <Text style={[styles.value, item.label === t.totalBalance && item.value < 0 ? { color: 'red', fontWeight: 'bold' } : null]}>
                  {currency.symbol} {(item.value * currency.rate).toFixed(2)}
                </Text>
              </TouchableOpacity>
            ))}
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterTabs}>
          {['Daily', 'Weekly', 'Monthly'].map((key) => (
            <TouchableOpacity
              key={key}
              onPress={() => { setSelectedFilterKey(key); speakOnPress(t[key.toLowerCase()]); }}
              style={[styles.filterTab, selectedFilterKey === key && styles.activeTab]}
            >
              <Text style={selectedFilterKey === key ? styles.activeText : styles.inactiveText}>{t[key.toLowerCase()]}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Pie Chart + Menu */}
        <View style={styles.expenseCard}>
          <View style={styles.cardHeader}>
            <TouchableOpacity onPress={() => speakOnPress(t.expenseBreakdown)}><Text style={styles.cardTitle}>{t.expenseBreakdown}</Text></TouchableOpacity>
            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              anchor={
                <TouchableOpacity onPress={() => setMenuVisible(true)}><Ionicons name="ellipsis-vertical" size={20} color="black" /></TouchableOpacity>
              }
            >
              <Menu.Item
                title={t[selectedFilterKey.toLowerCase()]}
                onPress={() => {
                  if (selectedFilterKey === 'Daily') navigation.navigate('DailySpendingInsights');
                  if (selectedFilterKey === 'Weekly') navigation.navigate('WeeklySpendingInsights');
                  if (selectedFilterKey === 'Monthly') navigation.navigate('MonthlySpendingInsights');
                  setMenuVisible(false);
                }}
              />
            </Menu>
          </View>

          {pieChartData.length > 0 ? (
            <PieChart
              data={pieChartData.map(item => ({
                ...item,
                onPress: () => speakOnPress(`${categoryTranslations[language]?.[item.name] || item.name}: ${currency.symbol}${item.amount.toFixed(2)}`)
              }))}
              width={screenWidth - 30}
              height={220}
              chartConfig={{ backgroundColor: '#fff', backgroundGradientFrom: '#fff', backgroundGradientTo: '#fff', color: (opacity = 1) => `rgba(52, 152, 219, ${opacity})` }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="80"
              hasLegend={false}
            />
          ) : (
            <TouchableOpacity onPress={() => speakOnPress(t.noExpenseData)}>
              <Text style={{ textAlign: 'center', marginTop: 20, color: '#999' }}>{t.noExpenseData}</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </Provider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8', padding: 15 },
  cardContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: '48%', backgroundColor: '#fff', borderRadius: 10, padding: 15, marginVertical: 8, shadowColor: '#000', shadowOpacity: 0.1, shadowOffset: { width: 0, height: 1 }, elevation: 3 },
  label: { fontSize: 14, color: '#555' },
  value: { fontSize: 18, fontWeight: 'bold', marginTop: 5 },
  filterTabs: { flexDirection: 'row', justifyContent: 'center', marginTop: 10 },
  filterTab: { paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, marginHorizontal: 8, backgroundColor: '#e0e0e0' },
  activeTab: { backgroundColor: '#007bff' },
  activeText: { color: '#fff', fontWeight: '600' },
  inactiveText: { color: '#555', fontWeight: '600' },
  expenseCard: { backgroundColor: '#fff', borderRadius: 12, padding: 15, marginTop: 20, shadowColor: '#000', shadowOpacity: 0.1, shadowOffset: { width: 0, height: 2 }, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#222' },
});

export default DashboardScreen;
