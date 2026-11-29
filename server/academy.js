import { lessons } from './lesson-data.js';
import { courses, missions, labVersion } from '../shared/catalog.js';
import { evaluateLab, replay, validAction } from '../shared/simulator.js';

export { lessons };
export const targets = new Map([...lessons, ...missions].map((item) => [item.id, item]));

export const catalog = {
  courses,
  missions,
  lessons: lessons.map(({ questions, ...lesson }) => ({
    ...lesson,
    questions: questions.map(({ prompt, options }) => ({ prompt, options })),
  })),
  labVersion,
};

const dayInJakarta = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const empty = () => ({ completed: {}, studyDays: [], lastTarget: null });
const day = (now) => dayInJakarta.format(now);

export function dashboard(record = empty(), now = new Date()) {
  const done = Object.keys(record.completed);
  const badges = missions
    .filter((mission) => done.includes(mission.id))
    .map((mission) => mission.course);
  const dates = new Set(record.studyDays);
  let cursor = Date.parse(day(now) + 'T00:00:00Z');
  const dateAt = (time) => new Date(time).toISOString().slice(0, 10);
  if (!dates.has(dateAt(cursor))) cursor -= 86400000;
  let streak = 0;
  while (dates.has(dateAt(cursor))) {
    streak++;
    cursor -= 86400000;
  }
  return {
    completed: done,
    badges,
    streak,
    xp:
      done.reduce((sum, id) => sum + (id.startsWith('MC') ? 50 : 25), 0) +
      (record.finalTask?.status === 'approved' ? 100 : 0),
    lastTarget: record.lastTarget,
  };
}

export function prerequisites(record, target) {
  if (target.questions) return [];
  return lessons
    .filter((lesson) => lesson.course === target.course && !record?.completed[lesson.id])
    .map((lesson) => lesson.id);
}

export function assess(target, body, phase = 'complete') {
  const { answers, actions, version } = body ?? {};
  if (version !== labVersion)
    return { status: 409, error: 'Versi lab berubah. Muat ulang halaman dan coba lagi.' };
  if (
    phase !== 'quiz' &&
    (!Array.isArray(actions) || actions.length > 80 || !actions.every(validAction))
  ) {
    return { status: 400, error: 'Gunakan paling banyak 80 aksi yang didukung per percobaan.' };
  }
  if (
    phase !== 'lab' &&
    (!Array.isArray(answers) ||
      answers.length !== (target.questions?.length ?? 0) ||
      !answers.every((answer) => Number.isInteger(answer) && answer >= 0 && answer <= 2))
  ) {
    return { status: 400, error: 'Pilih satu jawaban untuk setiap soal.' };
  }
  const lab = phase === 'quiz' ? null : evaluateLab(replay(target.id, actions));
  const questions = (phase === 'lab' ? [] : (target.questions ?? [])).map((question, index) => ({
    correct: question.correct === answers[index],
    explanation:
      question.correct === answers[index]
        ? question.explanation
        : 'Coba baca lagi contoh pada materi, lalu pilih jawaban lain.',
  }));
  return {
    status: 200,
    passed: (!lab || lab.passed) && questions.every((question) => question.correct),
    lab,
    questions,
  };
}

export function finishAttempt(previous = empty(), target, result, now) {
  const missing = prerequisites(previous, target);
  if (missing.length) return { record: previous, missing };
  const record = { ...previous, lastTarget: target.id };
  let award = 0;
  if (result.passed && !previous.completed[target.id]) {
    record.completed = { ...previous.completed, [target.id]: now.toISOString() };
    record.studyDays = [...new Set([...previous.studyDays, day(now)])];
    award = target.questions ? 25 : 50;
  }
  return { record, award };
}
