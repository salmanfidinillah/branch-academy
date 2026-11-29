// Object insertion order is not necessarily the ancestry order (for example M07).
export function commitLayout(commits) {
  const depth = new Map();
  const rowAt = new Map();
  const levels = new Map();
  const visit = (id) => {
    if (depth.has(id)) return depth.get(id);
    const parents = (commits[id]?.parents ?? []).filter((parent) => Object.hasOwn(commits, parent));
    const level = parents.length ? 1 + Math.max(...parents.map(visit)) : 0;
    depth.set(id, level);
    return level;
  };
  for (const id of Object.keys(commits)) {
    const level = visit(id);
    const slot = levels.get(level) ?? 0;
    rowAt.set(id, slot);
    levels.set(level, slot + 1);
  }
  return { depth, rowAt };
}
