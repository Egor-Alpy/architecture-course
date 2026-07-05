import { useMemo, useState } from 'react';
import type { QuizConfig, QuizChoice } from './types';
import styles from './styles.module.css';

const STORAGE = 'ac:quiz-scores';

function saveScore(id: string, score: { correct: number; total: number }) {
  try {
    const raw = localStorage.getItem(STORAGE);
    const map = raw ? JSON.parse(raw) : {};
    map[id] = { ...score, at: Date.now() };
    localStorage.setItem(STORAGE, JSON.stringify(map));
  } catch {
    // ignore
  }
}

interface Props {
  config: QuizConfig;
}

export default function Quiz({ config }: Props) {
  const [answers, setAnswers] = useState<Record<string, Set<string>>>({});
  const [submitted, setSubmitted] = useState(false);

  const stats = useMemo(() => {
    let correct = 0;
    for (const q of config.questions) {
      const picked = answers[q.id] ?? new Set<string>();
      const isRight =
        q.choices.every((c) => (c.correct ? picked.has(c.id) : !picked.has(c.id))) &&
        picked.size > 0;
      if (isRight) correct += 1;
    }
    return { correct, total: config.questions.length };
  }, [answers, config]);

  const toggle = (qid: string, cid: string, single: boolean) => {
    setSubmitted(false);
    setAnswers((prev) => {
      const cur = new Set(prev[qid] ?? []);
      if (single) {
        cur.clear();
        cur.add(cid);
      } else if (cur.has(cid)) {
        cur.delete(cid);
      } else {
        cur.add(cid);
      }
      return { ...prev, [qid]: cur };
    });
  };

  const submit = () => {
    setSubmitted(true);
    saveScore(config.id, { correct: stats.correct, total: stats.total });
  };

  const reset = () => {
    setSubmitted(false);
    setAnswers({});
  };

  return (
    <div className={styles.quiz}>
      <div className={styles.head}>
        <p className={styles.eyebrow}>Мини-quiz · закрепить</p>
        <h3 className={styles.title}>Проверьте себя</h3>
      </div>

      <ol className={styles.list}>
        {config.questions.map((q, idx) => {
          const single = q.kind !== 'multiple';
          const picked = answers[q.id] ?? new Set<string>();
          return (
            <li key={q.id} className={styles.q}>
              <p className={styles.prompt}>
                <span className={styles.qNum}>Q{idx + 1}.</span> {q.prompt}
              </p>
              <ul className={styles.choices}>
                {q.choices.map((c) => (
                  <ChoiceRow
                    key={c.id}
                    choice={c}
                    picked={picked.has(c.id)}
                    submitted={submitted}
                    single={single}
                    onToggle={() => toggle(q.id, c.id, single)}
                  />
                ))}
              </ul>
            </li>
          );
        })}
      </ol>

      <div className={styles.controls}>
        {!submitted ? (
          <button
            type="button"
            className={styles.btnPrimary}
            onClick={submit}
            disabled={Object.keys(answers).length === 0}
          >
            Проверить
          </button>
        ) : (
          <>
            <span className={styles.result}>
              <span className={styles.resultBig}>{stats.correct}</span>
              <span className={styles.resultSep}>из</span>
              <span className={styles.resultBig}>{stats.total}</span>
              <span className={styles.resultLabel}>верно</span>
            </span>
            <button type="button" className={styles.btnGhost} onClick={reset}>
              Заново
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function ChoiceRow({
  choice,
  picked,
  submitted,
  single,
  onToggle,
}: {
  choice: QuizChoice;
  picked: boolean;
  submitted: boolean;
  single: boolean;
  onToggle: () => void;
}) {
  const showOk = submitted && choice.correct;
  const showBad = submitted && picked && !choice.correct;

  return (
    <li>
      <label
        className={`${styles.choice} ${picked ? styles.choicePicked : ''} ${
          showOk ? styles.choiceOk : ''
        } ${showBad ? styles.choiceBad : ''}`}
      >
        <input
          type={single ? 'radio' : 'checkbox'}
          name={`quiz-${choice.id}`}
          checked={picked}
          onChange={onToggle}
          disabled={submitted}
          className={styles.input}
        />
        <span className={styles.marker} aria-hidden="true">
          {picked ? '■' : '□'}
        </span>
        <span className={styles.label}>{choice.label}</span>
        {submitted && choice.explanation && (choice.correct || picked) && (
          <span className={styles.explain}>{choice.explanation}</span>
        )}
      </label>
    </li>
  );
}
