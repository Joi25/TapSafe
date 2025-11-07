import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function EmergencyScreen() {
  const [isCalling, setIsCalling] = useState(false);

  const emergencyContacts = [
    { name: 'Police', number: '911', icon: 'shield-checkmark' },
    { name: 'Fire Department', number: '999', icon: 'flame' },
    { name: 'Ambulance', number: '112', icon: 'medkit' },
  ];

  const handleCall = (number: string) => {
    setIsCalling(true);
    const url = `tel:${number}`;
    Linking.openURL(url)
      .catch(() => Alert.alert('Error', 'Unable to make a call'))
      .finally(() => setIsCalling(false));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🚨 Emergency Contacts</Text>
      <Text style={styles.subtitle}>Tap a button below to call an emergency service</Text>

      {emergencyContacts.map((contact, index) => (
        <TouchableOpacity
          key={index}
          style={styles.card}
          onPress={() => handleCall(contact.number)}
          disabled={isCalling}
        >
          <Ionicons name={contact.icon as any} size={28} color="#fff" />
          <View style={styles.textContainer}>
            <Text style={styles.contactName}>{contact.name}</Text>
            <Text style={styles.contactNumber}>{contact.number}</Text>
          </View>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={[styles.customButton, isCalling && { backgroundColor: '#aaa' }]}
        onPress={() => Alert.alert('Feature Coming Soon', 'Emergency message feature under development')}
      >
        <Ionicons name="chatbox-ellipses" size={20} color="#fff" />
        <Text style={styles.buttonText}>Send Emergency Message</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1B2A',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    color: '#ddd',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#1B263B',
    padding: 15,
    marginVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
  },
  textContainer: {
    marginLeft: 15,
  },
  contactName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  contactNumber: {
    color: '#A9BCD0',
    fontSize: 14,
  },
  customButton: {
    flexDirection: 'row',
    backgroundColor: '#E63946',
    padding: 15,
    borderRadius: 12,
    marginTop: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 10,
    fontWeight: '600',
  },
});
