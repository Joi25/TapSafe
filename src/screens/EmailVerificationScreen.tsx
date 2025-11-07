import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import CustomButton from '../components/CustomButton';
import { supabase } from '../services/supabase';
import { COLORS } from '../styles/theme';

export default function EmailVerificationScreen({ navigation }: any) {
  const handleCheckVerification = async () => {
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      Alert.alert('Error', error.message);
      return;
    }

    if (data.user?.email_confirmed_at) {
      Alert.alert('Success', 'Your email has been verified!', [
        { text: 'OK', onPress: () => navigation.navigate('Login') },
      ]);
    } else {
      Alert.alert('Not Verified Yet', 'Please check your email and click the verification link.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify Your Email</Text>
      <Text style={styles.subtitle}>
        We’ve sent a verification link to your email address. Please confirm your email before logging in.
      </Text>

      <CustomButton title="I’ve Verified My Email" onPress={handleCheckVerification} />

      <Text style={styles.link} onPress={() => navigation.navigate('Login')}>
        Back to Login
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
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 30,
  },
  link: {
    marginTop: 15,
    color: COLORS.accent,
  },
});
