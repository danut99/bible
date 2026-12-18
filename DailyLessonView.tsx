import { useState } from 'react';
import { Image, Keyboard, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { BibleReaderLink } from './BibleReader';
import { detailStyles } from './detailStyles';
import { familyLabels, type FamilyPlanDay } from './familyPlan';
import { FamilyDailyPractice } from './FamilyPlanViews';
import { strings, type Lang } from './i18n';
import { lessonQuizzes } from './lessonQuizzes';
import { getChildFeed, type DailyLesson } from './parents';
import { ParentsStoryTile } from './ParentsChild';
import { Choice, ParentInput, parentsStyles } from './ParentsControls';
import { parentsLabels } from './ParentsLabels';
import { decorativeSvgProps, fonts, PlushButton } from './Plush';
import { useReadAloud } from './useReadAloud';

export function DailyLessonCard({ lang, lesson, compact, onOpen }: {
  lang: Lang; lesson: DailyLesson; compact: boolean; onOpen: () => void;
}) {
  const t = parentsLabels[lang];
  const item = getChildFeed(lang).find(story => story.id === lesson.storyId);
  const { status, progress, toggle } = useReadAloud(lang, item ? `${item.title || item.reference}. ${item.body}` : '', lesson.day, true);
  if (!item || !lessonQuizzes[item.id]) return null;
  return (
    <>
      <ParentsStoryTile label={familyLabels[lang].homeStory} title={item.title || item.reference}
        action={lesson.answer === null ? t.startLesson : t.dailyStory} compact={compact}
        status={lesson.answer === null ? undefined : t.lessonDone} onPress={onOpen} progress={progress}
        listening={status === 'active'} listenLabel={status === 'active' ? strings[lang].stopListeningBtn : strings[lang].listenBtn}
        onListen={() => void toggle()} />
      {status === 'error' && (
        <View style={detailStyles.card}>
          <Text accessibilityLiveRegion="polite" style={parentsStyles.body}>{strings[lang].listeningError}</Text>
        </View>
      )}
    </>
  );
}

export function DailyLessonView({ lang, lesson, familyDay, onSubmit, onAdvance, onReadBible, onDone }: {
  lang: Lang; lesson: DailyLesson; onSubmit: (answer: string) => Promise<void>; onAdvance: () => void;
  onDone: () => void;
  familyDay?: FamilyPlanDay | null;
  onReadBible?: (reference: string) => void;
}) {
  const t = parentsLabels[lang];
  const item = getChildFeed(lang).find(story => story.id === lesson.storyId);
  const quiz = lessonQuizzes[lesson.storyId]?.[lang];
  const [index, setIndex] = useState(-1);
  const [chosen, setChosen] = useState<number | null>(null);
  const [rereading, setRereading] = useState(false);
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!item || !quiz) return null;

  function advance() {
    setIndex(value => value + 1);
    setChosen(null);
    setRereading(false);
    onAdvance();
  }

  async function submit() {
    if (busy || !answer.trim()) return;
    setBusy(true);
    setFailed(false);
    try {
      await onSubmit(answer);
      Keyboard.dismiss();
      onAdvance();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  if (lesson.answer !== null) {
    return (
      <View style={[detailStyles.card, styles.celebration]}>
        <View style={styles.hero} accessible={false} pointerEvents="none">
          <FeltStar size={26} style={styles.starLeft} />
          <FeltStar size={34} style={styles.starTop} />
          <FeltStar size={22} style={styles.starRight} />
          <Image source={celebratingShepherd} resizeMode="contain" fadeDuration={0} style={styles.shepherd} />
        </View>
        <Text accessibilityRole="header" style={styles.title}>{t.lessonCelebrate}</Text>
        <Text style={styles.subtitle}>{t.lessonCelebrateBody.replace('{title}', item.title || item.reference)}</Text>
        <View style={styles.takeaway}>
          <Text style={styles.takeawayLabel}>{t.lessonTakeaway}</Text>
          <Text style={styles.takeawayText}>{item.thought}</Text>
        </View>
        {familyDay && <FamilyDailyPractice lang={lang} day={familyDay} />}
        <PlushButton label={strings[lang].backHome} onPress={onDone} />
      </View>
    );
  }

  if (index < 0) {
    return (
      <View style={detailStyles.card}>
        <View style={parentsStyles.quizTrail}>
          <View style={[parentsStyles.quizTrailStep, parentsStyles.quizTrailStepActive]} />
          <View style={parentsStyles.quizTrailStep} />
          <View style={parentsStyles.quizTrailStep} />
        </View>
        <Text style={parentsStyles.eyebrow}>{t.quizJourney}</Text>
        <Text accessibilityRole="header" style={parentsStyles.title}>{item.title}</Text>
        {item.subtitle && <Text style={parentsStyles.subtitle}>{item.subtitle}</Text>}
        <Text style={parentsStyles.reading}>{item.body}</Text>
        {onReadBible && <BibleReaderLink reference={item.reference} lang={lang} label={t.readBibleStory} onRead={onReadBible} />}
        <PlushButton label={t.takeQuiz} onPress={advance} />
      </View>
    );
  }

  const question = quiz.questions[index];
  if (!question) {
    return (
      <View style={detailStyles.card}>
        <Text accessibilityRole="header" style={parentsStyles.title}>{t.reflect}</Text>
        <Text style={parentsStyles.body}>{quiz.reflection}</Text>
        <ParentInput label={t.reflectionAnswer} value={answer} onChangeText={setAnswer}
          maxLength={500} multiline editable={!busy} />
        <PlushButton label={t.finishLesson} onPress={() => void submit()} disabled={!answer.trim() || busy} />
        {failed && <Text accessibilityLiveRegion="polite" style={parentsStyles.body}>{t.error}</Text>}
      </View>
    );
  }

  const [prompt, correct, other, another] = question;
  const position = (item.id.charCodeAt(item.id.length - 1) + index) % 3;
  const choices = [other, another];
  choices.splice(position, 0, correct);
  const solved = chosen === position;

  return (
    <View style={detailStyles.card}>
      <View accessibilityLabel={t.questionProgress.replace('{n}', String(index + 1)).replace('{total}', String(quiz.questions.length))}
        style={parentsStyles.quizTrail}>
        {quiz.questions.map((_, step) => (
          <View key={step} style={[
            parentsStyles.quizTrailStep,
            step <= index && parentsStyles.quizTrailStepActive,
            step === index && parentsStyles.quizTrailStepCurrent,
          ]} />
        ))}
      </View>
      <Text style={parentsStyles.eyebrow}>
        {t.questionProgress.replace('{n}', String(index + 1)).replace('{total}', String(quiz.questions.length))}
      </Text>
      <Text accessibilityRole="header" style={parentsStyles.title}>{prompt}</Text>
      {choices.map((choice, option) => (
        <Choice key={choice} radio label={choice} checked={chosen === option} disabled={solved} onPress={() => setChosen(option)} />
      ))}
      {chosen !== null && <Text accessibilityLiveRegion="polite"
        style={[parentsStyles.quizFeedback, solved ? parentsStyles.quizFeedbackRight : parentsStyles.quizFeedbackHint]}>
        {solved ? t.rightAnswer : t.tryAnswer}
      </Text>}
      {chosen !== null && !solved && !rereading && <PlushButton label={t.reread} tone="moss" onPress={() => setRereading(true)} />}
      {rereading && !solved && <Text style={parentsStyles.reading}>{item.body}</Text>}
      {solved && <PlushButton label={index === quiz.questions.length - 1 ? t.lastQuestion : t.nextQuestion} onPress={advance} />}
    </View>
  );
}

const celebratingShepherd = require('./assets/onboarding/shepherd-greeting.webp');

function FeltStar({ size, style }: { size: number; style: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ position: 'absolute', width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 24 24" {...decorativeSvgProps}>
        <Path d="M12 2.2l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17l-5.8 3.1 1.1-6.5L2.6 9l6.5-.9z"
          fill="#efb94e" stroke="#c98a2c" strokeWidth={1.2} strokeLinejoin="round" />
        <Path d="M12 5.4l2 4.1 4.5.6-3.3 3.2.8 4.5-4-2.1-4 2.1.8-4.5-3.3-3.2 4.5-.6z"
          fill="none" stroke="#fff3d0" strokeWidth={0.9} strokeDasharray="1.6 1.4" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  celebration: { alignItems: 'center', gap: 10, paddingTop: 8 },
  hero: { width: 190, height: 170, alignItems: 'center', justifyContent: 'flex-end' },
  shepherd: { width: 160, height: 160 },
  starLeft: { left: 6, top: 52 },
  starTop: { right: 18, top: 4 },
  starRight: { right: 0, top: 70 },
  title: { color: '#3d2a16', fontFamily: fonts.semibold, fontSize: 30, lineHeight: 36, textAlign: 'center' },
  subtitle: { color: '#5b4630', fontFamily: fonts.medium, fontSize: 16, lineHeight: 22, textAlign: 'center' },
  takeaway: { alignSelf: 'stretch', gap: 4, padding: 14, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed',
    borderColor: '#d9b77c', backgroundColor: '#fbefd6' },
  takeawayLabel: { color: '#946225', fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase' },
  takeawayText: { color: '#3d2a16', fontFamily: fonts.medium, fontSize: 17, lineHeight: 24 },
});
