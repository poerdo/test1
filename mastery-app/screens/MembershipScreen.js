import React from 'react';
import { View, Text, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function MembershipScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView className="flex-1 bg-pitch-black">
      <ScrollView className="flex-1 p-6">
        <Text className="text-4xl text-white font-bold mb-8 text-center">Membership Plans</Text>
        <View className="bg-deep-slate p-8 rounded-lg border border-iron-gray mb-6">
          <Text className="text-2xl text-white font-bold mb-2">Annual Membership</Text>
          <Text className="text-4xl text-action-raspberry font-bold mb-4">$180 <Text className="text-lg text-silver-mist">/ year</Text></Text>
          <Text className="text-silver-mist mb-6">Access to all classes, anywhere, anytime.</Text>
          <TouchableOpacity 
            className="bg-action-raspberry px-8 py-4 rounded-lg items-center"
            onPress={() => alert('Proceeding to Checkout...')}
          >
            <Text className="text-white font-bold text-lg">Select Plan</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity 
          className="bg-iron-gray px-4 py-2 rounded-lg self-center"
          onPress={() => navigation.goBack()}
        >
          <Text className="text-white">Go Back</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
