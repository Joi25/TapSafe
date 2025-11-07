import React from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { COLORS } from '../styles/theme';

interface Props {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
}

export default function CustomInput({ placeholder, value, onChangeText, secureTextEntry }: Props) {
  return (
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor={COLORS.gray}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    width: wp('80%'),
    height: hp('6%'),
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingHorizontal: wp('4%'),
    borderWidth: 1,
    borderColor: COLORS.gray,
    marginVertical: hp('1%'),
  },
});
