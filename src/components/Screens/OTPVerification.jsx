import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { API_CONFIG } from '../../utils/apiConfig';

const OTPVerification = ({ route, navigation }) => {
  const { email, from } = route.params || {}; // from: 'signup' or 'forgot'
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isResending, setIsResending] = useState(false);
  const inputs = useRef([]);

  useEffect(() => {
  }, [email, from]);

  const handleChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    if (text && index < 5) inputs.current[index + 1].focus();
    if (!text && index > 0) inputs.current[index - 1].focus();
  };

  const handleOTPVerification = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      Alert.alert('Error', 'Please enter the 6-digit OTP.');
      return;
    }

   
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otpCode, type: from === 'signup' ? 'signup' : 'reset' }),
      });

      const data = await response.json();
     

      if (data.message.toLowerCase().includes('verified')) {
     
        if (from === 'signup') {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        } else if (from === 'forgot') {
          navigation.navigate('NewPassword', { email, otp: otpCode });
        }
      } else {
        Alert.alert('Error', data.message || 'OTP verification failed');
      }
    } catch (error) {
      console.error('💥 OTP Verification Error:', error);
      Alert.alert('Error', 'An error occurred, please try again later.');
    }
  };

  const handleResendOTP = async () => {
    setIsResending(true);

    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/auth/otp/resend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, type: from === 'signup' ? 'signup' : 'reset' }),
      });

      const data = await response.json();

      if (data.message.toLowerCase().includes('sent')) {
        Alert.alert('Success', 'OTP has been resent to your email.');
      } else {
        Alert.alert('Error', data.message || 'Failed to resend OTP.');
      }
    } catch (error) {
      console.error('💥 Resend OTP Error:', error);
      Alert.alert('Error', 'An error occurred while resending OTP.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <Text style={styles.title}>Enter Verification Code</Text>
      <Text style={styles.subtitle}>We’ve sent a 6-digit OTP to {email}</Text>

      <View style={styles.otpBoxContainer}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={(el) => (inputs.current[index] = el)}
            style={styles.otpBox}
            keyboardType="number-pad"
            maxLength={1}
            onChangeText={(text) => handleChange(text, index)}
            value={digit}
          />
        ))}
      </View>

      <TouchableOpacity style={styles.button} onPress={handleOTPVerification}>
        <Text style={styles.buttonText}>Verify OTP</Text>
      </TouchableOpacity>

      <View style={{ flexDirection: 'row', marginTop: 25 }}>
        <Text style={styles.resendText}>Didn't receive the code? </Text>
        <TouchableOpacity onPress={handleResendOTP} disabled={isResending}>
          <Text style={styles.resendLink}>
            {isResending ? 'Resending...' : 'Resend'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#3E3A59',
    marginBottom: 10,
  },
  subtitle: {
    color: '#6E6893',
    textAlign: 'center',
    marginBottom: 30,
    fontSize: 14,
    paddingHorizontal: 10,
  },
  otpBoxContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
    marginBottom: 30,
  },
  otpBox: {
    width: 45,
    height: 55,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D6D3F0',
    borderRadius: 10,
    fontSize: 20,
    textAlign: 'center',
    elevation: 2,
    color: '#000',
  },
  button: {
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    paddingHorizontal: 60,
    borderRadius: 16,
    marginTop: 10,
    elevation: 2,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resendText: {
    color: '#6E6893',
    fontSize: 14,
  },
  resendLink: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
});

export default OTPVerification;
