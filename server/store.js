import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';

const matching = (data, field, value) =>
  Object.entries(data)
    .filter(
      ([, record]) => field.split('.').reduce((current, key) => current?.[key], record) === value,
    )
    .map(([uid, record]) => ({ uid, record }));

export function localStore(file) {
  let pending = Promise.resolve();
  async function read() {
    try {
      return JSON.parse(await readFile(file, 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') return {};
      throw error;
    }
  }
  return {
    async get(uid) {
      await pending;
      return (await read())[uid];
    },
    async find(field, value) {
      await pending;
      return matching(await read(), field, value)[0];
    },
    async list(field, value) {
      await pending;
      return matching(await read(), field, value).slice(0, 50);
    },
    update(uid, apply) {
      const operation = pending.then(async () => {
        const data = await read();
        const result = apply(data[uid]);
        data[uid] = result.record;
        await mkdir(dirname(file), { recursive: true });
        const tmp = file + '.' + randomUUID() + '.tmp';
        await writeFile(tmp, JSON.stringify(data), { mode: 0o600 });
        await rename(tmp, file);
        return result;
      });
      pending = operation.catch(() => {});
      return operation;
    },
  };
}

export function cloudStore(db) {
  const collection = db.collection('academyLearners');
  const ref = (uid) => collection.doc(uid);
  const search = async (field, value, limit) =>
    (await collection.where(field, '==', value).limit(limit).get()).docs.map((doc) => ({
      uid: doc.id,
      record: doc.data(),
    }));
  return {
    async get(uid) {
      return (await ref(uid).get()).data();
    },
    async find(field, value) {
      return (await search(field, value, 1))[0];
    },
    list(field, value) {
      return search(field, value, 50);
    },
    update(uid, apply) {
      return db.runTransaction(async (transaction) => {
        const doc = ref(uid);
        const current = await transaction.get(doc);
        const result = apply(current.data());
        transaction.set(doc, result.record);
        return result;
      });
    },
  };
}
