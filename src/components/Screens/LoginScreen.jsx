import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Ionicons } from '@expo/vector-icons';
import { API_CONFIG, UserIDManager } from '../../utils/apiConfig';
import axios from 'axios';

const LoginScreen = ({ navigation, setIsLoggedIn }) => {
  const [showPassword, setShowPassword] = useState(false);

  const ValidationSchema = Yup.object().shape({
    email: Yup.string()
      .email('Invalid email address')
      .required('Email field is required'),
    password: Yup.string()
      .min(8, 'Password must be at least 8 characters long')
      .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
      .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .matches(/[0-9]/, 'Password must contain at least one number')
      .matches(/[@$!%*?&#]/, 'Password must contain at least one special character')
      .required('Password field is required'),
  });

  const handleLogin = async (values) => {
    const { email, password } = values;

    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    try {
      const response = await axios.post(
        `${API_CONFIG.BASE_URL}/api/auth/login`,
        { email, password }
      );

      if (response.status === 200) {
        const { userId, token, first_name, last_name } = response.data;

        // Save user info
        await UserIDManager.setCurrentUserID(userId);
        await UserIDManager.setToken(token);
        await AsyncStorage.setItem('first_name', first_name);
        await AsyncStorage.setItem('last_name', last_name);
        await AsyncStorage.setItem('isLoggedIn', 'true');
        // ✅ Save email for change-password
  await AsyncStorage.setItem('email', email);

        setIsLoggedIn(true);
        Alert.alert('Success', 'Login Successful');

        // Navigate to main app
      //  navigation.replace('DrawerNavigators', { userId });
      }
    } catch (error) {
      console.log('Login error:', error.response?.data || error.message);
      Alert.alert(
        'Login Failed',
        error.response?.data?.message || 'Something went wrong'
      );
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.cardHeader}>Login</Text>

        <Formik
          initialValues={{ email: '', password: '' }}
          validationSchema={ValidationSchema}
          onSubmit={handleLogin}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
            <View style={{ width: '100%' }}>
              {/* Email Field */}
              <View style={styles.inputContainer}>
                <Ionicons name="mail" size={20} color="grey" style={styles.iconLeft} />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Enter Email"
                  keyboardType="email-address"
                  onChangeText={handleChange('email')}
                  onBlur={handleBlur('email')}
                  value={values.email}
                />
              </View>
              {touched.email && errors.email && (
                <Text style={styles.errorText}>{errors.email}</Text>
              )}

              {/* Password Field */}
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed" size={20} color="grey" style={styles.iconLeft} />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Enter Password"
                  secureTextEntry={!showPassword}
                  onChangeText={handleChange('password')}
                  onBlur={handleBlur('password')}
                  value={values.password}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword((prev) => !prev)}
                  style={styles.eyeIcon}
                >
                  <Ionicons
                    name={showPassword ? 'eye' : 'eye-off'}
                    size={24}
                    color="grey"
                  />
                </TouchableOpacity>
              </View>
              {touched.password && errors.password && (
                <Text style={styles.errorText}>{errors.password}</Text>
              )}

              {/* Forgot Password */}
              <View style={{ alignItems: 'flex-end', marginBottom: 10 }}>
                <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
                  <Text style={{ color: '#4CAF50', fontWeight: 'bold' }}>Forgot Password?</Text>
                </TouchableOpacity>
              </View>

              {/* Login Button */}
              <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                <Text style={styles.buttonText}>Login</Text>
              </TouchableOpacity>
            </View>
          )}
        </Formik>

        {/* Signup Link */}
        <View style={styles.signupContainer}>
          <Text style={styles.signupText}>
            Don't have an account?{' '}
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={styles.signupLink}>Sign Up</Text>
            </TouchableOpacity>
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  card: { width: '90%', backgroundColor: '#fff', padding: 20, borderRadius: 10, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3 },
  cardHeader: { fontSize: 30, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#333' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#ccc', borderRadius: 5, marginBottom: 20, paddingHorizontal: 10, height: 50 },
  input: { flex: 1, paddingVertical: 10, fontSize: 16, borderWidth: 0 },
  iconLeft: { marginRight: 10 },
  eyeIcon: { position: 'absolute', right: 10, top: 12 },
  button: { backgroundColor: '#4CAF50', paddingVertical: 12, alignItems: 'center', borderRadius: 8, marginTop: 20 },
  buttonText: { color: '#fff', fontSize: 18 },
  errorText: { color: 'red', fontSize: 12 },
  signupContainer: { marginTop: 15, alignItems: 'center' },
  signupText: { fontSize: 14 },
  signupLink: { color: '#4CAF50', fontWeight: 'bold' },
});

export default LoginScreen;
