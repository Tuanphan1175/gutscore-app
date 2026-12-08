import { Stack } from 'expo-router';
import { Platform, View, StyleSheet, useWindowDimensions } from 'react-native';
import { COLORS } from '@/constants/theme';

export default function RootLayout() {
  const { width } = useWindowDimensions();

  const content = (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.background } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="assessment" />
      <Stack.Screen name="result" />
    </Stack>
  );

  // Trên máy tính: hiển thị trong khung điện thoại. Trên điện thoại: toàn màn hình.
  if (Platform.OS === 'web' && width > 520) {
    return (
      <View style={styles.webContainer}>
        <View style={styles.phoneFrame}>{content}</View>
      </View>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  webContainer: {
    flex: 1,
    backgroundColor: '#0F0F11',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
    padding: 20,
  },
  phoneFrame: {
    width: '100%',
    maxWidth: 430,
    height: '100%',
    maxHeight: 880,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 8,
    borderColor: '#1E2025',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
  },
});
