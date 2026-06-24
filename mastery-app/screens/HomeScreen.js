import React from 'react';
import { View, Text, ImageBackground, TouchableOpacity, ScrollView, SafeAreaView, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function HomeScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView className="flex-1 bg-pitch-black">
      <ScrollView className="flex-1">
        {/* TopNavBar */}
        <View className="w-full flex-row justify-between items-center px-6 h-20 bg-pitch-black border-b border-iron-gray z-50">
          <View className="flex-row items-center gap-4">
            <Text className="text-3xl text-on-surface font-bold tracking-tighter">MASTERY</Text>
            <View className="hidden md:flex-row gap-6 ml-6">
              <TouchableOpacity onPress={() => navigation.navigate('Library')}>
                <Text className="text-secondary font-bold text-sm">Library</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text className="text-silver-mist text-sm">Classes</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View className="flex-row items-center gap-4">
            <TouchableOpacity 
              className="bg-action-raspberry px-4 py-2 rounded-lg"
              onPress={() => navigation.navigate('Membership')}
            >
              <Text className="text-white font-bold">Join Now</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero Section */}
        <View className="relative w-full h-[600px] flex-row items-center bg-pitch-black overflow-hidden">
          <Image 
            source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCEJV27ILnqdkbd9HBlqTbnCm52ovRgG86PaKDVfWkV5w1FPHx-uYyHPfdi10uol5Zgu6H4iJyyqQYDFxiMOqGS28T_ACa8ayDjQZ426PysdNFA4kXv_1P-hYy19ZnSUdeCChgbjqujl-CnBpLJorT1WNzSk8tP9LyzqAwETyvmLN7hqPc3x9-IcgAg7kY7QNLpFvSULpfTGxSltj0RL8J1IRXkaaq2MYUrVDHR63Q8U042MmwyU_PZvBmLT1r4LQxX73P-8Wi_Z-bY' }}
            className="absolute right-0 w-[60%] h-full opacity-70"
            resizeMode="cover"
          />
          <View className="px-12 z-10 w-[70%]">
            <Text className="text-6xl text-white font-bold mb-6">LEARN FROM THE BEST</Text>
            <Text className="text-lg text-silver-mist mb-8">
              Unlock access to the world’s most brilliant minds. Stream cinematic lessons that bridge the gap between inspiration and mastery.
            </Text>
            <TouchableOpacity 
              className="bg-action-raspberry px-8 py-4 rounded-lg self-start"
              onPress={() => navigation.navigate('Membership')}
            >
              <Text className="text-white font-bold text-lg">GET STARTED</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
