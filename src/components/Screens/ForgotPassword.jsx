import React, { useState } from 'react';
import { View, TextInput, Button, Alert } from 'react-native';
import { API_CONFIG } from '../../utils/apiConfig';

const ForgotPassword = ({ navigation }) => {
  const [email, setEmail] = useState('');

  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert('Please enter a valid email');
      return;
    }

    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}/api/auth/forgot-password`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();
      console.log('📩 Resend OTP API Response:', data); // Debug API response

      if (data.message && data.message.includes('OTP sent')) {
        console.log('✅ OTP sent successfully, navigating to OTPVerification...');
        console.log('Passing Params:', { email, from: 'forgot' });

        Alert.alert('Check your email for the OTP');
        navigation.navigate('OTPVerification', { email, from: 'forgot' });
      } else {
        console.warn('⚠️ OTP resend failed:', data.message);
        Alert.alert('Error', data.message || 'Failed to resend OTP');
      }
    } catch (error) {
      console.error('❌ Forgot Password Error:', error);
      Alert.alert('Error', 'An error occurred, please try again.');
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="Enter your email"
        keyboardType="email-address"
        autoCapitalize="none"
        style={{
          height: 40,
          borderColor: 'gray',
          borderWidth: 1,
          marginBottom: 20,
          paddingLeft: 10,
        }}
      />
      <Button title="Send OTP" onPress={handleForgotPassword} />
    </View>
  );
};

export default ForgotPassword;
