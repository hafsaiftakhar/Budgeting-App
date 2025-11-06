import React, { useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from "react-native";
import * as Speech from "expo-speech";
import { LanguageContext } from "./LanguageContext";
import { useAccessibility } from "./AccessibilityContext";

// Supported languages
const languages = [
  { code: "en" },
  { code: "ur" },
  { code: "ar" },
  { code: "fr" },
  { code: "es" },
];

// Translations for UI
const translations = {
  en: { selectLanguage: "Select Language" },
  ur: { selectLanguage: "زبان منتخب کریں" },
  ar: { selectLanguage: "اختر اللغة" },
  fr: { selectLanguage: "Sélectionnez la langue" },
  es: { selectLanguage: "Seleccionar idioma" },
};

// Translations for language names
const languageNames = {
  en: { en: "English", ur: "انگریزی", ar: "الإنجليزية", fr: "Anglais", es: "Inglés" },
  ur: { en: "Urdu", ur: "اردو", ar: "الأردية", fr: "Ourdou", es: "Urdu" },
  ar: { en: "Arabic", ur: "عربی", ar: "العربية", fr: "Arabe", es: "Árabe" },
  fr: { en: "French", ur: "فرانسیسی", ar: "الفرنسية", fr: "Français", es: "Francés" },
  es: { en: "Spanish", ur: "ہسپانوی", ar: "الإسبانية", fr: "Espagnol", es: "Español" },
};

const LanguageChangeScreen = () => {
  const { language, changeLanguage } = useContext(LanguageContext);
  const { accessibilityMode } = useAccessibility();
  const t = translations[language] || translations.en;

  const handleLanguagePress = (item) => {
    changeLanguage(item.code);

    if (accessibilityMode) {
      const spokenName = languageNames[item.code][item.code] || item.code;
      Speech.speak(spokenName, { language: item.code });
    }
  };

  const renderItem = ({ item }) => {
    const isSelected = item.code === language;
    const displayName = languageNames[item.code][language] || item.code;

    return (
      <TouchableOpacity
        style={[styles.itemContainer, isSelected && styles.selectedItem]}
        onPress={() => handleLanguagePress(item)}
      >
        <Text style={styles.languageName}>
          {displayName} ({item.code})
        </Text>
        {isSelected && <Text style={styles.checkMark}>✓</Text>}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>{t.selectLanguage}</Text>
      <FlatList
        data={languages}
        keyExtractor={(item) => item.code}
        renderItem={renderItem}
        extraData={language}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  itemContainer: {
    flexDirection: "row",
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    alignItems: "center",
  },
  selectedItem: { backgroundColor: "#d0e8ff" },
  languageName: { flex: 1, fontSize: 16, color: "#222" },
  checkMark: { fontSize: 18, color: "#007bff", fontWeight: "bold" },
});

export default LanguageChangeScreen;
