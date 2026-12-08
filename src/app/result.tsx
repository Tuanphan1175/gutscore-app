import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '@/constants/theme';
import { Button } from '@/components/ui/button';
import { CATEGORIES } from '@/constants/questions';
import { useAssessmentStore } from '@/store/assessment-store';
import { categoryScores, getScoreColor, getScoreLabel, getShortAdvice } from '@/lib/scoring';

export default function ResultScreen() {
  const router = useRouter();
  const { result, customer, sendStatus, send } = useAssessmentStore();

  if (!result) return <Redirect href="/" />;

  const scores = categoryScores(result);
  const advice = getShortAdvice(result);
  const color = getScoreColor(result.overallScore);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.greeting}>Kết quả của {customer.fullName.trim()}</Text>

      <View style={styles.overallCard}>
        <Text style={styles.overallLabel}>Điểm sức khỏe đường ruột</Text>
        <Text style={[styles.overallScore, { color }]}>
          {result.overallScore}
          <Text style={styles.overallMax}>/100</Text>
        </Text>
        <Text style={[styles.overallStatus, { color }]}>{getScoreLabel(result.overallScore)}</Text>
      </View>

      <View style={styles.card}>
        {CATEGORIES.map((c) => (
          <View key={c.key} style={styles.barRow}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>{c.title}</Text>
              <Text style={[styles.barValue, { color: getScoreColor(scores[c.key]) }]}>{scores[c.key]}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${scores[c.key]}%`, backgroundColor: getScoreColor(scores[c.key]) }]} />
            </View>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Lời khuyên dành cho bạn</Text>
        {advice.map((a, i) => (
          <Text key={i} style={styles.advice}>
            • {a}
          </Text>
        ))}
      </View>

      <View style={[styles.card, styles.statusCard]}>
        {sendStatus === 'sending' || sendStatus === 'idle' ? (
          <View style={styles.statusRow}>
            <ActivityIndicator color={COLORS.primary} />
            <Text style={styles.statusText}>Đang gửi kết quả tới bác sĩ...</Text>
          </View>
        ) : sendStatus === 'sent' ? (
          <Text style={styles.statusText}>
            ✅ Kết quả chi tiết đã được gửi tới Bác sĩ Phan Anh Tuấn và đội ngũ chuyên gia. Chúng tôi sẽ liên hệ với bạn qua Zalo/điện thoại sớm nhất.
          </Text>
        ) : (
          <>
            <Text style={[styles.statusText, { color: COLORS.danger }]}>
              Chưa gửi được kết quả tới bác sĩ. Vui lòng kiểm tra mạng và bấm gửi lại.
            </Text>
            <Button title="Gửi lại" onPress={send} style={styles.retryBtn} />
          </>
        )}
      </View>

      <Button title="Làm lại bài đánh giá" variant="outline" onPress={() => router.replace('/')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, paddingBottom: SPACING.xl },
  greeting: { fontSize: FONT_SIZE.lg, fontWeight: '600', color: COLORS.text, textAlign: 'center', marginVertical: SPACING.sm },
  overallCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  overallLabel: { fontSize: 15, color: COLORS.textSecondary },
  overallScore: { fontSize: 64, fontWeight: '800', marginTop: SPACING.xs },
  overallMax: { fontSize: FONT_SIZE.lg, color: COLORS.textSecondary, fontWeight: '500' },
  overallStatus: { fontSize: FONT_SIZE.lg, fontWeight: '700' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  barRow: { marginVertical: 6 },
  barLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  barLabel: { fontSize: 14, color: COLORS.text },
  barValue: { fontSize: 14, fontWeight: '700' },
  track: { height: 8, backgroundColor: COLORS.border, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  sectionTitle: { fontSize: FONT_SIZE.md, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm },
  advice: { fontSize: 15, color: COLORS.text, lineHeight: 22, marginBottom: SPACING.sm },
  statusCard: { backgroundColor: '#F2FAF4' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  statusText: { fontSize: 14, color: COLORS.text, lineHeight: 21, flexShrink: 1 },
  retryBtn: { marginTop: SPACING.md },
});
