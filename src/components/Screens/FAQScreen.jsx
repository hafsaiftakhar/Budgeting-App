import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
  TextInput,
  Modal,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import * as Speech from "expo-speech";
import SpeakOnPress from "./SpeakOnPress";
import { UserIDManager } from "../../utils/apiConfig";
import { LanguageContext } from "./LanguageContext";
import { useAccessibility } from "./AccessibilityContext";

// FAQ translations
const translations = {
  en: {
    heading: "Frequently Asked Questions",
    description:
      "With Budget Breeze, we expect your day's start with better and happier experiences than yesterday. We got you covered for your concerns and issues.",
    stillStuck: "Still Stuck? Help us identify your problem",
    sendUsMessage: "Send Us Message",
    modalTitle: "Send Us a Message",
    placeholder: "Write your message here...",
    send: "Send",
    cancel: "Cancel",
    enterMessage: "Please enter your message before sending.",
    thankYou: "Thank you! Your message has been sent.",
    error: "An error occurred. Please try again later.",
  },
  ur: {
    heading: "اکثر پوچھے گئے سوالات",
    description:
      "Budget Breeze کے ساتھ، ہم توقع کرتے ہیں کہ آپ کا دن گزشتہ دن سے بہتر اور خوشگوار تجربات کے ساتھ شروع ہوگا۔ ہم آپ کے مسائل کا حل فراہم کرتے ہیں۔",
    stillStuck: "اب بھی الجھن؟ ہمیں آپ کے مسئلے کی نشاندہی کرنے میں مدد کریں",
    sendUsMessage: "ہمیں پیغام بھیجیں",
    modalTitle: "ہمیں پیغام بھیجیں",
    placeholder: "اپنا پیغام یہاں لکھیں...",
    send: "بھیجیں",
    cancel: "منسوخ کریں",
    enterMessage: "براہ کرم بھیجنے سے پہلے اپنا پیغام درج کریں۔",
    thankYou: "شکریہ! آپ کا پیغام بھیج دیا گیا ہے۔",
    error: "ایک خرابی پیش آگئی۔ براہ کرم بعد میں دوبارہ کوشش کریں۔",
  },
  ar: {
    heading: "الأسئلة الشائعة",
    description:
      "مع Budget Breeze، نتوقع أن يبدأ يومك بتجارب أفضل وأسعد من الأمس. نحن هنا لمساعدتك في أي مشكلة.",
    stillStuck: "لا تزال تواجه مشكلة؟ ساعدنا في تحديد مشكلتك",
    sendUsMessage: "أرسل لنا رسالة",
    modalTitle: "أرسل لنا رسالة",
    placeholder: "اكتب رسالتك هنا...",
    send: "إرسال",
    cancel: "إلغاء",
    enterMessage: "يرجى إدخال رسالتك قبل الإرسال.",
    thankYou: "شكراً لك! تم إرسال رسالتك.",
    error: "حدث خطأ. الرجاء المحاولة لاحقاً.",
  },
};

const faqsData = [
  {
    id: "1",
    question: {
      en: "How do I set a new financial goal?",
      ur: "نیا مالی ہدف کیسے مقرر کریں؟",
      ar: "كيف أضع هدفًا ماليًا جديدًا؟",
      fr: "Comment définir un nouvel objectif financier ?",
      es: "¿Cómo establezco un nuevo objetivo financiero?",
    },
    answer: {
      en: "Go to the Goals section, tap on 'Add Goal', enter your target amount and deadline, then save to track your progress.",
      ur: "Goals سیکشن میں جائیں، 'Add Goal' پر ٹیپ کریں، ہدف کی رقم اور آخری تاریخ درج کریں، پھر محفوظ کریں۔",
      ar: "اذهب إلى قسم الأهداف، اضغط على 'إضافة هدف'، أدخل المبلغ والموعد النهائي، ثم احفظ لتتبع تقدمك.",
      fr: "Allez dans la section Objectifs, appuyez sur 'Ajouter un objectif', saisissez le montant cible et la date limite, puis enregistrez pour suivre vos progrès.",
      es: "Ve a la sección de Objetivos, toca 'Agregar objetivo', ingresa la cantidad objetivo y la fecha límite, luego guarda para seguir tu progreso.",
    },
  },
  {
    id: "2",
    question: {
      en: "How can I change the app's currency?",
      ur: "ایپ کی کرنسی کیسے تبدیل کریں؟",
      ar: "كيف يمكنني تغيير عملة التطبيق؟",
      fr: "Comment puis-je changer la devise de l'application ?",
      es: "¿Cómo puedo cambiar la moneda de la aplicación?",
    },
    answer: {
      en: "Navigate to Currency Change in the More Settings menu and select your preferred currency to update all amounts accordingly.",
      ur: "More Settings میں Currency Change پر جائیں اور اپنی پسند کی کرنسی منتخب کریں۔",
      ar: "انتقل إلى تغيير العملة في قائمة الإعدادات الإضافية واختر العملة المفضلة لديك لتحديث جميع المبالغ.",
      fr: "Allez dans Changement de devise dans le menu Paramètres supplémentaires et sélectionnez votre devise préférée pour mettre à jour tous les montants.",
      es: "Ve a Cambio de moneda en el menú Más configuraciones y selecciona tu moneda preferida para actualizar todos los montos.",
    },
  },
  {
    id: "3",
    question: {
      en: "What information does the Dashboard show?",
      ur: "ڈیش بورڈ کون سی معلومات دکھاتا ہے؟",
      ar: "ما المعلومات التي يعرضها لوحة التحكم؟",
      fr: "Quelles informations le tableau de bord affiche-t-il ?",
      es: "¿Qué información muestra el tablero?",
    },
    answer: {
      en: "The Dashboard provides a summary of your total income, expenses, remaining budget, and visual graphs of your spending habits.",
      ur: "Dashboard آپ کی کل آمدنی، اخراجات، باقی بجٹ، اور اخراجات کے گراف دکھاتا ہے۔",
      ar: "توفر لوحة التحكم ملخصًا لإجمالي الدخل والنفقات والميزانية المتبقية، بالإضافة إلى الرسوم البيانية لعادات الإنفاق.",
      fr: "Le tableau de bord fournit un résumé de vos revenus totaux, dépenses, budget restant et graphiques visuels de vos habitudes de dépenses.",
      es: "El tablero proporciona un resumen de tus ingresos totales, gastos, presupuesto restante y gráficos visuales de tus hábitos de gasto.",
    },
  },
  {
    id: "4",
    question: {
      en: "How do I add or edit transactions?",
      ur: "ٹرانزیکشنز کیسے شامل یا ترمیم کریں؟",
      ar: "كيف أقوم بإضافة أو تعديل المعاملات؟",
      fr: "Comment ajouter ou modifier des transactions ?",
      es: "¿Cómo agrego o edito transacciones?",
    },
    answer: {
      en: "Use the Transactions screen to add, edit, or delete expenses and income entries with categories and dates.",
      ur: "Transactions اسکرین استعمال کریں تاکہ اخراجات اور آمدنی کے اندراجات شامل، ترمیم یا حذف کریں۔",
      ar: "استخدم شاشة المعاملات لإضافة أو تعديل أو حذف النفقات والإيرادات مع التصنيفات والتواريخ.",
      fr: "Utilisez l'écran Transactions pour ajouter, modifier ou supprimer des entrées de dépenses et de revenus avec des catégories et des dates.",
      es: "Usa la pantalla de Transacciones para agregar, editar o eliminar gastos e ingresos con categorías y fechas.",
    },
  },
  {
    id: "5",
    question: {
      en: "How do I change my account password?",
      ur: "اپنا اکاؤنٹ پاسورڈ کیسے تبدیل کریں؟",
      ar: "كيف أغير كلمة مرور حسابي؟",
      fr: "Comment changer le mot de passe de mon compte ?",
      es: "¿Cómo cambio la contraseña de mi cuenta?",
    },
    answer: {
      en: "Go to Change Password in your profile settings, enter your current password, then set and confirm your new password.",
      ur: "Profile Settings میں Change Password پر جائیں، موجودہ پاسورڈ درج کریں، پھر نیا پاسورڈ سیٹ کریں۔",
      ar: "اذهب إلى تغيير كلمة المرور في إعدادات الملف الشخصي، أدخل كلمة المرور الحالية، ثم قم بتعيين وتأكيد كلمة المرور الجديدة.",
      fr: "Allez dans Changer le mot de passe dans les paramètres du profil, entrez votre mot de passe actuel, puis définissez et confirmez le nouveau mot de passe.",
      es: "Ve a Cambiar contraseña en la configuración de tu perfil, ingresa tu contraseña actual, luego establece y confirma tu nueva contraseña.",
    },
  },
  {
    id: "6",
    question: {
      en: "How can I enable accessibility features?",
      ur: "Accessibility فیچرز کیسے فعال کریں؟",
      ar: "كيف يمكنني تمكين ميزات الوصول؟",
      fr: "Comment activer les fonctionnalités d'accessibilité ?",
      es: "¿Cómo puedo habilitar las funciones de accesibilidad?",
    },
    answer: {
      en: "In Accessibility settings, you can enable voice assistance, large text, and high contrast modes to make the app easier to use.",
      ur: "Accessibility Settings میں Voice Assistance، Large Text، اور High Contrast فعال کریں تاکہ ایپ آسانی سے استعمال ہو۔",
      ar: "في إعدادات الوصول، يمكنك تمكين المساعدة الصوتية والنصوص الكبيرة ووضع التباين العالي لتسهيل استخدام التطبيق.",
      fr: "Dans les paramètres d'accessibilité, vous pouvez activer l'assistance vocale, le texte en grand format et les modes à contraste élevé pour faciliter l'utilisation de l'application.",
      es: "En la configuración de accesibilidad, puedes habilitar asistencia por voz, texto grande y modos de alto contraste para facilitar el uso de la aplicación.",
    },
  },
  {
    id: "7",
    question: {
      en: "Can I switch app language?",
      ur: "کیا میں ایپ کی زبان تبدیل کر سکتا ہوں؟",
      ar: "هل يمكنني تغيير لغة التطبيق؟",
      fr: "Puis-je changer la langue de l'application ?",
      es: "¿Puedo cambiar el idioma de la aplicación?",
    },
    answer: {
      en: "Yes, visit the Language settings in the General section to select your preferred app language.",
      ur: "ہاں، General سیکشن میں Language Settings پر جائیں اور اپنی پسند کی زبان منتخب کریں۔",
      ar: "نعم، قم بزيارة إعدادات اللغة في قسم عام لاختيار لغة التطبيق المفضلة لديك.",
      fr: "Oui, allez dans les paramètres de langue dans la section générale pour sélectionner votre langue préférée.",
      es: "Sí, visita la configuración de idioma en la sección General para seleccionar tu idioma preferido.",
    },
  },
  {
    id: "8",
    question: {
      en: "How do notifications work in the app?",
      ur: "ایپ میں Notifications کیسے کام کرتے ہیں؟",
      ar: "كيف تعمل الإشعارات في التطبيق؟",
      fr: "Comment fonctionnent les notifications dans l'application ?",
      es: "¿Cómo funcionan las notificaciones en la aplicación?",
    },
    answer: {
      en: "Enable notifications in the Notification Settings to receive reminders and alerts about your budgets and goals.",
      ur: "Notification Settings میں Notifications فعال کریں تاکہ آپ کو یاد دہانیاں اور Alerts ملیں۔",
      ar: "قم بتمكين الإشعارات في إعدادات الإشعارات لتلقي التذكيرات والتنبيهات حول الميزانيات والأهداف.",
      fr: "Activez les notifications dans les paramètres de notification pour recevoir des rappels et alertes concernant vos budgets et objectifs.",
      es: "Habilita las notificaciones en la Configuración de notificaciones para recibir recordatorios y alertas sobre tus presupuestos y objetivos.",
    },
  },
  {
    id: "9",
    question: {
      en: "Is my data saved locally or online?",
      ur: "کیا میرا ڈیٹا لوکل یا آن لائن محفوظ ہے؟",
      ar: "هل يتم حفظ بياناتي محليًا أم على الإنترنت؟",
      fr: "Mes données sont-elles sauvegardées localement ou en ligne ?",
      es: "¿Mis datos se guardan localmente o en línea?",
    },
    answer: {
      en: "Your data is saved locally on your device to ensure privacy and offline access.",
      ur: "آپ کا ڈیٹا آپ کے ڈیوائس پر محفوظ ہوتا ہے تاکہ پرائیویسی اور آف لائن رسائی یقینی ہو۔",
      ar: "يتم حفظ بياناتك محليًا على جهازك لضمان الخصوصية والوصول دون اتصال.",
      fr: "Vos données sont sauvegardées localement sur votre appareil pour garantir la confidentialité et l'accès hors ligne.",
      es: "Tus datos se guardan localmente en tu dispositivo para garantizar privacidad y acceso sin conexión.",
    },
  },
  {
    id: "10",
    question: {
      en: "How do I contact support if I face issues?",
      ur: "اگر مسائل پیش آئیں تو Support سے کیسے رابطہ کریں؟",
      ar: "كيف يمكنني الاتصال بالدعم إذا واجهت مشاكل؟",
      fr: "Comment contacter le support si je rencontre des problèmes ?",
      es: "¿Cómo contacto al soporte si tengo problemas?",
    },
    answer: {
      en: "Use the 'Send Us Message' button below this FAQ to reach our support team for help.",
      ur: "اس FAQ کے نیچے 'ہمیں پیغام بھیجیں' بٹن استعمال کریں تاکہ آپ ہماری سپورٹ ٹیم سے رابطہ کر سکیں۔",
      ar: "استخدم زر 'أرسل لنا رسالة' أسفل هذا القسم للوصول إلى فريق الدعم لدينا للحصول على المساعدة.",
      fr: "Utilisez le bouton 'Envoyez-nous un message' ci-dessous pour contacter notre équipe de support pour obtenir de l'aide.",
      es: "Usa el botón 'Envíanos un mensaje' debajo de este FAQ para contactar a nuestro equipo de soporte para ayuda.",
    },
  },
];



const FAQItem = ({ item, expanded, onToggle, language, accessibilityMode }) => (
  <View>
    <SpeakOnPress onPress={() => expanded && accessibilityMode && Speech.speak(item.answer[language])}>
      <TouchableOpacity style={styles.questionRow} onPress={onToggle}>
        <Text style={styles.questionText}>{item.question[language]}</Text>
        <Icon name={expanded ? "minus" : "plus"} size={24} color="#2a7ded" />
      </TouchableOpacity>
    </SpeakOnPress>
    {expanded && <Text style={styles.answerText}>{item.answer[language]}</Text>}
    <View style={styles.divider} />
  </View>
);

const FAQScreen = () => {
  const [expandedId, setExpandedId] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [message, setMessage] = useState("");

  const { language } = useContext(LanguageContext);
  const { accessibilityMode } = useAccessibility();
  const t = translations[language] || translations.en;

  const toggleExpand = (id) => setExpandedId(expandedId === id ? null : id);

  const handleSendMessage = async () => {
    if (message.trim() === "") {
      Alert.alert("Error", t.enterMessage);
      return;
    }

    try {
      const userId = await UserIDManager.getCurrentUserID();
      if (!userId) {
        Alert.alert("Error", "User not found. Please login again.");
        return;
      }

      console.log("Sending message for user:", userId); // ✅ debug

      const response = await fetch("http://192.168.100.8:3033/api/send-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, userId }),
      });

      let data;
      try {
        data = await response.json(); // parse JSON safely
      } catch (jsonError) {
        console.error("Invalid JSON response:", jsonError);
        Alert.alert("Error", "Server returned invalid response.");
        return;
      }

      console.log("Response from server:", data); // ✅ debug

      if (response.ok) {
        Alert.alert("Success", t.thankYou);
        setMessage("");
        setModalVisible(false);
      } else {
        Alert.alert("Error", data.error || t.error);
      }
    } catch (error) {
      console.error("Fetch error:", error);
      Alert.alert("Error", t.error);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}>
        <Text style={styles.heading}>{t.heading}</Text>
        <Text style={styles.description}>{t.description}</Text>

        <FlatList
          data={faqsData}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <FAQItem
              item={item}
              expanded={expandedId === item.id}
              onToggle={() => toggleExpand(item.id)}
              language={language}
              accessibilityMode={accessibilityMode}
            />
          )}
          scrollEnabled={false}
        />

        <View style={styles.bottomSection}>
          <Text style={styles.helpText}>{t.stillStuck}</Text>
          <TouchableOpacity style={styles.messageButton} onPress={() => setModalVisible(true)}>
            <Text style={styles.messageButtonText}>{t.sendUsMessage}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" transparent={true} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{t.modalTitle}</Text>
            <TextInput
              style={styles.textInput}
              placeholder={t.placeholder}
              multiline
              value={message}
              onChangeText={setMessage}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: "#2a7ded" }]} onPress={handleSendMessage}>
                <Text style={styles.modalButtonText}>{t.send}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: "#aaa" }]} onPress={() => setModalVisible(false)}>
                <Text style={styles.modalButtonText}>{t.cancel}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  heading: { fontSize: 22, fontWeight: "bold", color: "#111", marginTop: 16, marginBottom: 4 },
  description: { fontSize: 14, color: "#888", marginBottom: 16, lineHeight: 20 },
  questionRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#ddd", alignItems: "center" },
  questionText: { fontSize: 16, flex: 1, paddingRight: 8, color: "#111" },
  answerText: { fontSize: 14, color: "#555", paddingVertical: 10, paddingLeft: 8, lineHeight: 20 },
  divider: { height: 1, backgroundColor: "#eee" },
  bottomSection: { marginTop: 30, alignItems: "center" },
  helpText: { fontSize: 13, color: "#999", marginBottom: 8 },
  messageButton: { backgroundColor: "#2a7ded", paddingVertical: 14, paddingHorizontal: 40, borderRadius: 30 },
  messageButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", paddingHorizontal: 20 },
  modalContainer: { backgroundColor: "#fff", borderRadius: 8, padding: 20, elevation: 5 },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 12, color: "#111" },
  textInput: { borderWidth: 1, borderColor: "#ccc", borderRadius: 6, height: 100, padding: 10, textAlignVertical: "top", marginBottom: 16 },
  modalButtons: { flexDirection: "row", justifyContent: "space-between" },
  modalButton: { flex: 1, paddingVertical: 12, borderRadius: 6, marginHorizontal: 5, alignItems: "center" },
  modalButtonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});

export default FAQScreen;
