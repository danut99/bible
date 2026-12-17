import { useState } from 'react';
import { Keyboard, Text, View } from 'react-native';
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
import { PlushButton } from './Plush';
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

export function DailyLessonView({ lang, lesson, familyDay, onSubmit, onAdvance, onReadBible }: {
  lang: Lang; lesson: DailyLesson; onSubmit: (answer: string) => Promise<void>; onAdvance: () => void;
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
      <View style={detailStyles.card}>
        <Text accessibilityRole="header" style={parentsStyles.title}>{t.lessonDone}</Text>
        <Text style={parentsStyles.subtitle}>{t.lessonTakeaway}</Text>
        <Text style={parentsStyles.body}>{item.thought}</Text>
        {familyDay && <FamilyDailyPractice lang={lang} day={familyDay} />}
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
      {solved && <PlushButton label={t.nextQuestion} onPress={advance} />}
    </View>
  );
}
