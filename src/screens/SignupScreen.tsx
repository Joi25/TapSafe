import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import { supabase } from '../services/supabase';
import { COLORS } from '../styles/theme';

export default function SignupScreen({ navigation }: any) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSignup = async () => {
    if (!firstName || !lastName || !birthdate || !email || !password)
      return Alert.alert('Error', 'Please fill out all fields.');
    if (!isValidEmail(email))
      return Alert.alert('Error', 'Please enter a valid email address.');

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { firstName, lastName, birthdate } },
    });

    if (error) Alert.alert('Signup Failed', error.message);
    else {
      Alert.alert('Success', 'Account created successfully!');
      navigation.navigate('Login');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>
        Stay <Text style={styles.bold}>Secure.</Text> Stay{' '}
        <Text style={styles.bold}>TapSafe.</Text>
      </Text>
      <Text style={styles.subtext}>
        Come on, you’re one click away from being safe!
      </Text>

      <CustomInput placeholder="First Name" value={firstName} onChangeText={setFirstName} />
      <CustomInput placeholder="Last Name" value={lastName} onChangeText={setLastName} />
      <CustomInput placeholder="MM/DD/YEAR" value={birthdate} onChangeText={setBirthdate} />
      <CustomInput placeholder="Email Address" value={email} onChangeText={setEmail} />
      <CustomInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />

      <CustomButton title="CREATE ACCOUNT" onPress={handleSignup} />

      <Text style={styles.link} onPress={() => navigation.navigate('Login')}>
        Already have an account? Login here
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.secondary, padding: 20 },
  header: { fontSize: 22, color: COLORS.primary, textAlign: 'center', marginBottom: 8 },
  bold: { fontWeight: 'bold' },
  subtext: { color: COLORS.accent, marginBottom: 15 },
  link: { marginTop: 10, color: COLORS.accent },
});
