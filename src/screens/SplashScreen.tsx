import React, { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../styles/theme';

export default function SplashScreen({ navigation }: any) {
  useEffect(() => {
    const timer = setTimeout(() => navigation.replace('Login'), 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Image
        source={require('logo.png')} // replace with your logo path
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.text}>
        Stay <Text style={styles.bold}>Secure.</Text> Stay{' '}
        <Text style={styles.bold}>TapSafe.</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: { width: 180, height: 180, marginBottom: 20 },
  text: { color: COLORS.primary, fontSize: 20, textAlign: 'center' },
  bold: { fontWeight: 'bold' },
});
