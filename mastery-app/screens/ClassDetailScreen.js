import React from 'react';
import { View, Text, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function ClassDetailScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView className="flex-1 bg-pitch-black">
      <ScrollView className="flex-1 p-6">
        <Text className="text-action-raspberry font-bold mb-2">COOKING</Text>
        <Text className="text-4xl text-white font-bold mb-4">Modern French Techniques</Text>
        <Text className="text-silver-mist mb-8">with Thomas Keller</Text>
        <TouchableOpacity 
          className="bg-action-raspberry px-8 py-4 rounded-lg self-start mb-4"
          onPress={() => navigation.navigate('Membership')}
        >
          <Text className="text-white font-bold text-lg">Watch Now</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          className="bg-iron-gray px-4 py-2 rounded-lg self-start"
          onPress={() => navigation.goBack()}
        >
          <Text className="text-white">Go Back</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
