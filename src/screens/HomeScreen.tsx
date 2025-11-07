import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Accelerometer } from 'expo-sensors';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import Swiper from 'react-native-swiper';
import { sendSms } from '../services/sendSms';
import { supabase } from '../services/supabase';
import { COLORS } from '../styles/theme';

const { width, height } = Dimensions.get('window');

export default function HomeScreen({ navigation }: any) {
  const [loading, setLoading] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [isSending, setIsSending] = useState(false); // ✅ NEW — controls "Sending Location..."

  const clickTimer = useRef<NodeJS.Timeout | null>(null);
  const countdownTimer = useRef<NodeJS.Timeout | null>(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const [shakeCounter, setShakeCounter] = useState(0);
  const shakeThreshold = 1.2;
  const shakeDuration = 5000;

  // ---------------------- Triple Click ----------------------
  const handleClick = () => {
    if (countdown) return;
    setClickCount(prev => {
      let newCount = prev + 1;
      if (!clickTimer.current) {
        clickTimer.current = setTimeout(() => {
          setClickCount(0);
          clickTimer.current = null;
        }, 3000);
      }
      if (newCount === 3) {
        startCountdown();
        clearTimeout(clickTimer.current!);
        clickTimer.current = null;
        return 0;
      }
      return newCount;
    });
  };

  // ---------------------- Long Press ----------------------
  const handleLongPressIn = () => {
    if (countdown) return;
    longPressTimer.current = setTimeout(() => startCountdown(), 10000);
  };
  const handleLongPressOut = () => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
  };

  // ---------------------- Shake Detection ----------------------
  useEffect(() => {
    let shakeTimer: NodeJS.Timeout | null = null;
    const subscription = Accelerometer.addListener(accelerometerData => {
      const totalForce = Math.sqrt(
        accelerometerData.x ** 2 + accelerometerData.y ** 2 + accelerometerData.z ** 2
      );
      if (totalForce > shakeThreshold) {
        setShakeCounter(prev => prev + 100);
      } else {
        setShakeCounter(0);
      }
    });
    Accelerometer.setUpdateInterval(100);
    shakeTimer = setInterval(() => {
      if (shakeCounter >= shakeDuration) {
        Vibration.vibrate(500);
        startCountdown();
        setShakeCounter(0);
      }
    }, 500);
    return () => {
      subscription.remove();
      if (shakeTimer) clearInterval(shakeTimer);
    };
  }, [shakeCounter]);

  // ---------------------- Countdown ----------------------
  const startCountdown = () => {
    Vibration.vibrate([0, 500, 200, 500]);
    setCountdown(10);
    countdownTimer.current = setInterval(() => {
      setCountdown(prev => {
        if (prev && prev > 1) return prev - 1;
        else {
          clearInterval(countdownTimer.current!);
          setCountdown(null);
          handleSendAlert();
          return null;
        }
      });
    }, 1000);
  };
  const cancelCountdown = () => {
    if (countdownTimer.current) clearInterval(countdownTimer.current);
    setCountdown(null);
    Alert.alert('Cancelled', 'Alert cancelled.');
  };

  // ---------------------- Send Alert ----------------------
  const handleSendAlert = async () => {
    setLoading(true);
    setIsSending(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required.');
        setLoading(false);
        setIsSending(false);
        return;
      }
      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      const { data: contacts, error } = await supabase.from('emergency_contacts').select('*');
      if (error) throw error;
      if (!contacts || contacts.length === 0) {
        Alert.alert('No Contacts', 'You have no emergency contacts saved.');
        setLoading(false);
        setIsSending(false);
        return;
      }
      const failedContacts: string[] = [];
      for (const contact of contacts) {
        let phoneNumber = contact.phone.trim();
        if (!phoneNumber.startsWith('+63') && phoneNumber.startsWith('0')) {
          phoneNumber = '+63' + phoneNumber.slice(1);
        }
        const message = `🚨 Emergency alert! User might be in danger. Location: https://www.google.com/maps?q=${latitude},${longitude}`;
        const sent = await sendSms(phoneNumber, message);
        if (!sent) failedContacts.push(phoneNumber);
      }
      if (failedContacts.length > 0) {
        Alert.alert('Alert Sent with Issues', `Failed to send to: ${failedContacts.join(', ')}`);
      } else {
        Alert.alert('✅ Alert Sent', 'Your location has been sent to all emergency contacts!');
      }
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
      setIsSending(false);
    }
  };

  // ---------------------- Cleanup ----------------------
  useEffect(() => {
    return () => {
      if (clickTimer.current) clearTimeout(clickTimer.current);
      if (countdownTimer.current) clearInterval(countdownTimer.current);
      if (longPressTimer.current) clearTimeout(longPressTimer.current);
    };
  }, []);

  // ---------------------- UI ----------------------
  return (
    <View style={styles.container}>
      {/* 🔹 Info Button (Top Right) */}
      <TouchableOpacity style={styles.infoButton} onPress={() => setShowInfo(true)}>
        <Ionicons name="information-circle-outline" size={32} color={COLORS.primary} />
      </TouchableOpacity>

      {/* 🔹 Logo */}
      <View style={styles.topSection}>
        <Image source={require('bandlogo.png')} style={styles.logo} resizeMode="contain" />
      </View>

      {/* 🔹 Main Button */}
      <View style={styles.middleSection}>
        {countdown ? (
          <View style={styles.countdownBox}>
            <Text style={styles.countdownText}>Sending alert in {countdown}s...</Text>
            <TouchableOpacity style={styles.cancelButton} onPress={cancelCountdown}>
              <Text style={styles.cancelText}>CANCEL</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.imageButtonContainer}
            onPress={handleClick}
            onPressIn={handleLongPressIn}
            onPressOut={handleLongPressOut}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.primary} size="large" />
            ) : (
              <Image
                source={
                  clickCount >= 3
                    ? require('alert-active.png')
                    : require('alert-button.png')
                }
                style={styles.alertImage}
                resizeMode="contain"
              />
            )}
          </TouchableOpacity>
        )}
        {/* ✅ Text changes based on state */}
        {!countdown && !isSending && <Text style={styles.clickText}>Click Me</Text>}
        {isSending && <Text style={styles.sendingText}>Sending Location...</Text>}
      </View>

      {/* 🔹 Bottom link */}
      <View style={styles.bottomSection}>
        <TouchableOpacity onPress={() => navigation.navigate('Emergency')}>
          <Text style={styles.manageContacts}>Manage Emergency Contacts</Text>
        </TouchableOpacity>
      </View>

      {/* 🔹 Info Modal with Slides */}
      <Modal visible={showInfo} animationType="slide">
        <Swiper loop={false} showsPagination={true}>
          <View style={styles.slide}>
            <Image source={require('Slide1.png')} style={styles.slideImage} resizeMode="cover" />
          </View>
          <View style={styles.slide}>
            <Image source={require('Slide2.png')} style={styles.slideImage} resizeMode="cover" />
          </View>
          <View style={styles.slide}>
            <Image source={require('Slide3.png')} style={styles.slideImage} resizeMode="cover" />
            <TouchableOpacity style={styles.tapSafeButton} onPress={() => setShowInfo(false)}>
              <Text style={styles.tapSafeText}>TapSafe</Text>
            </TouchableOpacity>
          </View>
        </Swiper>
      </Modal>
    </View>
  );
}

// ---------- STYLES ----------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  infoButton: {
    position: 'absolute',
    top: 150,
    right: 20,
    zIndex: 10,
  },
  topSection: {
    alignItems: 'center',
    marginTop: 10,
  },
  logo: {
    width: 320,
    height: 120,
  },
  middleSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertImage: {
    width: 180,
    height: 180,
  },
  clickText: {
    marginTop: 10,
    fontSize: 18,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  sendingText: {
    marginTop: 10,
    fontSize: 18,
    color: COLORS.danger,
    fontWeight: 'bold',
  },
  countdownBox: {
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.danger,
    marginBottom: 10,
  },
  cancelButton: {
    backgroundColor: COLORS.danger,
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 50,
  },
  cancelText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
  bottomSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  manageContacts: {
    color: COLORS.accent,
    fontSize: 16,
    textDecorationLine: 'underline',
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  slideImage: {
    width: width,
    height: height,
  },
  tapSafeButton: {
    position: 'absolute',
    bottom: 80,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
  },
  tapSafeText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
