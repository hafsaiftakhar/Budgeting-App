import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Modal,
  Platform,
  Button,
  Alert,
} from 'react-native';
import Toast from 'react-native-toast-message';
import * as Speech from 'expo-speech';
import { LanguageContext } from './LanguageContext';
import { CurrencyContext } from './CurrencyContext';
import { useAccessibility } from './AccessibilityContext'; // Check your path
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';


import { API_CONFIG, UserIDManager } from '../../utils/apiConfig';
const API_URL = `${API_CONFIG.BASE_URL}/api`;


// Translation strings
const translations = {
  en: {
    myGoals: 'My Financial Goals',
    totalBalance: 'Total Balance',
    target: 'Target',
    saved: 'Saved',
    deadline: 'Deadline',
    goalAchieved: '🎉 Goal Achieved!',
    edit: 'Edit',
    delete: 'Delete',
    addToProgress: '➕ Add to Progress',
    createNewGoal: '+ Create New Goal',
    addEditGoal: 'Add/Edit Goal',
    goalName: 'Goal Name',
    targetAmount: 'Target Amount',
    currentProgress: 'Current Progress',
    deadlinePlaceholder: 'Deadline (e.g., 2025-12-31)',
    save: 'Save',
    cancel: 'Cancel',
    addToProgressTitle: 'Add to Progress',
    enterAmount: 'Enter amount to add',
    add: 'Add',
    pleaseFillAllFields: 'Please fill in all fields',
    invalidAmount: 'Invalid amount. Enter a valid amount.',
    insufficientBalance: 'Insufficient Balance. Not enough balance.',
    goalUpdated: 'Goal updated successfully.',
    newGoalAdded: 'New goal added successfully.',
    goalDeleted: 'Goal deleted.',
    editGoalButtonPressed: 'Edit goal button pressed.',
    deleteGoalButtonPressed: 'Delete goal button pressed.',
    addProgressButtonPressed: 'Add progress button pressed.',
    createGoalButtonPressed: 'Create new goal button pressed.',
    cancelled: 'Cancelled adding or editing goal.',
    cancelledProgress: 'Cancelled adding progress.',
    progressAdded: 'Progress added to goal.',
    congratulationsGoalAchieved: 'Congratulations! Goal achieved.',
  },
  ur: {
    myGoals: 'میرے مالی اہداف',
    totalBalance: 'کل بیلنس',
    target: 'ہدف',
    saved: 'محفوظ کیا گیا',
    deadline: 'آخری تاریخ',
    goalAchieved: '🎉 ہدف حاصل کر لیا!',
    edit: 'ترمیم کریں',
    delete: 'حذف کریں',
    addToProgress: '➕ ترقی میں اضافہ کریں',
    createNewGoal: '+ نیا ہدف بنائیں',
    addEditGoal: 'ہدف شامل/ترمیم کریں',
    goalName: 'ہدف کا نام',
    targetAmount: 'ہدف کی رقم',
    currentProgress: 'موجودہ پیش رفت',
    deadlinePlaceholder: 'آخری تاریخ (مثلاً، 2025-12-31)',
    save: 'محفوظ کریں',
    cancel: 'منسوخ کریں',
    addToProgressTitle: 'پیش رفت میں اضافہ کریں',
    enterAmount: 'شامل کرنے کی رقم درج کریں',
    add: 'شامل کریں',
    pleaseFillAllFields: 'براہ کرم تمام فیلڈز بھریں',
    invalidAmount: 'غلط رقم۔ درست رقم درج کریں۔',
    insufficientBalance: 'بیلنس ناکافی ہے۔ کافی بیلنس نہیں ہے۔',
    goalUpdated: 'ہدف کامیابی سے اپ ڈیٹ ہو گیا۔',
    newGoalAdded: 'نیا ہدف کامیابی سے شامل ہو گیا۔',
    goalDeleted: 'ہدف حذف کر دیا گیا۔',
    editGoalButtonPressed: 'ہدف ترمیم کے بٹن پر کلک کیا گیا۔',
    deleteGoalButtonPressed: 'ہدف حذف کرنے کے بٹن پر کلک کیا گیا۔',
    addProgressButtonPressed: 'پیش رفت میں اضافہ کے بٹن پر کلک کیا گیا۔',
    createGoalButtonPressed: 'نیا ہدف بنانے کے بٹن پر کلک کیا گیا۔',
    cancelled: 'ہدف شامل یا ترمیم کرنا منسوخ کر دیا گیا۔',
    cancelledProgress: 'پیش رفت شامل کرنا منسوخ کر دیا گیا۔',
    progressAdded: 'ہدف میں پیش رفت شامل کی گئی۔',
    congratulationsGoalAchieved: 'مبارک ہو! ہدف حاصل ہو گیا۔',
  },
  ar: {
    myGoals: 'أهدافي المالية',
    totalBalance: 'الرصيد الكلي',
    target: 'الهدف',
    saved: 'المحفوظ',
    deadline: 'الموعد النهائي',
    goalAchieved: '🎉 تم تحقيق الهدف!',
    edit: 'تعديل',
    delete: 'حذف',
    addToProgress: '➕ إضافة إلى التقدم',
    createNewGoal: '+ إنشاء هدف جديد',
    addEditGoal: 'إضافة/تعديل هدف',
    goalName: 'اسم الهدف',
    targetAmount: 'المبلغ المستهدف',
    currentProgress: 'التقدم الحالي',
    deadlinePlaceholder: 'الموعد النهائي (مثال: 2025-12-31)',
    save: 'حفظ',
    cancel: 'إلغاء',
    addToProgressTitle: 'إضافة إلى التقدم',
    enterAmount: 'أدخل المبلغ المراد إضافته',
    add: 'إضافة',
    pleaseFillAllFields: 'يرجى ملء جميع الحقول',
    invalidAmount: 'مبلغ غير صالح. يرجى إدخال مبلغ صحيح.',
    insufficientBalance: 'الرصيد غير كافٍ. الرصيد غير كافٍ.',
    goalUpdated: 'تم تحديث الهدف بنجاح.',
    newGoalAdded: 'تم إضافة هدف جديد بنجاح.',
    goalDeleted: 'تم حذف الهدف.',
    editGoalButtonPressed: 'تم الضغط على زر تعديل الهدف.',
    deleteGoalButtonPressed: 'تم الضغط على زر حذف الهدف.',
    addProgressButtonPressed: 'تم الضغط على زر إضافة التقدم.',
    createGoalButtonPressed: 'تم الضغط على زر إنشاء هدف جديد.',
    cancelled: 'تم إلغاء إضافة أو تعديل الهدف.',
    cancelledProgress: 'تم إلغاء إضافة التقدم.',
    progressAdded: 'تم إضافة التقدم إلى الهدف.',
    congratulationsGoalAchieved: 'تهانينا! تم تحقيق الهدف.',
  },
  fr: {
    myGoals: 'Mes objectifs financiers',
    totalBalance: 'Solde total',
    target: 'Objectif',
    saved: 'Économisé',
    deadline: 'Date limite',
    goalAchieved: '🎉 Objectif atteint !',
    edit: 'Modifier',
    delete: 'Supprimer',
    addToProgress: '➕ Ajouter à la progression',
    createNewGoal: '+ Créer un nouvel objectif',
    addEditGoal: 'Ajouter/Modifier un objectif',
    goalName: "Nom de l'objectif",
    targetAmount: 'Montant cible',
    currentProgress: 'Progression actuelle',
    deadlinePlaceholder: 'Date limite (ex. : 2025-12-31)',
    save: 'Enregistrer',
    cancel: 'Annuler',
    addToProgressTitle: 'Ajouter à la progression',
    enterAmount: 'Entrez le montant à ajouter',
    add: 'Ajouter',
    pleaseFillAllFields: 'Veuillez remplir tous les champs',
    invalidAmount: 'Montant invalide. Entrez un montant valide.',
    insufficientBalance: 'Solde insuffisant. Solde insuffisant.',
    goalUpdated: 'Objectif mis à jour avec succès.',
    newGoalAdded: 'Nouvel objectif ajouté avec succès.',
    goalDeleted: 'Objectif supprimé.',
    editGoalButtonPressed: "Bouton de modification d'objectif pressé.",
    deleteGoalButtonPressed: "Bouton de suppression d'objectif pressé.",
    addProgressButtonPressed: "Bouton d'ajout de progression pressé.",
    createGoalButtonPressed: 'Bouton de création de nouvel objectif pressé.',
    cancelled: "Ajout ou modification de l'objectif annulé.",
    cancelledProgress: 'Ajout de la progression annulé.',
    progressAdded: "Progression ajoutée à l'objectif.",
    congratulationsGoalAchieved: 'Félicitations ! Objectif atteint.',
  },
  es: {
    myGoals: 'Mis metas financieras',
    totalBalance: 'Balance total',
    target: 'Objetivo',
    saved: 'Guardado',
    deadline: 'Fecha límite',
    goalAchieved: '🎉 ¡Meta alcanzada!',
    edit: 'Editar',
    delete: 'Eliminar',
    addToProgress: '➕ Agregar al progreso',
    createNewGoal: '+ Crear nueva meta',
    addEditGoal: 'Agregar/Editar meta',
    goalName: 'Nombre de la meta',
    targetAmount: 'Monto objetivo',
    currentProgress: 'Progreso actual',
    deadlinePlaceholder: 'Fecha límite (ej.: 2025-12-31)',
    save: 'Guardar',
    cancel: 'Cancelar',
    addToProgressTitle: 'Agregar al progreso',
    enterAmount: 'Ingrese el monto a agregar',
    add: 'Agregar',
    pleaseFillAllFields: 'Por favor complete todos los campos',
    invalidAmount: 'Monto inválido. Ingrese un monto válido.',
    insufficientBalance: 'Saldo insuficiente. Saldo insuficiente.',
    goalUpdated: 'Meta actualizada con éxito.',
    newGoalAdded: 'Nueva meta agregada con éxito.',
    goalDeleted: 'Meta eliminada.',
    editGoalButtonPressed: 'Botón de editar meta presionado.',
    deleteGoalButtonPressed: 'Botón de eliminar meta presionado.',
    addProgressButtonPressed: 'Botón de agregar progreso presionado.',
    createGoalButtonPressed: 'Botón de crear nueva meta presionado.',
    cancelled: 'Cancelado agregar o editar meta.',
    cancelledProgress: 'Cancelado agregar progreso.',
    progressAdded: 'Progreso agregado a la meta.',
    congratulationsGoalAchieved: '¡Felicidades! Meta alcanzada.',
  },
};



const GoalScreen = () => {
  const { language } = useContext(LanguageContext);
  const { currency } = useContext(CurrencyContext);
  const { accessibilityMode } = useAccessibility();
  const t = translations[language] || translations.en;

  const [goals, setGoals] = useState([]);
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentProgress, setCurrentProgress] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [deadline, setDeadline] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);

  const [totalBalance, setTotalBalance] = useState(0);
  const [addProgressModalVisible, setAddProgressModalVisible] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState(null);
  const [progressAmount, setProgressAmount] = useState('');

  const fetchTotalBalance = async (totalProgress = 0) => {
    try {
      const userId = await UserIDManager.getCurrentUserID();
      if (!userId) return;
      const response = await fetch(`${API_CONFIG.BASE_URL}/transactions?user_id=${userId}`);
      const transactions = await response.json();
      if (!Array.isArray(transactions)) return;

      let totalIncome = 0;
      let totalExpense = 0;
      const currentMonth = new Date().toISOString().slice(0, 7);
      transactions
        .filter((item) => item.date.startsWith(currentMonth))
        .forEach((item) => {
          const amount = parseFloat(item.amount) || 0;
          if (item.type?.toLowerCase() === 'income') totalIncome += amount;
          else if (item.type?.toLowerCase() === 'expense') totalExpense += amount;
        });

      setTotalBalance(totalIncome - totalExpense - totalProgress);
    } catch (err) {
      console.error(err);
      setTotalBalance(0);
    }
  };

  const fetchGoals = async () => {
    try {
      const userId = await UserIDManager.getCurrentUserID();
      if (!userId) return;

      const res = await fetch(`${API_URL}/goals?user_id=${userId}`);
      const data = await res.json();
      setGoals(data);

      const totalProgress = data.reduce((sum, goal) => sum + (goal.currentProgress || 0), 0);
      fetchTotalBalance(totalProgress);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const speak = (text) => {
    if (accessibilityMode) Speech.speak(text, { language: language === 'ur' ? 'ur-PK' : 'en-US' });
  };

  const resetForm = () => {
    setGoalName('');
    setTargetAmount('');
    setCurrentProgress('');
    setDeadline(new Date());
    setModalVisible(false);
    setEditingGoal(null);
  };

  const addGoal = async () => {
    if (!goalName || !targetAmount || !currentProgress || !deadline) {
      Alert.alert(t.pleaseFillAllFields);
      return;
    }

    const target = parseFloat(targetAmount);
    const current = parseFloat(currentProgress);
    const achieved = current >= target;

    try {
      const userId = await UserIDManager.getCurrentUserID();
      if (!userId) return;

      const goalData = {
        name: goalName,
        targetAmount: target,
        currentProgress: current,
        deadline: deadline.toISOString().slice(0, 10),
        achieved,
        user_id: userId
      };

      const res = editingGoal
        ? await fetch(`${API_URL}/goals/${editingGoal.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(goalData) })
        : await fetch(`${API_URL}/goals`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(goalData) });

      const savedGoal = await res.json();
      setGoals(editingGoal ? goals.map((g) => (g.id === savedGoal.id ? savedGoal : g)) : [...goals, savedGoal]);
      speak(editingGoal ? t.goalUpdated : t.newGoalAdded);
      resetForm();
      fetchGoals();
    } catch (err) {
      console.error(err);
      Toast.show({ type: 'error', text1: 'Failed to save goal.' });
    }
  };
  const editGoal = (goal) => {
    console.log('Editing goal:', goal);

    setEditingGoal(goal);
    setGoalName(goal.name || '');
    setTargetAmount(goal.targetAmount?.toString() || '');
    setCurrentProgress(goal.currentProgress?.toString() || '');

    // Safe date parsing
    const parsedDeadline = goal.deadline ? new Date(goal.deadline) : new Date();
    if (isNaN(parsedDeadline.getTime())) {
      // fallback if the date is invalid
      setDeadline(new Date());
    } else {
      setDeadline(parsedDeadline);
    }

    setModalVisible(true);
    speak(t.editGoalButtonPressed);
  };



  const deleteGoal = async (goalId) => {
    try {
      const userId = await UserIDManager.getCurrentUserID();
      if (!userId) return;
      await fetch(`${API_URL}/goals/${goalId}?user_id=${userId}`, { method: 'DELETE' });
      setGoals(goals.filter((g) => g.id !== goalId));
      speak(t.goalDeleted);
      fetchGoals();
    } catch (err) {
      console.error(err);
      Toast.show({ type: 'error', text1: 'Failed to delete goal.' });
    }
  };

  const updateGoalProgress = async (goalId, amountToAdd) => {
    const parsedAmount = parseFloat(amountToAdd);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return Toast.show({ type: 'error', text1: t.invalidAmount });
    if (parsedAmount > totalBalance) return Toast.show({ type: 'error', text1: t.insufficientBalance });

    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return Toast.show({ type: 'error', text1: 'Goal not found' });

    const newProgress = goal.currentProgress + parsedAmount;
    const achieved = newProgress >= goal.targetAmount;

    try {
      const userId = await UserIDManager.getCurrentUserID();
      if (!userId) return;

      const updatedGoalData = { ...goal, currentProgress: newProgress, achieved, user_id: userId };
      const res = await fetch(`${API_URL}/goals/${goalId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedGoalData) });
      const updatedGoal = await res.json();

      setGoals(goals.map((g) => (g.id === goalId ? updatedGoal : g)));
      setAddProgressModalVisible(false);
      setProgressAmount('');
      speak(achieved ? t.congratulationsGoalAchieved : t.progressAdded);
      setTotalBalance((prev) => prev - parsedAmount);
    } catch (err) {
      console.error(err);
      Toast.show({ type: 'error', text1: 'Failed to update goal progress.' });
    }
  };

  const onChangeDeadline = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) setDeadline(selectedDate);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>{t.myGoals}</Text>

      <Text style={[styles.balance, totalBalance < 0 && styles.overBudget]}>
        {t.totalBalance}: {currency.symbol}{(Math.abs(totalBalance * currency.rate)).toFixed(2)}
      </Text>
      {totalBalance < 0 && <Text style={styles.overBudget}>Over Budget</Text>}

      <FlatList
        data={goals}
        renderItem={({ item }) => (
          <View style={styles.goalCard}>

            <Text>{t.target}: {currency.symbol}{(item.targetAmount * currency.rate).toFixed(2)}</Text>
            <Text>{t.saved}: {currency.symbol}{(item.currentProgress * currency.rate).toFixed(2)}</Text>
            <Text>{t.deadline}: {item.deadline}</Text>
            {item.achieved && <Text style={styles.achievedText}>{t.goalAchieved}</Text>}

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.editButton} onPress={() => editGoal(item)}>
                <Text style={styles.buttonText}>{t.edit}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteButton} onPress={() => deleteGoal(item.id)}>
                <Text style={styles.buttonText}>{t.delete}</Text>
              </TouchableOpacity>
            </View>

            {!item.achieved && (
              <TouchableOpacity style={styles.addProgressButton} onPress={() => { setSelectedGoalId(item.id); setAddProgressModalVisible(true); speak(t.addProgressButtonPressed); }}>
                <Text style={styles.buttonText}>{t.addToProgress}</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        keyExtractor={(item) => item.id.toString()}
      />

      {/* Add/Edit Goal Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{t.addEditGoal}</Text>
            <TextInput
              placeholder={t.goalName}
              style={styles.input}
              value={goalName}
              onChangeText={setGoalName}
              accessible={accessibilityMode}
              accessibilityLabel={t.goalName}
            />
            <TextInput
              placeholder={t.targetAmount}
              style={styles.input}
              value={targetAmount}
              onChangeText={setTargetAmount}
              keyboardType="numeric"
              accessible={accessibilityMode}
              accessibilityLabel={t.targetAmount}
            />
            <TextInput
              placeholder={t.currentProgress}
              style={styles.input}
              value={currentProgress}
              onChangeText={setCurrentProgress}
              keyboardType="numeric"
              accessible={accessibilityMode}
              accessibilityLabel={t.currentProgress}
            />

            {/* Deadline Input */}
            <TouchableOpacity
              style={[styles.input, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7} // ensure touch registers
            >
              <Text style={{ color: deadline ? '#000' : '#999' }}>
                {deadline ? deadline.toISOString().slice(0, 10) : t.deadlinePlaceholder}
              </Text>
              <Ionicons name="calendar-outline" size={24} color="#555" />
            </TouchableOpacity>

            {/* DateTimePicker */}
            {showDatePicker && (
              <DateTimePicker
                value={deadline || new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, selectedDate) => {
                  if (Platform.OS === 'android') setShowDatePicker(false); // close picker on Android
                  if (selectedDate) setDeadline(selectedDate);
                }}
              />
            )}







            <View style={styles.modalButtonRow}>
              <Button title={t.save} onPress={addGoal} accessibilityLabel={t.save} />
              <Button title={t.cancel} color="red" onPress={() => { resetForm(); speak(t.cancelled); }} accessibilityLabel={t.cancel} />
            </View>
          </View>
        </View >
      </Modal >

      {/* Add Progress Modal */}
      < Modal visible={addProgressModalVisible} animationType="slide" transparent={true} >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{t.addToProgressTitle}</Text>
            <TextInput placeholder={t.enterAmount} style={styles.input} value={progressAmount} onChangeText={setProgressAmount} keyboardType="numeric" accessible={accessibilityMode} accessibilityLabel={t.enterAmount} />
            <View style={styles.modalButtonRow}>
              <Button title={t.add} onPress={() => updateGoalProgress(selectedGoalId, progressAmount)} accessibilityLabel={t.add} />
              <Button title={t.cancel} color="red" onPress={() => { setAddProgressModalVisible(false); setProgressAmount(''); speak(t.cancelledProgress); }} accessibilityLabel={t.cancel} />
            </View>
          </View>
        </View>
      </Modal >

      <TouchableOpacity style={styles.createGoalButton} onPress={() => { setModalVisible(true); speak(t.createGoalButtonPressed); }}>
        <Text style={styles.createGoalButtonText}>{t.createNewGoal}</Text>
      </TouchableOpacity>

      <Toast />
    </View >
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f0f4f7' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  balance: { fontSize: 18, marginBottom: 12, textAlign: 'center' },
  overBudget: { color: 'red', fontWeight: 'bold' },
  goalCard: { backgroundColor: '#fff', padding: 12, marginBottom: 12, borderRadius: 10, elevation: 2 },
  goalName: { fontSize: 20, fontWeight: 'bold' },
  achievedText: { fontSize: 16, color: 'green', marginVertical: 8, fontWeight: 'bold' },
  buttonRow: { flexDirection: 'row', marginTop: 10, justifyContent: 'space-between' },
  editButton: { backgroundColor: '#2196F3', padding: 10, borderRadius: 8, flex: 1, marginRight: 5 },
  deleteButton: { backgroundColor: '#f44336', padding: 10, borderRadius: 8, flex: 1, marginLeft: 5 },
  addProgressButton: { backgroundColor: '#4CAF50', padding: 10, borderRadius: 8, marginTop: 10 },

  deadlineInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginVertical: 8,
  },
  buttonText: { color: '#fff', fontWeight: 'bold', textAlign: 'center' },
  createGoalButton: { backgroundColor: '#1e90ff', padding: 14, borderRadius: 8, position: 'absolute', bottom: 20, right: 20 },
  createGoalButtonText: { color: '#fff', fontWeight: 'bold' },
  modalBackground: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContainer: { backgroundColor: '#fff', padding: 20, borderRadius: 10 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginVertical: 8 },
  modalButtonRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 12 },
});

export default GoalScreen;   