'use dom';

import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from 'react';
import { formatBibleReference, type BibleFragment, type BibleReading } from './bible';
import { strings, type Lang } from './i18n';

type Summary = { title: string; paragraphs: readonly string[] };

export type BibleReadingTextProps = {
  lang: Lang;
  editionLang: Lang;
  textSize: number;
  canSave: boolean;
  onSave: (fragment: BibleFragment, note: string) => Promise<void>;
  dom?: import('expo/dom').DOMProps;
} & ({
  readings: BibleReading[];
  chapterIndex: number | null;
  onChapterChange: (index: number | null) => Promise<void>;
  onRetry: () => Promise<void>;
  onFullChapterRead: (index: number) => Promise<void>;
  summary?: never;
} | {
  summary: Summary;
  readings?: never;
  chapterIndex?: never;
  onChapterChange?: never;
  onRetry?: never;
  onFullChapterRead?: never;
});

const noReadings: BibleReading[] = [];

export default function BibleReadingText({ readings = noReadings, lang, editionLang, chapterIndex = null, textSize, onChapterChange, onRetry, canSave, onSave, onFullChapterRead, summary }: BibleReadingTextProps) {
  const t = strings[lang];
  const scroll = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const previousScroll = useRef(0);
  const savePending = useRef(false);
  const [selection, setSelection] = useState<BibleFragment | null>(null);
  const [draft, setDraft] = useState<BibleFragment | null>(null);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const visible = chapterIndex === null ? readings : [readings[chapterIndex]];
  const chapterPage = visible.length === 1 && (chapterIndex !== null || visible[0].passage.firstVerse === undefined);
  const fullChapterLoaded = visible.some(({ passage, verses }) =>
    (chapterIndex !== null || passage.firstVerse === undefined) && Boolean(verses?.length),
  );
  const recordFullChapter = useEffectEvent((index: number) => onFullChapterRead?.(index));

  // A chapter counts as read once it has been scrolled to the end, or right away when it fits on screen.
  useEffect(() => {
    const viewport = scroll.current;
    if (!fullChapterLoaded || !viewport) return;
    const remaining = new Set(viewport.querySelectorAll<HTMLElement>('[data-full-chapter]'));
    function checkEnd() {
      if (!viewport || !remaining.size) return;
      const bounds = viewport.getBoundingClientRect();
      for (const section of remaining) {
        const bottom = section.getBoundingClientRect().bottom;
        if (bottom < bounds.top || bottom > bounds.bottom + 24) continue;
        remaining.delete(section);
        void recordFullChapter(Number(section.dataset.fullChapter));
      }
    }
    const frame = requestAnimationFrame(checkEnd);
    viewport.addEventListener('scroll', checkEnd, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener('scroll', checkEnd);
    };
  }, [fullChapterLoaded, chapterIndex, readings, textSize]);

  useEffect(() => {
    if (!canSave) return;
    function updateSelection() {
      const current = document.getSelection();
      const fragment = current && scroll.current ? readSelection(current, scroll.current, readings, summary?.title) : null;
      setSelection(fragment);
      if (fragment) setStatus(current => current === 'saved' ? 'idle' : current);
    }
    document.addEventListener('selectionchange', updateSelection);
    return () => document.removeEventListener('selectionchange', updateSelection);
  }, [canSave, readings, summary?.title]);

  useEffect(() => {
    if (chapterIndex === null) {
      scroll.current?.scrollTo({ top: previousScroll.current });
      return;
    }
    const viewport = scroll.current;
    const first = readings[chapterIndex].passage.firstVerse;
    const verse = viewport?.querySelector(`[data-verse="${first}"]`);
    if (viewport && verse) {
      const position = viewport.scrollTop + verse.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
      viewport.scrollTo({ top: Math.max(0, position - 12) });
    }
  }, [chapterIndex, readings]);

  useEffect(() => {
    if (draft) dialog.current?.focus();
  }, [draft]);

  function openChapter(index: number) {
    previousScroll.current = scroll.current?.scrollTop ?? 0;
    document.getSelection()?.removeAllRanges();
    void onChapterChange?.(index);
  }

  function prepareSave() {
    if (!selection) return;
    setDraft(selection);
    setNote('');
    setStatus('idle');
    document.getSelection()?.removeAllRanges();
  }

  function cancelSave() {
    if (savePending.current) return;
    setDraft(null);
    setStatus('idle');
  }

  async function saveFragment() {
    if (!draft || savePending.current) return;
    savePending.current = true;
    setStatus('saving');
    try {
      await onSave(draft, note);
      setDraft(null);
      setStatus('saved');
    } catch {
      setStatus('error');
    } finally {
      savePending.current = false;
    }
  }

  return (
    <div className={summary ? 'bible-reader summary-reader' : chapterIndex !== null ? 'bible-reader bible-reader-chapter' : 'bible-reader'} lang={lang}
      style={{ '--reader-size': `${textSize}px` } as CSSProperties}>
      <style>{readerStyles + (process.env.EXPO_DOM_HOST_OS ? nativeViewportStyles : '')}</style>
      <div className="reader-surface" inert={Boolean(draft)}>
        {canSave && chapterIndex !== null && Boolean(readings[chapterIndex].verses?.length) && (
          <p className="reader-chapter-hint">{t.selectBibleText}</p>
        )}
        <div className="reader-scroll" ref={scroll}>
          <main className={`reader-page${chapterPage ? ' reader-page-chapter' : ''}`}>
            {summary && (
              <section className="reader-passage">
                <h1>{summary.title}</h1>
                <p className="reader-hint">{t.selectBibleText}</p>
                <div data-reading="summary">
                  {summary.paragraphs.map((paragraph, index) => (
                    <p key={index} data-verse={index} className="reader-verse reader-summary-paragraph">
                      <span className="reader-verse-text">{paragraph}</span>
                    </p>
                  ))}
                </div>
              </section>
            )}
            {visible.map(({ passage, verses }, index) => {
              const { bookName, chapter, firstVerse, lastVerse } = passage;
              const isChapter = chapterIndex !== null || firstVerse === undefined;
              const reference = isChapter ? formatBibleReference(bookName, chapter)
                : formatBibleReference(bookName, chapter, firstVerse, lastVerse);
              const displayed = isChapter ? verses : verses?.filter(v => v.number >= firstVerse && v.number <= (lastVerse ?? firstVerse));
              return (
                <section key={reference} className="reader-passage"
                  data-full-chapter={isChapter && displayed?.length ? chapterIndex ?? index : undefined}>
                  {chapterIndex === null && <h1>{reference}</h1>}
                  {displayed?.length ? (
                    <>
                      {canSave && isChapter && chapterIndex === null && <p className="reader-hint">{t.selectBibleText}</p>}
                      <div className="reader-text" data-reading={chapterIndex ?? index} lang={editionLang}>
                        {displayed.map(verse => (
                          <p key={verse.number} data-verse={verse.number}
                            className={isChapter && firstVerse !== undefined && verse.number >= firstVerse && verse.number <= (lastVerse ?? firstVerse) ? 'reader-verse focused' : 'reader-verse'}>
                            <span className="reader-number" aria-hidden="true">{verse.number}</span>
                            <span className="reader-verse-text">{verse.text}</span>
                          </p>
                        ))}
                      </div>
                      {!isChapter && (
                        <div className="reader-passage-footer">
                          <button className="reader-chapter-button" onClick={() => openChapter(index)}>
                            {canSave ? t.readBibleChapter : t.readWholeBibleChapter}<span aria-hidden="true">›</span>
                          </button>
                          {canSave && <p className="reader-hint">{t.selectBibleText}</p>}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <p className="reader-hint" role="status">{t.bibleLoadError}</p>
                      <button className="reader-link" onClick={() => void onRetry?.()}>{t.retryBible}</button>
                    </>
                  )}
                </section>
              );
            })}
          </main>
        </div>
      </div>
      {canSave && selection && !draft && (
        <div className="reader-actions">
          <span>{selection.reference}</span>
          <button className="reader-save" onPointerDown={event => event.preventDefault()} onClick={prepareSave}>{t.saveA11y}</button>
        </div>
      )}
      {status === 'saved' && <div className="reader-actions reader-confirmation" role="status">{t.passageSaved}</div>}
      {canSave && draft && (
        <div className="reader-shade">
          <div className="reader-dialog" role="dialog" aria-modal="true" aria-label={t.savePassage}
            tabIndex={-1} ref={dialog} onKeyDown={event => {
              if (event.key === 'Escape') {
                event.stopPropagation();
                cancelSave();
              }
            }}>
            <h2>{draft.reference}</h2>
            <blockquote lang={editionLang}>{draft.text}</blockquote>
            <label htmlFor="passage-note">{t.passageNote}</label>
            <textarea id="passage-note" rows={3} value={note} maxLength={2000} disabled={status === 'saving'}
              onChange={event => setNote(event.target.value)} />
            {status === 'error' && <p className="reader-error" role="alert">{t.passageSaveError}</p>}
            <div className="reader-dialog-actions">
              <button className="reader-link" disabled={status === 'saving'} onClick={cancelSave}>{t.settingsCancel}</button>
              <button className="reader-save" disabled={status === 'saving'} onClick={() => void saveFragment()}>
                {status === 'saving' ? t.journalSaving : t.savePassage}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function readSelection(selection: Selection, reader: HTMLElement, readings: BibleReading[], summaryTitle?: string): BibleFragment | null {
  if (selection.isCollapsed || !selection.rangeCount) return null;
  const range = selection.getRangeAt(0);
  if (!reader.contains(range.startContainer) || !reader.contains(range.endContainer)) return null;
  const start = range.startContainer.parentElement?.closest<HTMLElement>('[data-reading]');
  const end = range.endContainer.parentElement?.closest<HTMLElement>('[data-reading]');
  if (!start || start !== end) return null;

  const fragments: { verse: number; text: string }[] = [];
  for (const element of start.querySelectorAll<HTMLElement>('[data-verse]')) {
    const text = element.querySelector('.reader-verse-text')?.firstChild;
    if (!(text instanceof Text) || !range.intersectsNode(text)) continue;
    const from = range.startContainer === text ? range.startOffset : 0;
    const to = range.endContainer === text ? range.endOffset : text.length;
    const excerpt = text.data.slice(from, to).trim();
    if (excerpt) fragments.push({ verse: Number(element.dataset.verse), text: excerpt });
  }
  if (!fragments.length) return null;
  if (summaryTitle && start.dataset.reading === 'summary') {
    return { reference: summaryTitle, text: fragments.map(fragment => fragment.text).join('\n\n') };
  }
  const { passage } = readings[Number(start.dataset.reading)];
  return {
    reference: formatBibleReference(passage.bookName, passage.chapter, fragments[0].verse, fragments.at(-1)?.verse),
    text: fragments.map(fragment => fragment.text).join('\n'),
  };
}

const readerStyles = `
.summary-reader .reader-page { padding: 0 12px; }
.summary-reader .reader-passage { background: transparent; padding: 0; border: 0; box-shadow: none; }
.summary-reader .reader-passage h1 { font: bold 1.24rem/1.2 Georgia, serif; text-align: center; color: #543821; }
.summary-reader .reader-hint { width: fit-content; margin: 0 auto 6px; border-radius: 6px; color: #3e533f; background: #e6e9d8; padding: 2px 7px; font-size: .79rem; text-align: center; }
.summary-reader .reader-summary-paragraph { color: #251e17; line-height: 1.38; padding: .45rem 0; }
.summary-reader .reader-actions { margin: 0 5px; padding: 4px 9px; font-size: .84rem; }
.summary-reader .reader-shade { padding: 0; border-radius: 12px; }
.bible-reader { position: relative; display: flex; flex-direction: column; width: 100%; height: 100%; min-height: 0; color: #382e23; font: 1rem/1.5 Baloo2_400Regular, system-ui, sans-serif; }
.bible-reader *, .bible-reader *::before, .bible-reader *::after { box-sizing: border-box; }
.reader-surface { display: flex; flex-direction: column; flex: 1; min-height: 0; }
.reader-scroll { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: #a4896190 transparent; }
@supports selector(::-webkit-scrollbar) {
  .reader-scroll { scrollbar-width: auto; scrollbar-color: auto; }
  .reader-scroll::-webkit-scrollbar { width: 5px; }
  .reader-scroll::-webkit-scrollbar-track { background: transparent; }
  .reader-scroll::-webkit-scrollbar-thumb { background: #a4896190; border-radius: 8px; }
  .reader-scroll::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
.reader-page { margin-inline: auto; padding: clamp(20px, 7vh, 54px) 18px 24px; }
.reader-page-chapter { padding-top: 8px; }
.bible-reader-chapter .reader-surface { margin: 4px 18px 12px; overflow: hidden; border: 1px solid #ffffffc4; border-radius: 24px; background: #fcf6ea; box-shadow: 0px 12px 28px #0a141052; }
.reader-chapter-hint { margin: 0; padding: 8px 15px; border-bottom: 1px solid #e7dac2; background: #f7edd9; color: #6a5947; font-size: .9rem; }
.bible-reader-chapter .reader-page { padding: 14px 14px 24px; }
.bible-reader-chapter .reader-passage { padding: 0; border: 0; background: transparent; box-shadow: none; }
.reader-actions { display: flex; align-items: center; justify-content: space-between; gap: .75rem; margin: 0 18px 12px; padding: .5rem .85rem; border: 1px solid #ffffffc4; border-radius: 20px; background: #fcf6ea; color: #564536; box-shadow: 0px 8px 20px #111a154d; font-weight: 600; }
.reader-confirmation { color: #3e573a; font-weight: 500; }
.reader-passage { padding: 20px clamp(15px, 4vw, 23px) 18px; border: 1px solid #ffffffc4; border-radius: 24px; background: #fcf6ea; box-shadow: 0px 12px 28px #0a141052; }
.reader-passage + .reader-passage { margin-top: 14px; }
.reader-passage h1, .reader-dialog h2 { font: 600 1.4rem/1.25 Baloo2_600SemiBold, system-ui, sans-serif; margin: 0 0 .5rem; color: #33281e; }
.reader-hint { color: #6a5947; font-size: .9rem; margin: 0 0 .5rem; }
.reader-passage-footer { display: flex; flex-wrap: wrap; align-items: center; gap: 7px 12px; margin-top: 12px; padding-top: 12px; border-top: 1px solid #e7dac2; }
.reader-passage-footer .reader-hint { margin: 0; }
.reader-verse { position: relative; margin: 0; padding: .55rem .25rem .55rem 2rem; border-radius: .6rem; font: var(--reader-size, 1.25rem)/1.6 Georgia, serif; white-space: pre-line; overflow-wrap: break-word; }
.reader-verse.focused { background: #f3ead4; scroll-margin-top: .6rem; }
.reader-summary-paragraph { padding-left: 0; }
.reader-number { position: absolute; top: .85rem; left: 0; min-width: 23px; padding: .28rem .3rem; text-align: center; border-radius: 20px; color: #705331; background: #f1e4cb; font: 600 .75rem/1 Baloo2_600SemiBold, system-ui, sans-serif; user-select: none; }
.reader-verse-text { user-select: text; -webkit-user-select: text; }
.reader-verse-text::selection { color: #232c20; background: #d3dfbb; }
.bible-reader button { min-height: 44px; cursor: pointer; font: 600 .9375rem/1.2 Baloo2_600SemiBold, system-ui, sans-serif; }
.bible-reader button:disabled { opacity: .55; }
.reader-link { color: #684b2d; background: transparent; border: 0; padding: .5rem .25rem; text-decoration: underline; text-underline-offset: .175em; }
.reader-chapter-button { display: inline-flex; align-items: center; gap: 9px; color: #563b1e; background: #f3e5c8; border: 1px solid #ebd8b6; padding: .5rem .85rem; border-radius: 22px; }
.reader-chapter-button span { font-size: 1.2rem; }
.reader-chapter-button:hover { background: #f1ddb1; }
.reader-save { color: #302215; background: #ebc278; border: 0; padding: .65rem 1rem; border-radius: 100px; }
.reader-shade { position: absolute; inset: 0; z-index: 1; display: grid; place-items: center; padding: 1rem; background: #111a158a; }
.reader-dialog { width: min(100%, 30rem); max-height: 100%; overflow: auto; border: 1px solid #ffffffc4; border-radius: 24px; padding: 1.125rem; background: #fcf6ea; box-shadow: 0px 12px 26px #0a141052; }
.reader-dialog blockquote { margin: 0 0 .875rem; border-left: 3px solid #c7ad78; padding-left: .75rem; color: #47392b; white-space: pre-wrap; overflow-wrap: break-word; max-height: 8rem; overflow: auto; }
.reader-dialog label { display: block; font-size: .9rem; font-weight: 600; margin-bottom: .35rem; }
.reader-dialog textarea { display: block; width: 100%; resize: vertical; font: inherit; color: #382e23; background: #fffaf1; border: 1px solid #cbbba2; border-radius: .625rem; padding: .5rem; }
.reader-dialog-actions { margin-top: .75rem; display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; justify-content: end; }
.reader-error { margin: .5rem 0 0; color: #913b25; font-size: .9rem; }
`;

const nativeViewportStyles = 'html, body { margin: 0; } .bible-reader { height: 100vh; height: 100dvh; }';
