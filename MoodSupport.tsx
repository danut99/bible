import { useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { BibleReaderLink } from './BibleReader';
import { getDevotionalById } from './daily';
import { MomentTabs, type JournalEntry } from './DailyMoment';
import { detailStyles } from './detailStyles';
import { strings, type Lang } from './i18n';
import { getMoodMoment, moods, type Mood } from './moodMoments';
import { decorativeSvgProps, fonts } from './Plush';

export function MoodEntry({ lang, onPress }: { lang: Lang; onPress: () => void }) {
  const t = strings[lang];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t.moodTitle} onPress={onPress} hitSlop={8}
      style={({ pressed }) => [styles.entry, pressed && detailStyles.pressed]}>
      <Svg width={15} height={15} viewBox="0 0 24 24" {...decorativeSvgProps}>
        <Path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
          fill="none" stroke="#ebc278" strokeWidth={2} strokeLinejoin="round" />
      </Svg>
      <Text style={styles.entryText}>{t.moodShort}</Text>
    </Pressable>
  );
}

export function MoodSupport({ lang, dateKey, journalEntries, onReadVerse, onSaveNote }: {
  lang: Lang;
  dateKey: string;
  journalEntries: JournalEntry[];
  onReadVerse: (reference: string) => void;
  onSaveNote: (text: string, mood: Mood) => Promise<void>;
}) {
  const [mood, setMood] = useState<Mood | null>(null);
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const t = strings[lang];
  const moment = mood && getMoodMoment(mood, dateKey);
  const verse = moment && getDevotionalById(moment.devotionalId, lang);
  const panel = moment && verse && [
    { title: verse.reference, body: verse.verse },
    { title: t.moodExplanation, body: moment.explanation[lang] },
    { title: t.moodPrayer, body: moment.prayer[lang] },
  ][stage];
  const savedNote = mood ? journalEntries.find(entry =>
    entry.dateKey === dateKey && entry.source?.type === 'mood' && entry.source.mood === mood
  ) : undefined;

  return (
    <View style={detailStyles.wrap}>
      <Text accessibilityRole="header" style={detailStyles.heading}>
        {mood && panel ? t.moods[mood] : t.moodTitle}
      </Text>
      {mood && panel ? (
        <>
          <MomentTabs stage={stage} labels={[t.stageTabs[0], t.moodExplanation, t.stageTabs[2]]} onStageChange={setStage} />
          <View style={detailStyles.card}>
            <Text accessibilityRole="header" style={detailStyles.eyebrow}>{panel.title}</Text>
            <Text style={styles.reading}>{panel.body}</Text>
            {stage === 0 && <BibleReaderLink reference={panel.title} lang={lang} onRead={onReadVerse} />}
          </View>
          <MoodNote key={`${dateKey}-${mood}`} lang={lang} savedText={savedNote?.text}
            onSave={(text) => onSaveNote(text, mood)} />
          <Pressable accessibilityRole="button" onPress={() => setMood(null)}
            style={({ pressed }) => [styles.back, pressed && detailStyles.pressed]}>
            <Text style={styles.backText}>{t.moodBack}</Text>
          </Pressable>
        </>
      ) : (
        <View style={[detailStyles.card, styles.choices]}>
          {moods.map((choice, index) => (
            <View key={choice}>
              {index > 0 && <View style={detailStyles.divider} />}
              <Pressable accessibilityRole="button" accessibilityLabel={t.moods[choice]}
                onPress={() => {
                  setStage(0);
                  setMood(choice);
                }}
                style={({ pressed }) => [detailStyles.actionRow, styles.choiceRow, pressed && detailStyles.pressed]}>
                <Text style={detailStyles.actionRowText}>{t.moods[choice]}</Text>
                <Text aria-hidden style={detailStyles.actionRowArrow}>›</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function MoodNote({ lang, savedText, onSave }: {
  lang: Lang;
  savedText?: string;
  onSave: (text: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<'idle' | 'saving' | 'error'>('idle');
  const savePending = useRef(false);
  const t = strings[lang];
  const trimmed = draft.trim();
  const saving = status === 'saving';
  const disabled = !trimmed || saving;

  async function saveNote() {
    if (!trimmed || savePending.current) return;
    savePending.current = true;
    setStatus('saving');
    try {
      await onSave(trimmed);
      setDraft('');
      setEditing(false);
      setStatus('idle');
      Keyboard.dismiss();
    } catch {
      setStatus('error');
    } finally {
      savePending.current = false;
    }
  }

  if (savedText && !editing) {
    return (
      <View style={[detailStyles.card, styles.noteConfirmation]}>
        <Text accessibilityLiveRegion="polite" style={styles.noteStatus}>{t.journalSaved}</Text>
        <Pressable accessibilityRole="button" onPress={() => {
          setDraft(savedText);
          setEditing(true);
        }} style={({ pressed }) => [styles.noteEdit, pressed && detailStyles.pressed]}>
          <Text style={styles.noteButtonText}>{t.moodNoteEdit}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={detailStyles.card}>
      <Text accessibilityRole="header" style={styles.noteTitle}>{t.moodNote}</Text>
      <TextInput
        accessibilityLabel={t.moodNote}
        value={draft}
        onChangeText={(text) => {
          if (savePending.current) return;
          setDraft(text);
          setStatus('idle');
        }}
        placeholder={t.moodNotePlaceholder}
        placeholderTextColor="#73614d"
        editable={!saving}
        multiline
        style={styles.noteInput}
      />
      <View style={styles.noteActions}>
        {editing && (
          <Pressable accessibilityRole="button" disabled={saving} onPress={() => {
            setEditing(false);
            setDraft('');
            setStatus('idle');
            Keyboard.dismiss();
          }} style={({ pressed }) => [styles.noteEdit, pressed && detailStyles.pressed]}>
            <Text style={styles.noteButtonText}>{t.settingsCancel}</Text>
          </Pressable>
        )}
        <Pressable accessibilityRole="button" aria-busy={saving} disabled={disabled}
          onPress={saveNote} style={({ pressed }) => [styles.noteButton, disabled && styles.noteButtonDisabled, pressed && detailStyles.pressed]}>
          <Text style={styles.noteButtonText}>{saving ? t.journalSaving : t.moodNoteSave}</Text>
        </Pressable>
      </View>
      {status === 'error' && (
        <Text accessibilityLiveRegion="polite" style={styles.noteError}>{t.journalSaveError}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  entry: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 },
  entryText: { color: '#fff0d2', fontFamily: fonts.medium, fontSize: 14.5,
    textShadowColor: '#17221dd9', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 5 },
  choices: { gap: 0, paddingVertical: 5 },
  choiceRow: { minHeight: 48, gap: 8 },
  reading: { color: '#47392b', fontFamily: fonts.regular, fontSize: 16, lineHeight: 23 },
  noteTitle: { color: '#2b221a', fontFamily: fonts.semibold, fontSize: 16 },
  noteInput: {
    minHeight: 72, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9, backgroundColor: '#f3e8d2',
    color: '#2b221a', fontFamily: fonts.regular, fontSize: 15, lineHeight: 21, textAlignVertical: 'top',
  },
  noteButton: {
    justifyContent: 'center', minHeight: 44, paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 16, backgroundColor: '#ebc278',
  },
  noteButtonDisabled: { opacity: 0.55 },
  noteButtonText: { color: '#3b2610', fontFamily: fonts.semibold, fontSize: 14, textAlign: 'center' },
  noteActions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8 },
  noteConfirmation: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' },
  noteEdit: { minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' },
  noteStatus: { color: '#4d6249', fontFamily: fonts.medium, fontSize: 14 },
  noteError: { color: '#9a4326', fontFamily: fonts.medium, fontSize: 14 },
  back: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 14 },
  backText: {
    color: '#fff0d2', fontFamily: fonts.medium, fontSize: 14.5, textAlign: 'center',
    textShadowColor: '#101914cc', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 5,
  },
});
