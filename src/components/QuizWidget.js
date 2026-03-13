'use client';

import { useState, useEffect } from 'react';
import { useLang } from '@/context/LanguageContext';
import styles from './QuizWidget.module.css';

export default function QuizWidget({ tool }) {
  const { t } = useLang();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    async function fetchQuiz() {
      try {
        const res = await fetch(`/api/quizzes?tool=${tool}`);
        const data = await res.json();
        if (data.success) setQuestions(data.data);
      } catch (e) {
        console.error('Quiz fetch error:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchQuiz();
  }, [tool]);

  const getUsername = () => {
    const cookie = document.cookie.split('; ').find(row => row.startsWith('auth_role='));
    // Try to read from a username cookie we set at login
    const userCookie = document.cookie.split('; ').find(row => row.startsWith('auth_user='));
    return userCookie?.split('=')[1] || 'anonymous';
  };

  const handleSelect = (option) => {
    if (selected) return;
    setSelected(option);
    const q = questions[currentIndex];
    if (option === q.correct_answer) {
      setFeedback('correct');
      setScore(prev => prev + 1);
    } else {
      setFeedback('incorrect');
    }
  };

  const nextQuestion = () => {
    if (currentIndex + 1 >= questions.length) {
      setQuizCompleted(true);
      submitScore();
      return;
    }
    setSelected(null);
    setFeedback('');
    setCurrentIndex(prev => prev + 1);
  };

  const submitScore = async () => {
    if (submitted) return;
    const finalScore = score + (feedback === 'correct' ? 0 : 0); // score already incremented
    try {
      await fetch('/api/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: getUsername(),
          tool,
          score: score,
          total: questions.length,
        })
      });
      setSubmitted(true);
    } catch (e) {
      console.error('Failed to submit score:', e);
    }
  };

  const restartQuiz = () => {
    setCurrentIndex(0);
    setSelected(null);
    setFeedback('');
    setScore(0);
    setQuizCompleted(false);
    setSubmitted(false);
  };

  if (loading) return <div className={styles.loading}>{t.quiz.loading}</div>;
  if (questions.length === 0) return <div className={styles.loading}>{t.quiz.noQuestions}</div>;

  if (quizCompleted) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className={`glass-panel ${styles.quizContainer}`}>
        <h3 className={styles.quizTitle}>🎉 {t.admin.finishQuiz}</h3>
        <div style={{ textAlign: 'center', padding: '32px 0' }}>
          <div style={{ fontSize: '4rem', fontWeight: 700, background: 'linear-gradient(90deg, var(--primary-color), var(--accent-color))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '8px' }}>
            {pct}%
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '8px' }}>
            {score} / {questions.length} {t.admin.correctAnswers}
          </p>
          <p style={{ color: pct >= 80 ? 'var(--success-color)' : pct >= 50 ? '#f59e0b' : 'var(--error-color)', fontWeight: 600, fontSize: '1.1rem' }}>
            {pct >= 80 ? t.admin.excellent : pct >= 50 ? t.admin.goodEffort : t.admin.keepStudying}
          </p>
          <button className="btn-primary" onClick={restartQuiz} style={{ marginTop: '24px', padding: '12px 32px' }}>
            {t.admin.retryQuiz}
          </button>
        </div>
      </div>
    );
  }

  const q = questions[currentIndex];
  const options = [q.answer_option_1, q.answer_option_2, q.answer_option_3, q.answer_option_4];

  return (
    <div className={`glass-panel ${styles.quizContainer}`}>
      <h3 className={styles.quizTitle}>{t.quiz.title}</h3>
      <p className={styles.questionCount}>{t.quiz.question} {currentIndex + 1} {t.quiz.of} {questions.length}</p>
      <p className={styles.questionText}>{q.question_text}</p>
      <div className={styles.options}>
        {options.map((opt, i) => (
          <button
            key={i}
            className={`${styles.option} ${selected === opt ? (opt === q.correct_answer ? styles.correct : styles.incorrect) : ''}`}
            onClick={() => handleSelect(opt)}
            disabled={!!selected}
          >
            {opt}
          </button>
        ))}
      </div>
      {feedback && (
        <p className={`${styles.feedback} ${feedback === 'correct' ? styles.correct : styles.incorrect}`}>
          {feedback === 'correct' ? t.quiz.correct : `${t.quiz.incorrect} ${q.correct_answer}`}
        </p>
      )}
      {selected && (
        <button className="btn-primary" onClick={nextQuestion} style={{ marginTop: '16px' }}>
          {currentIndex + 1 >= questions.length ? `🏁 ${t.admin.finishQuiz}` : t.quiz.next}
        </button>
      )}
    </div>
  );
}
