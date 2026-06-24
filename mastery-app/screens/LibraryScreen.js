import React from 'react';
import { View, Text, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function LibraryScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView className="flex-1 bg-pitch-black">
      <ScrollView className="flex-1 p-6">
        <Text className="text-4xl text-white font-bold mb-8">Library</Text>
        <View className="flex-row flex-wrap gap-4">
          {['Music', 'Writing', 'Business', 'Design'].map((category) => (
            <TouchableOpacity 
              key={category}
              className="w-[45%] h-32 bg-deep-slate items-center justify-center rounded-lg border border-iron-gray"
              onPress={() => navigation.navigate('ClassDetail')}
            >
              <Text className="text-white text-lg font-bold">{category}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity 
          className="mt-8 bg-iron-gray px-4 py-2 rounded-lg self-start"
          onPress={() => navigation.goBack()}
        >
          <Text className="text-white">Go Back</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
