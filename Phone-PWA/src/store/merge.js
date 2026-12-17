// JSONB preserves array order but can reorder keys.
export function workspaceKey(value) {
  return JSON.stringify(value, (_, v) => v && typeof v === 'object' && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
}

function studyObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function recordId(record) {
  return record?.id ?? record?.key;
}

function keyedList(list) {
  return Array.isArray(list) && list.every(item => recordId(item) != null)
    && new Set(list.map(recordId)).size === list.length;
}

// A delete and a concurrent edit of the same record always require confirmation.
export function mergeStudy(base, local, remote) {
  const localKey = workspaceKey(local);
  const remoteKey = workspaceKey(remote);
  if (localKey === remoteKey) return local;
  const original = workspaceKey(base);
  if (original === localKey) return remote;
  if (original === remoteKey) return local;
  const values = [base, local, remote];
  if (values.every(studyObject)) {
    const keys = new Set(values.flatMap(Object.keys));
    const entries = [];
    for (const key of keys) {
      const fields = values.map(obj => Object.hasOwn(obj, key) ? obj[key] : undefined);
      // Editing different blocks also changes the timestamp of their common note.
      const result = key === 'updatedAt' && fields.every(v => typeof v === 'string') ?
        [local.updatedAt, remote.updatedAt].sort().pop() : mergeStudy(...fields);
      if (result !== undefined) entries.push([key, result]);
    }
    return Object.fromEntries(entries);
  }
  if (values.every(keyedList)) {
    const maps = values.map(items => new Map(items.map(item => [recordId(item), item])));
    const order = values.map(list => list.map(recordId).filter(id => maps.every(m => m.has(id))));
    const common = mergeStudy(...order.map(ids => JSON.stringify(ids)));
    const preferred = common === JSON.stringify(order[1]) ? local : remote;
    const ids = new Set([...preferred, ...local, ...remote].map(recordId));
    return [...ids].map(id => mergeStudy(...maps.map(m => m.get(id)))).filter(Boolean);
  }
  throw new Error('Конфликт изменений');
}

// Array paths refer to the guarded server revision. Replace a reordered list as a unit.
export function studyChanges(before, after, path = [], changes = []) {
  if (workspaceKey(before) === workspaceKey(after)) return changes;
  if (studyObject(before) && studyObject(after)) {
    for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
      studyChanges(before[key], after[key], [...path,key], changes);
    }
  } else if (keyedList(before) && keyedList(after) && before.length === after.length &&
             before.every((row,i) => recordId(row) === recordId(after[i]))) {
    after.forEach((row,i) => studyChanges(before[i], row, [...path,String(i)], changes));
  } else {
    changes.push({path, value:after});
  }
  return changes;
}
