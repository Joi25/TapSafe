import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from '../services/supabase';
import { COLORS } from '../styles/theme';

export default function EmergencyContactsScreen() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [phoneValid, setPhoneValid] = useState(true); // live validation

  const DEFAULT_AVATAR_URL = 'https://i.imgur.com/6VBx3io.png';

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    const { data, error } = await supabase.from('emergency_contacts').select('*');
    if (error) Alert.alert('Error', error.message);
    else setContacts(data || []);
  };

  // ------------------------
  // Live phone validation
  // ------------------------
  const handlePhoneChange = (text: string) => {
    setPhone(text);

    // Normalize for validation (doesn’t save yet)
    let formattedPhone = text.trim();
    if (formattedPhone.startsWith('0')) formattedPhone = '+63' + formattedPhone.slice(1);
    else if (!formattedPhone.startsWith('+')) formattedPhone = '+' + formattedPhone;

    const digits = formattedPhone.replace(/\D/g, '');
    setPhoneValid(digits.length >= 10);
  };

  const handleAddContact = async () => {
    if (!name || !phone) {
      Alert.alert('Error', 'Please enter both name and phone number.');
      return;
    }

    if (!phoneValid) {
      Alert.alert('Error', 'Please enter a valid phone number.');
      return;
    }

    setLoading(true);

    try {
      let formattedPhone = phone.trim();
      if (formattedPhone.startsWith('0')) formattedPhone = '+63' + formattedPhone.slice(1);
      else if (!formattedPhone.startsWith('+')) formattedPhone = '+' + formattedPhone;

      let photo_url = null;

      if (photo) {
        const fileExt = photo.split('.').pop()?.toLowerCase() || 'jpg';
        const fileName = `${Date.now()}_${name}.${fileExt}`;
        const response = await fetch(photo);
        const blob = await response.blob();

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('contact-photos')
          .upload(fileName, blob, {
            contentType: fileExt === 'png' ? 'image/png' : 'image/jpeg',
          });

        if (uploadError) throw uploadError;

        const { data: publicURL } = supabase.storage
          .from('contact-photos')
          .getPublicUrl(fileName);

        photo_url = publicURL.publicUrl;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { error } = await supabase.from('emergency_contacts').insert([
        {
          user_id: user?.id,
          name,
          phone: formattedPhone,
          photo_url,
        },
      ]);

      if (error) throw error;

      Alert.alert('Success', 'Contact added successfully!');
      setModalVisible(false);
      setName('');
      setPhone('');
      setPhoto(null);
      fetchContacts();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert('Confirm', 'Delete this contact?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase
            .from('emergency_contacts')
            .delete()
            .eq('id', id);
          if (error) Alert.alert('Error', error.message);
          else fetchContacts();
        },
      },
    ]);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      setPhoto(asset.uri);
    }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <Image
        source={{ uri: item.photo_url || DEFAULT_AVATAR_URL }}
        style={styles.photo}
      />
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.phone}>{item.phone}</Text>
      </View>
      <TouchableOpacity onPress={() => handleDelete(item.id)}>
        <Ionicons name="trash-outline" size={24} color={COLORS.danger} />
      </TouchableOpacity>
    </View>
  );

return (
  <View style={styles.container}>
    {/* 🔹 Logo at Top */}
    <View style={styles.topSection}>
      <Image
        source={require('eclogo.png')} // ✅ adjust path if needed
        style={styles.logo}
        resizeMode="contain"
      />
    </View>

    {/* 🔹 Contact List */}
    <FlatList
      data={contacts}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={<Text style={styles.empty}>No contacts yet.</Text>}
      contentContainerStyle={{ paddingBottom: 40 }}
    />

    {/* 🔹 Add Contact Button */}
    <TouchableOpacity
      style={styles.addButton}
      onPress={() => setModalVisible(true)}
    >
      <Ionicons name="add" size={28} color={COLORS.white} />
    </TouchableOpacity>

    {/* 🔹 Add Contact Modal */}
    <Modal visible={modalVisible} transparent animationType="slide">
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Add Contact</Text>

          <TextInput
            placeholder="Name"
            style={styles.input}
            value={name}
            onChangeText={setName}
          />

          <TextInput
            placeholder="Phone Number"
            style={[
              styles.input,
              !phoneValid &&
                phone.length > 0 && {
                  borderColor: COLORS.danger,
                  borderWidth: 1,
                },
            ]}
            value={phone}
            onChangeText={handlePhoneChange}
            keyboardType="phone-pad"
          />
          {!phoneValid && phone.length > 0 && (
            <Text style={{ color: COLORS.danger, marginBottom: 8 }}>
              Invalid phone number
            </Text>
          )}

          <TouchableOpacity onPress={pickImage} style={styles.imagePicker}>
            <Text style={styles.pickText}>
              {photo ? 'Change Photo' : 'Pick Photo (JPEG/PNG)'}
            </Text>
          </TouchableOpacity>

          <View style={styles.actions}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.saveButton,
                (!phoneValid || !name || !phone) && {
                  backgroundColor: COLORS.gray,
                },
              ]}
              onPress={handleAddContact}
              disabled={!phoneValid || !name || !phone || loading}
            >
              <Text style={styles.saveText}>
                {loading ? 'Saving...' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  </View>
);

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.secondary,
    padding: 20,
  },
  topSection: {
    alignItems: 'center',
    marginTop: 1,
    marginBottom: 10,
  },
  logo: {
    width: 350,
    height: 120,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 20,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
  },
  photo: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  phone: {
    fontSize: 14,
    color: COLORS.gray,
  },
  empty: {
    textAlign: 'center',
    color: COLORS.text,
  },
  addButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 50,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 30,
    right: 30,
    elevation: 6,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    margin: 20,
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 10,
  },
  input: {
    backgroundColor: COLORS.secondary,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  imagePicker: {
    backgroundColor: COLORS.accent,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  pickText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancel: {
    color: COLORS.gray,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    padding: 10,
    borderRadius: 8,
  },
  saveText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
});
