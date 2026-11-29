import { labVersion } from '../shared/catalog.js';
import { validAction } from '../shared/simulator.js';
import { readStored } from './storage.js';

export const draftKey = (scope, id) => 'ba.draft.' + scope + '.' + id;

export function readDraft(scope, lesson) {
  try {
    const draft = JSON.parse(readStored(draftKey(scope, lesson.id)));
    if (
      draft?.version !== labVersion ||
      !Array.isArray(draft.answers) ||
      draft.answers.length > (lesson.questions?.length ?? 0) ||
      !draft.answers.every(
        (answer) => answer === null || (Number.isInteger(answer) && answer >= 0 && answer <= 2),
      ) ||
      !Array.isArray(draft.actions) ||
      draft.actions.length > 80 ||
      !draft.actions.every(validAction) ||
      !['simulation', 'powershell'].includes(draft.mode)
    )
      return null;
    return draft;
  } catch {
    return null;
  }
}
