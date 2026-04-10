import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import Icon from 'react-native-vector-icons/Ionicons';
import { API_CONFIG } from '../../utils/apiConfig';

const NewPasswordScreen = ({ route, navigation }) => {
  const { email, otp } = route.params;
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const ValidationSchema = Yup.object().shape({
    newPassword: Yup.string()
      .required('Password field is required')
      .min(8, 'Password must be at least 8 characters long')
      .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .matches(/[0-9]/, 'Password must contain at least one number')
      .matches(/[@$!%*?&]/, 'Password must contain at least one special character'),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('newPassword')], 'Passwords must match')
      .required('Confirm password is required'),
  });

  const handlePasswordReset = async (values) => {
    console.log('💡 handlePasswordReset called with values:', values);

    const { newPassword } = values;
    console.log('💡 Attempting password reset for email:', email, 'OTP:', otp);

    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword }),
      });

      console.log('💬 Fetch request sent, awaiting response...');
      const data = await response.json();
      console.log('🔹 Reset password response:', data);

      if (response.ok) {
        console.log('✅ Password reset successful');
        Alert.alert('Success', 'Password reset successfully', [
          { text: 'OK', onPress: () => navigation.navigate('Login') },
        ]);
      } else {
        console.warn('⚠️ Password reset failed:', data.message);
        Alert.alert('Error', data.message || 'Password reset failed.');
      }
    } catch (error) {
      console.error('💥 Password Reset Error:', error);
      Alert.alert('Error', `Something went wrong: ${error.message}`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Set New Password</Text>

      <Formik
        initialValues={{ newPassword: '', confirmPassword: '' }}
        validationSchema={ValidationSchema}
        onSubmit={(values) => {
          handlePasswordReset(values);
        }}
      >
        {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => {
          return (
            <View style={{ width: '100%' }}>
              {/* New Password */}
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="New Password"
                  secureTextEntry={!showNewPassword}
                  onChangeText={handleChange('newPassword')}
                  onBlur={handleBlur('newPassword')}
                  value={values.newPassword}
                />
                <TouchableOpacity
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  style={styles.eyeIcon}
                >
                  <Icon name={showNewPassword ? 'eye' : 'eye-off'} size={20} color="grey" />
                </TouchableOpacity>
              </View>
              {touched.newPassword && errors.newPassword && (
                <Text style={styles.errorText}>{errors.newPassword}</Text>
              )}

              {/* Confirm Password */}
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Confirm Password"
                  secureTextEntry={!showConfirmPassword}
                  onChangeText={handleChange('confirmPassword')}
                  onBlur={handleBlur('confirmPassword')}
                  value={values.confirmPassword}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeIcon}
                >
                  <Icon name={showConfirmPassword ? 'eye' : 'eye-off'} size={20} color="grey" />
                </TouchableOpacity>
              </View>
              {touched.confirmPassword && errors.confirmPassword && (
                <Text style={styles.errorText}>{errors.confirmPassword}</Text>
              )}

              {/* Reset Button */}
              <TouchableOpacity
                style={styles.button}
                onPress={() => {
               handleSubmit();
                }}
              >
                <Text style={styles.buttonText}>Reset Password</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      </Formik>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#F5F5F5' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#3E3A59', marginBottom: 20 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#D6D3F0', borderRadius: 12, marginBottom: 15, paddingHorizontal: 10, height: 50, backgroundColor: '#fff' },
  input: { flex: 1, fontSize: 16, paddingRight: 40 },
  eyeIcon: { position: 'absolute', right: 15, top: 14 },
  button: { backgroundColor: '#4CAF50', paddingVertical: 14, borderRadius: 16, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  errorText: { color: 'red', fontSize: 12, marginBottom: 5, marginLeft: 5 },
});

export default NewPasswordScreen;
