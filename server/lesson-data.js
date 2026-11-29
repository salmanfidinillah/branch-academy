import { readFileSync } from 'node:fs';

const index = JSON.parse(readFileSync(new URL('./lessons.json', import.meta.url), 'utf8'));
export const lessons = index.map((lesson) => ({
  ...lesson,
  body: readFileSync(new URL('./content/' + lesson.id + '.md', import.meta.url), 'utf8').trim(),
}));
