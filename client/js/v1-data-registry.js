const COLLECTIONS = Object.freeze({ npc: 'npcs', item: 'items', mission: 'missions', place: 'places' });
const KINDS = Object.freeze(Object.keys(COLLECTIONS));
const DEFAULT_URL = 'data/registry-v1.json';

const FALLBACK_DATA = Object.freeze({
  version: 1,
  id: 'skidz-v1-fallback',
  npcs: [
    { id: 'mira', name: 'MIRA', source: 'fictional-v1' },
    { id: 'eileen', name: 'EILEEN', source: 'fictional-v1' },
  ],
  items: [{ id: 'soup', name: 'Emergency soup', source: 'fictional-v1' }],
  missions: [
    { id: 'start', name: 'Talk to Mira', giverId: 'mira', nextMissionId: 'deliver_soup', source: 'fictional-v1' },
    {
      id: 'deliver_soup', name: 'Deliver soup to Eileen', giverId: 'mira', targetNpcId: 'eileen',
      requiredItems: [{ id: 'soup', quantity: 1 }], rewards: { cash: 20 }, nextMissionId: 'soup_done', source: 'fictional-v1',
    },
    { id: 'soup_done', name: 'Soup delivered', targetNpcId: 'eileen', source: 'fictional-v1' },
  ],
  places: [{ id: 'hastings-main', name: 'Hastings at Main', source: 'modeled-v1-intersection' }],
});

function diagnostic(code, message, path, action, extra = {}) {
  return { code, message, path, action, ...extra };
}

function addReferenceErrors(errors, records, collection, field, targetCollection, ids) {
  records.forEach((record, index) => {
    if (!record || typeof record !== 'object' || !(field in record)) return;
    const value = record[field];
    if (value === null || value === '') return;
    const references = Array.isArray(value) ? value : [value];
    references.forEach((reference, referenceIndex) => {
      const id = reference && typeof reference === 'object' ? reference.id : reference;
      const path = `${collection}[${index}].${field}${Array.isArray(value) ? `[${referenceIndex}]` : ''}`;
      if (typeof id !== 'string' || !id.trim()) {
        errors.push(diagnostic('invalid-reference', `${path} must contain a non-empty ${targetCollection} id.`, path, `Set an existing id from ${targetCollection}.`));
      } else if (!ids.has(id)) {
        errors.push(diagnostic(
          'missing-reference', `${path} references missing ${targetCollection} id "${id}".`, path,
          `Add "${id}" to ${targetCollection} or change this reference to an existing id.`, { reference: id, target: targetCollection },
        ));
      }
    });
  });
}

export function validateRegistry(data) {
  const errors = [];
  const warnings = [];
  const counts = Object.fromEntries(KINDS.map(kind => [kind, 0]));
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    errors.push(diagnostic('invalid-registry', 'Registry must be a JSON object.', 'registry', 'Use an object with npcs, items, missions, and places arrays.'));
    return { valid: false, errors, warnings, counts };
  }

  const knownIds = {};
  for (const kind of KINDS) {
    const collection = COLLECTIONS[kind];
    const records = data[collection];
    if (!Array.isArray(records)) {
      errors.push(diagnostic('missing-collection', `${collection} must be an array.`, collection, `Add a ${collection} array; an empty array is valid.`));
      knownIds[collection] = new Set();
      continue;
    }
    counts[kind] = records.length;
    const firstPaths = new Map();
    const ids = new Set();
    records.forEach((record, index) => {
      const path = `${collection}[${index}]`;
      if (!record || typeof record !== 'object' || Array.isArray(record)) {
        errors.push(diagnostic('invalid-entry', `${path} must be an object.`, path, 'Replace this entry with an object containing a unique id.'));
        return;
      }
      if (typeof record.id !== 'string' || !record.id.trim()) {
        errors.push(diagnostic('missing-id', `Missing ${kind} id at ${path}.id.`, `${path}.id`, 'Add a unique, non-empty string id.'));
        return;
      }
      const id = record.id.trim();
      if (id !== record.id) warnings.push(diagnostic('trimmed-id', `${path}.id has surrounding whitespace.`, `${path}.id`, 'Remove surrounding whitespace to keep lookups exact.'));
      if (firstPaths.has(id)) {
        errors.push(diagnostic(
          'duplicate-id', `Duplicate ${kind} id "${id}" at ${path}.id; first declared at ${firstPaths.get(id)}.`, `${path}.id`,
          `Rename or remove the duplicate ${kind} entry.`, { id, kind, firstPath: firstPaths.get(id) },
        ));
      } else {
        firstPaths.set(id, `${path}.id`);
      }
      ids.add(record.id);
      ids.add(id);
    });
    knownIds[collection] = ids;
  }

  const npcs = Array.isArray(data.npcs) ? data.npcs : [];
  const missions = Array.isArray(data.missions) ? data.missions : [];
  addReferenceErrors(errors, npcs, 'npcs', 'placeId', 'places', knownIds.places);
  addReferenceErrors(errors, missions, 'missions', 'giverId', 'npcs', knownIds.npcs);
  addReferenceErrors(errors, missions, 'missions', 'targetNpcId', 'npcs', knownIds.npcs);
  addReferenceErrors(errors, missions, 'missions', 'placeId', 'places', knownIds.places);
  addReferenceErrors(errors, missions, 'missions', 'targetPlaceId', 'places', knownIds.places);
  addReferenceErrors(errors, missions, 'missions', 'requiredItems', 'items', knownIds.items);
  addReferenceErrors(errors, missions, 'missions', 'rewardItems', 'items', knownIds.items);
  addReferenceErrors(errors, missions, 'missions', 'nextMissionId', 'missions', knownIds.missions);
  if (missions.some(mission => mission && typeof mission === 'object' && mission.rewards && typeof mission.rewards === 'object' && !Array.isArray(mission.rewards))) {
    addReferenceErrors(errors, missions.map(mission => mission?.rewards || {}), 'missions.rewards', 'items', 'items', knownIds.items);
  }
  return { valid: errors.length === 0, errors, warnings, counts };
}

function collectionFor(kind) {
  const normalized = String(kind || '').toLowerCase().replace(/s$/, '');
  return COLLECTIONS[normalized] || null;
}

export function createRegistry(data = FALLBACK_DATA) {
  const source = data && typeof data === 'object' && !Array.isArray(data) ? data : FALLBACK_DATA;
  const report = validateRegistry(source);
  const indexes = {};
  for (const kind of KINDS) {
    const collection = COLLECTIONS[kind];
    indexes[kind] = new Map();
    const records = Array.isArray(source[collection]) ? source[collection] : [];
    for (const record of records) {
      if (record && typeof record.id === 'string' && record.id.trim() && !indexes[kind].has(record.id)) indexes[kind].set(record.id, record);
    }
  }

  function list(kind) {
    const normalized = String(kind || '').toLowerCase().replace(/s$/, '');
    return indexes[normalized] ? [...indexes[normalized].values()] : [];
  }

  function get(kind, id) {
    const normalized = String(kind || '').toLowerCase().replace(/s$/, '');
    return indexes[normalized]?.get(id) || null;
  }

  return Object.freeze({
    data: source, valid: report.valid, errors: report.errors, warnings: report.warnings, counts: report.counts,
    usedFallback: source === FALLBACK_DATA, list, get,
    npc: id => get('npc', id), item: id => get('item', id), mission: id => get('mission', id), place: id => get('place', id),
    validate: () => validateRegistry(source),
  });
}

export async function loadRegistry(url = DEFAULT_URL, options = {}) {
  const fetcher = options.fetch || globalThis.fetch;
  if (typeof fetcher !== 'function') {
    const registry = createRegistry(FALLBACK_DATA);
    return Object.assign(registry, {
      loadError: diagnostic('fetch-unavailable', 'No fetch implementation is available; using built-in fallback registry.', url, 'Serve registry-v1.json or pass options.fetch.'),
    });
  }
  try {
    const response = await fetcher(url, { cache: 'no-store', signal: options.signal });
    if (!response || !response.ok) {
      const status = response ? ` HTTP ${response.status}` : '';
      const registry = createRegistry(FALLBACK_DATA);
      return Object.assign(registry, {
        loadError: diagnostic('load-failed', `Could not load ${url}:${status}; using built-in fallback registry.`, url, 'Check data/registry-v1.json deployment and HTTP status.'),
      });
    }
    const data = await response.json();
    const registry = createRegistry(data);
    return Object.assign(registry, {
      loadError: registry.valid ? null : diagnostic('validation-failed', `${url} has ${registry.errors.length} validation error(s); available entries remain playable.`, url, 'Inspect registry.errors and correct each listed path.'),
    });
  } catch (error) {
    const registry = createRegistry(FALLBACK_DATA);
    return Object.assign(registry, {
      loadError: diagnostic('load-failed', `Could not load ${url}: ${error.message}; using built-in fallback registry.`, url, 'Check the registry URL, JSON syntax, and network-independent deployment.'),
    });
  }
}

export const DataRegistry = Object.freeze({
  kinds: KINDS, collections: COLLECTIONS, defaultUrl: DEFAULT_URL, fallback: FALLBACK_DATA,
  validate: validateRegistry, create: createRegistry, load: loadRegistry,
});
