import { useEffect, useEffectEvent, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { detailStyles } from './detailStyles';
import { familyLabels, familyThemeContent, type FamilyPlanDay } from './familyPlan';
import type { Lang } from './i18n';
import { Choice, Feedback, parentsStyles, useOperation } from './ParentsControls';
import { parentsLabels } from './ParentsLabels';
import { getChildFeed } from './parents';
import { PlushButton } from './Plush';

export function FamilyLetter({ lang, message, opened, onOpen }: {
  lang: Lang; message: string; opened: boolean; onOpen?: () => Promise<void>;
}) {
  const t = familyLabels[lang];
  const op = useOperation(parentsLabels[lang].error);
  const recordOpening = useEffectEvent(() => {
    if (onOpen) void op.perform(onOpen);
  });
  useEffect(() => {
    if (!opened) recordOpening();
  }, [opened]);

  return (
    <View style={[detailStyles.card, styles.letter]}>
      <Text accessibilityRole="header" style={parentsStyles.title}>{onOpen ? t.letter : t.dailyMessage}</Text>
      <Text selectable style={parentsStyles.reading}>{message}</Text>
      {onOpen && !!op.message && (
        <>
          <Feedback message={op.message} />
          <PlushButton label={parentsLabels[lang].retry} tone="moss" onPress={() => void op.perform(onOpen)} />
        </>
      )}
    </View>
  );
}

export function FamilyDailyPractice({ day, lang }: { day: FamilyPlanDay; lang: Lang }) {
  const t = familyLabels[lang];
  const theme = familyThemeContent[day.theme][lang];
  return (
    <View style={styles.practice}>
      <Text accessibilityRole="header" style={parentsStyles.subtitle}>{t.action}</Text>
      <Text style={parentsStyles.body}>{theme.actions[day.index]}</Text>
      <Text accessibilityRole="header" style={parentsStyles.subtitle}>{t.prayer}</Text>
      <Text style={parentsStyles.body}>{theme.prayer}</Text>
    </View>
  );
}

export function FamilyTogether({ lang, day, onAdvance, onFinish }: {
  lang: Lang; day: FamilyPlanDay; onAdvance: () => void; onFinish: () => Promise<void>;
}) {
  const t = familyLabels[lang];
  const labels = parentsLabels[lang];
  const theme = familyThemeContent[day.theme][lang];
  const story = getChildFeed(lang).find(item => item.id === day.storyId);
  const [lights, setLights] = useState(0);
  const [step, setStep] = useState<'light' | 'story' | 'question' | 'finish'>('light');
  const [question, setQuestion] = useState<number | null>(null);
  const op = useOperation(labels.error);

  function go(next: typeof step) {
    setStep(next);
    onAdvance();
  }

  return (
    <View style={[detailStyles.card, styles.togetherCard]}>
      {step === 'light' && (
        <>
          <View style={[styles.lantern, lights === 3 && styles.lanternLit]} accessible={false}>
            <Svg width={42} height={42} viewBox="0 0 24 24" fill="none" stroke="#674921" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M10 5V4a2 2 0 0 1 4 0v1M6.5 9 9 5h6l2.5 4M6.5 9h11l1 11h-13l1-11ZM12 11.5l.8 2.2 2.2.8-2.2.8L12 17.5l-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
            </Svg>
          </View>
          <Text accessibilityRole="header" style={parentsStyles.title}>{t.invite}</Text>
          <Text style={parentsStyles.body}>{t.lightHelp}</Text>
          <View style={styles.lightButtons}>
            {[t.child, t.grownUp].map((label, index) => {
              const flag = 1 << index;
              const lit = (lights & flag) !== 0;
              const light = () => setLights(value => value | flag);
              return (
                <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: lit }}
                  accessibilityLabel={lit ? label + ' · ' + t.ready : label} onTouchStart={light} onPress={light}
                  style={[styles.lightButton, lit && styles.lightButtonLit]}>
                  <Text style={parentsStyles.subtitle}>{label}</Text>
                  {lit && <Text style={parentsStyles.body}>{t.ready}</Text>}
                </Pressable>
              );
            })}
          </View>
          <PlushButton label={t.readStory} disabled={lights !== 3} onPress={() => go('story')} />
        </>
      )}
      {step === 'story' && (
        <>
          <Text accessibilityRole="header" style={parentsStyles.title}>{story?.title}</Text>
          <Text style={parentsStyles.reading}>{story?.body}</Text>
          <PlushButton label={t.pickQuestion} onPress={() => go('question')} />
        </>
      )}
      {step === 'question' && (
        <>
          <Text accessibilityRole="header" style={parentsStyles.title}>{t.pickQuestion}</Text>
          {[...theme.questions, t.ownQuestion].map((prompt, index) => (
            <Choice key={prompt} radio label={prompt} checked={question === index} onPress={() => setQuestion(index)} />
          ))}
          {question !== null && <Text style={parentsStyles.body}>{t.talk}</Text>}
          <PlushButton label={t.togetherAction} disabled={question === null} onPress={() => go('finish')} />
        </>
      )}
      {step === 'finish' && (
        <>
          <Text accessibilityRole="header" style={parentsStyles.title}>{t.togetherAction}</Text>
          <Text style={parentsStyles.reading}>{theme.together}</Text>
          <Text accessibilityRole="header" style={parentsStyles.subtitle}>{t.prayer}</Text>
          <Text style={parentsStyles.reading}>{theme.prayer}</Text>
          <Feedback message={op.message} />
          <PlushButton label={t.finish} disabled={op.busy} onPress={() => void op.perform(onFinish)} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  letter: { backgroundColor: '#f9edd8' },
  practice: { borderRadius: 16, padding: 14, gap: 7, backgroundColor: '#eaf0e5' },
  togetherCard: { gap: 14 },
  lantern: { alignSelf: 'center', width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: '#eee8d8' },
  lanternLit: { backgroundColor: '#f4cd76' },
  lightButtons: { flexDirection: 'row', gap: 10 },
  lightButton: { flex: 1, minHeight: 76, alignItems: 'center', justifyContent: 'center', padding: 8, borderRadius: 16, borderWidth: 1, borderColor: '#a9b5a2', backgroundColor: '#edf0e7' },
  lightButtonLit: { backgroundColor: '#f6dfaa', borderColor: '#c59343' },
});
