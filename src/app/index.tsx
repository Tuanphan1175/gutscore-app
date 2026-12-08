import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '@/constants/theme';
import { Button } from '@/components/ui/button';
import { useAssessmentStore } from '@/store/assessment-store';
import { validateCustomer } from '@/lib/validate';
import { TOTAL_QUESTIONS } from '@/constants/questions';
import type { CustomerInfo } from '@/types/assessment';

const GENDERS: CustomerInfo['gender'][] = ['Nam', 'Nữ', 'Khác'];

export default function WelcomeScreen() {
  const router = useRouter();
  const { customer, setCustomer, reset, result } = useAssessmentStore();
  const [error, setError] = useState<string | null>(null);

  const handleStart = () => {
    const err = validateCustomer(customer);
    setError(err);
    if (err) return;
    if (result) {
      // Đã làm xong một lần: giữ thông tin khách, làm lại từ đầu
      const keep = customer;
      reset();
      setCustomer(keep);
    }
    router.push('/assessment');
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.logo}>🌿</Text>
          <Text style={styles.title}>Đánh giá Sức khỏe Đường ruột</Text>
          <Text style={styles.subtitle}>
            {TOTAL_QUESTIONS} câu hỏi, khoảng 5 phút. Bạn sẽ nhận điểm sức khỏe đường ruột và lời khuyên ngay sau khi hoàn thành. Bác sĩ Phan Anh Tuấn và đội ngũ chuyên gia sẽ xem kết quả chi tiết để hỗ trợ bạn.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Thông tin của bạn</Text>

          <Text style={styles.label}>Họ và tên *</Text>
          <TextInput
            style={styles.input}
            placeholder="Nguyễn Văn A"
            placeholderTextColor={COLORS.textSecondary}
            value={customer.fullName}
            onChangeText={(v) => setCustomer({ fullName: v })}
            autoCapitalize="words"
          />

          <Text style={styles.label}>Số điện thoại *</Text>
          <TextInput
            style={styles.input}
            placeholder="0912 345 678"
            placeholderTextColor={COLORS.textSecondary}
            value={customer.phone}
            onChangeText={(v) => setCustomer({ phone: v })}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Số Zalo (nếu khác số điện thoại)</Text>
          <TextInput
            style={styles.input}
            placeholder="Để trống nếu giống số điện thoại"
            placeholderTextColor={COLORS.textSecondary}
            value={customer.zalo}
            onChangeText={(v) => setCustomer({ zalo: v })}
            keyboardType="phone-pad"
          />

          <View style={styles.row}>
            <View style={styles.ageCol}>
              <Text style={styles.label}>Tuổi *</Text>
              <TextInput
                style={styles.input}
                placeholder="35"
                placeholderTextColor={COLORS.textSecondary}
                value={customer.age}
                onChangeText={(v) => setCustomer({ age: v.replace(/\D/g, '').slice(0, 3) })}
                keyboardType="number-pad"
              />
            </View>
            <View style={styles.genderCol}>
              <Text style={styles.label}>Giới tính *</Text>
              <View style={styles.genderRow}>
                {GENDERS.map((g) => (
                  <TouchableOpacity
                    key={g}
                    style={[styles.chip, customer.gender === g && styles.chipSelected]}
                    onPress={() => setCustomer({ gender: g })}
                  >
                    <Text style={[styles.chipText, customer.gender === g && styles.chipTextSelected]}>{g}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <Text style={styles.label}>Vấn đề bạn đang khổ sở nhất và mong muốn được giải quyết nhất? *</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Ví dụ: đầy bụng sau ăn nhiều năm, táo bón, mệt mỏi..."
            placeholderTextColor={COLORS.textSecondary}
            value={customer.mainConcern}
            onChangeText={(v) => setCustomer({ mainConcern: v })}
            multiline
            maxLength={1000}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button title="Bắt đầu đánh giá" onPress={handleStart} style={styles.startBtn} />
          <Text style={styles.privacy}>Thông tin của bạn chỉ được gửi tới bác sĩ và đội ngũ chuyên gia, không chia sẻ cho bên thứ ba.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, paddingBottom: SPACING.xl },
  hero: { alignItems: 'center', paddingVertical: SPACING.lg, paddingHorizontal: SPACING.sm },
  logo: { fontSize: 48, marginBottom: SPACING.sm },
  title: { fontSize: FONT_SIZE.xl, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 22, marginTop: SPACING.sm },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: { fontSize: FONT_SIZE.lg, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginTop: SPACING.md, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
    backgroundColor: '#FAFAFC',
  },
  textarea: { minHeight: 96, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: SPACING.md },
  ageCol: { width: 90 },
  genderCol: { flex: 1 },
  genderRow: { flexDirection: 'row', gap: SPACING.sm },
  chip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  chipSelected: { borderColor: COLORS.primary, backgroundColor: '#EAF4FE' },
  chipText: { fontSize: 15, color: COLORS.text },
  chipTextSelected: { color: COLORS.primaryDark, fontWeight: '600' },
  error: { color: COLORS.danger, marginTop: SPACING.md, fontSize: 14 },
  startBtn: { marginTop: SPACING.lg },
  privacy: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.sm, lineHeight: 18 },
});
