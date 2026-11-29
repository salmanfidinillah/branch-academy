import { randomBytes } from 'node:crypto';

const date = () => new Date().toISOString();
const allBadges = (record) =>
  ['MC01', 'MC02', 'MC03', 'MC04', 'MC05'].every((id) => record.completed[id]);
const requiredChecks = ['repository', 'author', 'merged', 'base', 'criteria'];
const invalid = (status, message) => Object.assign(new Error(message), { status, public: true });
const clean = (value) => (typeof value === 'string' ? value.trim() : '');
const repoSegment = /^[a-zA-Z0-9_.-]{1,100}$/;
const githubUser = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

export function initLearner(record, viewer) {
  if (record?.reviewCode) return record;
  return {
    completed: {},
    studyDays: [],
    lastTarget: null,
    ...record,
    reviewCode: randomBytes(10).toString('hex').toUpperCase(),
    profile: {
      nickname: clean(viewer.name).slice(0, 60),
      bio: '',
      experience: '',
      onboarded: false,
      ...record?.profile,
    },
  };
}

export function account(record, viewer) {
  return {
    profile: { bio: '', ...record.profile },
    reviewCode: record.reviewCode,
    eligible: allBadges(record),
    finalTask: visibleTask(record.finalTask),
    certificate: record.certificate ?? null,
    reviewer: viewer.reviewer,
    email: viewer.email ?? '',
    photo: viewer.photo ?? '',
  };
}

export function updateProfile(record, input) {
  const nickname = clean(input?.nickname);
  const experience =
    input?.experience === undefined ? (record.profile?.experience ?? '') : clean(input.experience);
  const bio = input?.bio === undefined ? (record.profile?.bio ?? '') : clean(input.bio);
  if (bio.length > 300 || (input?.bio !== undefined && typeof input.bio !== 'string'))
    throw invalid(400, 'Bio maksimal 300 karakter.');
  if (nickname.length > 60 || !['', 'baru', 'dasar', 'kolaborasi'].includes(experience)) {
    throw invalid(400, 'Gunakan nama hingga 60 karakter dan pilih pengalaman yang tersedia.');
  }
  return { ...record, profile: { ...record.profile, nickname, bio, experience, onboarded: true } };
}

export function githubLink(value, kind) {
  const parsed =
    /^(?:https:\/\/github\.com)\/([^/?#]+)\/([^/?#]+)\/(issues|pull)\/([1-9]\d{0,11})\/?$/i.exec(
      clean(value),
    );
  if (
    !parsed ||
    parsed[3].toLowerCase() !== kind ||
    !githubUser.test(parsed[1]) ||
    !repoSegment.test(parsed[2]) ||
    ['.', '..'].includes(parsed[2])
  ) {
    throw invalid(
      400,
      'Masukkan tautan GitHub ' + (kind === 'issues' ? 'issue' : 'pull request') + ' yang lengkap.',
    );
  }
  const repository = parsed[1].toLowerCase() + '/' + parsed[2].toLowerCase();
  return { url: 'https://github.com/' + repository + '/' + kind + '/' + parsed[4], repository };
}

export function assignTask(record, input, reviewer) {
  if (!allBadges(record))
    throw invalid(409, 'Lima badge diperlukan sebelum tugas akhir ditetapkan.');
  if (record.finalTask) throw invalid(409, 'Siswa ini sudah punya tugas akhir.');
  const issue = githubLink(input?.issue, 'issues');
  const title = clean(input?.title);
  const criteria = clean(input?.criteria);
  const base = clean(input?.base);
  if (
    !title ||
    title.length > 120 ||
    !criteria ||
    criteria.length > 1000 ||
    !/^[A-Za-z0-9][A-Za-z0-9._/-]{0,79}$/.test(base) ||
    base.includes('..')
  ) {
    throw invalid(400, 'Isi judul, branch tujuan, dan kriteria tugas yang valid.');
  }
  return {
    ...record,
    finalTask: {
      issue: issue.url,
      repository: issue.repository,
      title,
      criteria,
      base,
      status: 'assigned',
      assignedAt: date(),
      assignedBy: reviewer,
      submissions: [],
    },
  };
}

export function submitTask(record, input) {
  const task = record.finalTask;
  if (!task || !allBadges(record)) throw invalid(409, 'Tugas akhir belum tersedia.');
  const pr = githubLink(input?.url, 'pull');
  const username = clean(input?.username);
  const attemptId = clean(input?.attemptId);
  if (
    pr.repository !== task.repository ||
    !githubUser.test(username) ||
    !/^[a-f0-9-]{36}$/i.test(attemptId)
  ) {
    throw invalid(400, 'Pakai PR dari repo yang ditugaskan dan isi username GitHub yang valid.');
  }
  const existing = task.submissions.find((item) => item.id === attemptId);
  if (existing) {
    if (existing.url !== pr.url || existing.username !== username)
      throw invalid(409, 'ID pengajuan sudah dipakai.');
    return record;
  }
  if (!['assigned', 'revision'].includes(task.status))
    throw invalid(409, 'Pengajuan saat ini sudah masuk antrean atau sudah lulus.');
  if (task.submissions.length >= 50)
    throw invalid(409, 'Batas pengajuan tercapai. Hubungi reviewer.');
  const submission = {
    id: attemptId,
    url: pr.url,
    username,
    status: 'submitted',
    submittedAt: date(),
  };
  return {
    ...record,
    finalTask: { ...task, status: 'submitted', submissions: [...task.submissions, submission] },
  };
}

export function decideTask(record, input, reviewer) {
  const task = record.finalTask;
  const last = task?.submissions.at(-1);
  const approved = input?.decision === 'approved';
  const notes = clean(input?.notes);
  if (
    !['approved', 'revision'].includes(input?.decision) ||
    notes.length > 1000 ||
    (!approved && !notes)
  ) {
    throw invalid(400, 'Pilih hasil review dan isi catatan saat meminta revisi.');
  }
  if (approved && !requiredChecks.every((check) => input?.checks?.[check] === true)) {
    throw invalid(400, 'Tuntaskan semua pemeriksaan sebelum menyetujui PR.');
  }
  if (
    last?.id === input?.submissionId &&
    last?.status === input.decision &&
    last?.reviewedBy === reviewer &&
    last.notes === notes
  )
    return record;
  if (!task || task.status !== 'submitted' || last?.id !== input?.submissionId)
    throw invalid(409, 'Pengajuan sudah berubah. Muat ulang antrean.');
  const reviewedAt = date();
  const checks = Object.fromEntries(
    requiredChecks.map((key) => [key, input?.checks?.[key] === true]),
  );
  const reviewed = {
    ...last,
    status: input.decision,
    reviewedBy: reviewer,
    reviewedAt,
    notes,
    checks,
  };
  return {
    ...record,
    finalTask: {
      ...task,
      status: input.decision,
      submissions: [...task.submissions.slice(0, -1), reviewed],
    },
  };
}

export function claimCertificate(record, input) {
  if (record.certificate) return record;
  const task = record.finalTask;
  if (!allBadges(record) || task?.status !== 'approved')
    throw invalid(409, 'Lima badge dan persetujuan PR diperlukan.');
  const name = clean(input?.name).replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 70 || /[\u0000-\u001f\u007f]/.test(name))
    throw invalid(400, 'Isi nama sertifikat antara 2 dan 70 karakter.');
  const submission = task.submissions.at(-1);
  return {
    ...record,
    certificate: {
      name,
      code: 'BA-' + randomBytes(12).toString('hex').toUpperCase(),
      passedAt: submission.reviewedAt,
      issuedAt: date(),
      proof: submission.url,
    },
  };
}

export function reviewerEntry(record) {
  return {
    code: record.reviewCode,
    name: record.profile.nickname || 'Siswa',
    task: visibleTask(record.finalTask),
  };
}

function visibleTask(task) {
  if (!task) return null;
  const { assignedBy, submissions, ...visible } = task;
  return {
    ...visible,
    submissions: submissions.map(({ reviewedBy, ...submission }) => submission),
  };
}
