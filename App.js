import React, { useState, useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { UserIDManager } from './src/utils/apiConfig';
import * as Notifications from 'expo-notifications';
import Toast from "react-native-toast-message";
import { RootSiblingParent } from 'react-native-root-siblings';

// Screens
import SplashScreen from "./src/components/Screens/SplashScreen";
import LandingPage from "./src/components/Screens/LandingPage";
import LoginScreen from "./src/components/Screens/LoginScreen";
import SignupScreen from "./src/components/Screens/SignupScreen";
import DrawerNavigator from "./src/components/Screens/DrawerNavigator";
import ChangePasswordScreen from "./src/components/Screens/ChangePasswordScreen";
import LogoutScreen from "./src/components/Screens/LogoutScreen";
import NotificationScreen from './src/components/Screens/NotificationScreen';
import Accessibility from './src/components/Screens/Accessibility';
import ForgotPassword from './src/components/Screens/ForgotPassword';
import OTPVerification from './src/components/Screens/OTPVerification';
import NewPassword from './src/components/Screens/NewPassword';

// Context Providers
import { AccessibilityProvider } from "./src/components/Screens/AccessibilityContext";
import { CurrencyProvider } from "./src/components/Screens/CurrencyContext";
import { LanguageProvider } from "./src/components/Screens/LanguageContext";

import LanguageChangeScreen from './src/components/Screens/LanguageChangeScreen';
import GoalScreen from './src/components/Screens/GoalScreen';
import PastSpendingSuggestionScreen from './src/components/Screens/PastSpendingSuggestionScreen';
import CurrencyChangeScreen from './src/components/Screens/CurrencyChangeScreen';
import FAQScreen from './src/components/Screens/FAQScreen';
import TransactionScreen from "./src/components/Screens/TransactionScreen";
import DashboardScreen from "./src/components/Screens/Dashboard";
import SpendingInsights from "./src/components/Screens/SpendingInsights";
import SpendingInsightsWeekly from "./src/components/Screens/SpendingInsightsWeekly";
import SpendingInsightsMonthly from "./src/components/Screens/SpendingInsightsMonthly";

const Stack = createStackNavigator();

const App = () => {

  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState(null);

  // Splash + login check
  useEffect(() => {
    let timer;
    const checkLogin = async () => {
      try {
        const isLoggedIn = await UserIDManager.isLoggedIn();
        const id = await UserIDManager.getCurrentUserID();
        setIsLoggedIn(isLoggedIn);
        setUserId(id);
      } catch (error) {
        console.log("Error reading login status", error);
      } finally {
        timer = setTimeout(() => setIsLoading(false), 2000);
      }
    };
    checkLogin();
    return () => clearTimeout(timer);
  }, []);

  // Notification tap listener
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      const reminderId = response.notification.request.content.data.reminderId;
      // handle notification navigation if needed
    });
    return () => subscription.remove();
  }, []);

  return (

    <RootSiblingParent>
      <LanguageProvider>
        <AccessibilityProvider>
          <CurrencyProvider>
            <NavigationContainer>
              {isLoading ? (
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="Splash" component={SplashScreen} />
                </Stack.Navigator>
              ) : isLoggedIn ? (
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="DrawerNavigator">
                    {props => <DrawerNavigator {...props} setIsLoggedIn={setIsLoggedIn} userId={userId} />}
                  </Stack.Screen>
                  <Stack.Screen name="LanguageChangeScreen" component={LanguageChangeScreen} options={{ headerShown: true }} />
                  <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} options={{ headerShown: true }} />
                  <Stack.Screen name="LogoutScreen">
                    {props => <LogoutScreen {...props} setIsLoggedIn={setIsLoggedIn} />}
                  </Stack.Screen>
                  <Stack.Screen name="FAQScreen" component={FAQScreen} options={{ headerShown: true }} />
                  <Stack.Screen name="CurrencyChangeScreen" component={CurrencyChangeScreen} options={{ headerShown: true }} />
                  <Stack.Screen name="GoalScreen" component={GoalScreen} options={{ headerShown: true }} />
                  <Stack.Screen name="Dashboard" component={DashboardScreen} />
                  <Stack.Screen name="MonthlySpendingInsights" component={SpendingInsightsMonthly} options={{ headerShown: true }} />
                  <Stack.Screen name="WeeklySpendingInsights" component={SpendingInsightsWeekly} options={{ headerShown: true }} />
                  <Stack.Screen name="DailySpendingInsights" component={SpendingInsights} options={{ headerShown: true }} />
                  <Stack.Screen name="Transaction" component={TransactionScreen} options={{ headerShown: true }} />
                  <Stack.Screen name="PastSpendingSuggestionScreen" component={PastSpendingSuggestionScreen} />
                  <Stack.Screen name="ReminderScreen" component={NotificationScreen} options={{ headerShown: true }} />
                  <Stack.Screen name="Accessibility" component={Accessibility} options={{ headerShown: true }} />
                </Stack.Navigator>
              ) : (
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="LandingPage" component={LandingPage} />
                  <Stack.Screen name="Login">
                    {props => <LoginScreen {...props} setIsLoggedIn={setIsLoggedIn} />}
                  </Stack.Screen>
                  <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: true }} />
                  <Stack.Screen name="ForgotPassword" component={ForgotPassword} options={{ headerShown: true }} />
                  <Stack.Screen name="OTPVerification" component={OTPVerification} options={{ headerShown: true }} />
                  <Stack.Screen name="NewPassword" component={NewPassword} options={{ headerShown: true }} />
                </Stack.Navigator>
              )}
              <Toast />
            </NavigationContainer>
          </CurrencyProvider>
        </AccessibilityProvider>
      </LanguageProvider>
    </RootSiblingParent>
  );
};

export default App;
