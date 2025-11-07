import React, { useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import { supabase } from '../services/supabase';
import { COLORS } from '../styles/theme';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleLogin = async () => {
    if (!email || !password)
      return Alert.alert('Error', 'Please enter your email and password.');
    if (!isValidEmail(email))
      return Alert.alert('Error', 'Please enter a valid email address.');

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) Alert.alert('Login Failed', error.message);
    else {
      Alert.alert('Welcome', 'You are logged in successfully!', [
        { text: 'OK', onPress: () => navigation.navigate('Emergency') },
      ]);
    }
  };

 return (
    <View style={styles.container}>
      <Image
        source={require('logo.png')} 
        style={styles.logo}
        resizeMode="contain"
      />

      <Text style={styles.title}>
        Stay <Text style={styles.bold}>Secure.</Text> Stay{' '}
        <Text style={styles.bold}>TapSafe.</Text>
      </Text>

      <CustomInput
        placeholder="Enter your Email Address"
        value={email}
        onChangeText={setEmail}
      />
      <CustomInput
        placeholder="Enter your Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <CustomButton title="LOGIN" onPress={handleLogin} />

      <Text style={styles.link} onPress={() => navigation.navigate('Signup')}>
        Don’t have an account? Sign up here
      </Text>

      <Text style={styles.forgot} onPress={() => navigation.navigate('ForgotPassword')}>
        Forgot your password?
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 20,
  },
  logo: {
    width: 200,       // adjust logo size as needed
    height: 200,
    marginBottom: 20, // space between logo and text
    marginTop:100,
  },
  title: {
    fontSize: 24,
    color: COLORS.primary,
    marginBottom: 100,
    textAlign: 'center',
  },
  bold: {
    fontWeight: 'bold',
  },
  link: {
    marginTop: 10,
    color: COLORS.accent,
  },
  forgot: {
    marginTop: 10,
    color: COLORS.primary,
  },
});