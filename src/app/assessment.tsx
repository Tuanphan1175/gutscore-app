import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { ASSESSMENT_QUESTIONS, CATEGORIES, TOTAL_QUESTIONS } from '@/constants/questions';
import { COLORS, SPACING, FONT_SIZE } from '@/constants/theme';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { QuestionCard } from '@/components/ui/question-card';
import { useAssessmentStore } from '@/store/assessment-store';
import { validateCustomer } from '@/lib/validate';

export default function AssessmentScreen() {
  const router = useRouter();
  const { customer, answers, page, setAnswer, setPage, finish } = useAssessmentStore();
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [page]);

  // Mở thẳng link /assessment mà chưa nhập thông tin -> quay về trang đầu
  if (validateCustomer(customer)) return <Redirect href="/" />;

  const category = CATEGORIES[page];
  const questions = ASSESSMENT_QUESTIONS.filter((q) => q.category === category.key);
  const isLast = page === CATEGORIES.length - 1;
  const canProceed = questions.every((q) => answers[q.id] !== undefined);
  const answeredCount = Object.keys(answers).length;

  const handleNext = () => {
    if (isLast) {
      finish();
      router.replace('/result');
    } else {
      setPage(page + 1);
    }
  };

  const handleBack = () => {
    if (page === 0) router.back();
    else setPage(page - 1);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.step}>
          Phần {page + 1}/{CATEGORIES.length} · {answeredCount}/{TOTAL_QUESTIONS} câu
        </Text>
        <Text style={styles.title}>{category.title}</Text>
      </View>
      <ProgressBar current={answeredCount} total={TOTAL_QUESTIONS} />

      <ScrollView ref={scrollRef} style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {questions.map((q) => (
          <QuestionCard
            key={q.id}
            number={ASSESSMENT_QUESTIONS.indexOf(q) + 1}
            question={q.question}
            hint={q.hint}
            options={q.options}
            selectedIndex={answers[q.id]}
            onSelect={(i) => setAnswer(q.id, i)}
          />
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Quay lại" onPress={handleBack} variant="outline" style={styles.footerBtn} />
        <Button
          title={isLast ? 'Xem kết quả' : 'Tiếp tục'}
          onPress={handleNext}
          disabled={!canProceed}
          style={styles.footerBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: SPACING.md, paddingTop: SPACING.md },
  step: { fontSize: 13, color: COLORS.textSecondary },
  title: { fontSize: FONT_SIZE.xl, fontWeight: '700', color: COLORS.text, marginTop: 2 },
  scroll: { flex: 1 },
  scrollContent: { padding: SPACING.md },
  footer: {
    flexDirection: 'row',
    gap: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerBtn: { flex: 1 },
});
