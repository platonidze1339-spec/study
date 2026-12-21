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

// Keep inserted rows between their neighbours and never order them by device role.
function orderMergedStudyRows(anchors, local, remote, rows) {
  if (rows.size === anchors.length) return anchors.map(id => rows.get(id));
  const anchorSet = new Set(anchors);
  const localIds = local.map(recordId).filter(id => rows.has(id));
  const remoteIds = remote.map(recordId).filter(id => rows.has(id));
  const copies = JSON.stringify(localIds) <= JSON.stringify(remoteIds)
    ? [localIds, remoteIds] : [remoteIds, localIds];
  const ids = new Set([...anchors, ...copies[0], ...copies[1]]);
  const next = new Map(), incoming = new Map();
  for (const id of ids) {
    next.set(id, new Set());
    incoming.set(id, 0);
  }
  function before(a, b) {
    if (next.get(a).has(b)) return;
    next.get(a).add(b);
    incoming.set(b, incoming.get(b) + 1);
  }
  // Existing-row order is already resolved by the original three-way merge.
  for (let i = 1; i < anchors.length; i++) before(anchors[i - 1], anchors[i]);
  for (const copy of copies) {
    for (let i = 1; i < copy.length; i++) {
      const a = copy[i - 1], b = copy[i];
      if (!anchorSet.has(a) || !anchorSet.has(b)) before(a, b);
    }
  }
  const queue = [...ids].filter(id => incoming.get(id) === 0);
  for (let i = 0; i < queue.length; i++) {
    for (const id of next.get(queue[i])) {
      incoming.set(id, incoming.get(id) - 1);
      if (incoming.get(id) === 0) queue.push(id);
    }
  }
  // For example, an insertion between A and B cannot satisfy a concurrent B,A reorder.
  if (queue.length !== rows.size) throw new Error('Конфликт изменений');
  return queue.map(id => rows.get(id));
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
    const anchors = common === JSON.stringify(order[1]) ? order[1] : order[2];
    const rows = new Map();
    for (const id of new Set([...maps[1].keys(), ...maps[2].keys()])) {
      const merged = mergeStudy(...maps.map(m => m.get(id)));
      if (merged !== undefined) rows.set(id, merged);
    }
    return orderMergedStudyRows(anchors, local, remote, rows);
  }
  throw new Error('Конфликт изменений');
}

// Array paths refer to the guarded server revision. Replace a reordered list as a unit.
export function studyChanges(before, after, path = [], changes = []) {
  // Walk structured JSON once. Serializing each ancestor repeats work for one changed leaf.
  if (before === after) return changes;
  if (studyObject(before) && studyObject(after)) {
    for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
      studyChanges(before[key], after[key], [...path,key], changes);
    }
  } else if (keyedList(before) && keyedList(after) && before.length === after.length &&
             before.every((row,i) => recordId(row) === recordId(after[i]))) {
    after.forEach((row,i) => studyChanges(before[i], row, [...path,String(i)], changes));
  } else if (workspaceKey(before) !== workspaceKey(after)) {
    changes.push({path, value:after});
  }
  return changes;
}
