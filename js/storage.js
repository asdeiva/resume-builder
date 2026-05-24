const STORAGE_KEY = 'resume-builder-state'; // legacy / working draft
const STORAGE_INDEX_KEY = 'resume-builder-index';
const STORAGE_SAVE_PREFIX = 'resume-builder-save:';
const STORAGE_VERSION = 1;

let saveTimeout = null;
let lastSavedAt = null;

function generateSaveId() {
  return crypto.randomUUID ? crypto.randomUUID() : `save-${Date.now()}`;
}

function getSaveStorageKey(id) {
  return `${STORAGE_SAVE_PREFIX}${id}`;
}

function getSaveIndex() {
  try {
    const raw = localStorage.getItem(STORAGE_INDEX_KEY);
    if (!raw) return { activeId: null, saves: [] };
    const parsed = JSON.parse(raw);
    return {
      activeId: parsed.activeId || null,
      saves: Array.isArray(parsed.saves) ? parsed.saves : [],
    };
  } catch {
    return { activeId: null, saves: [] };
  }
}

function setSaveIndex(index) {
  localStorage.setItem(STORAGE_INDEX_KEY, JSON.stringify(index));
}

function migrateLegacyStorage() {
  try {
    const legacy = localStorage.getItem(STORAGE_KEY);
    if (!legacy) return;
    const index = getSaveIndex();
    if (index.saves.length > 0) return;

    const state = mergeState(JSON.parse(legacy));
    const name = state.personal?.name?.trim() || 'My Resume';
    saveNamedResume(name, state, { setActive: true });
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.warn('Legacy storage migration failed:', e);
  }
}

function listNamedSaves() {
  const index = getSaveIndex();
  return [...index.saves].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

function findSaveByName(name) {
  const trimmed = name.trim().toLowerCase();
  if (!trimmed) return null;
  return getSaveIndex().saves.find((s) => s.name.toLowerCase() === trimmed) || null;
}

function getNamedResumeMeta(id) {
  return getSaveIndex().saves.find((s) => s.id === id) || null;
}

function loadNamedResume(id) {
  try {
    const raw = localStorage.getItem(getSaveStorageKey(id));
    if (!raw) return null;
    const state = mergeState(JSON.parse(raw));
    state.meta = state.meta || {};
    state.meta.saveId = id;
    const meta = getNamedResumeMeta(id);
    if (meta) state.meta.saveName = meta.name;
    return state;
  } catch (e) {
    console.warn('Could not load named resume:', e);
    return null;
  }
}

function saveNamedResume(name, state, options = {}) {
  const displayName = name.trim() || state.personal?.name?.trim() || 'Untitled Resume';
  const index = getSaveIndex();
  let entry = findSaveByName(displayName);
  let id = entry?.id || state.meta?.saveId;

  if (!id || !index.saves.some((s) => s.id === id)) {
    id = generateSaveId();
    entry = { id, name: displayName, updatedAt: null };
    index.saves.push(entry);
  } else {
    entry = index.saves.find((s) => s.id === id);
    entry.name = displayName;
  }

  const updatedAt = new Date().toISOString();
  entry.updatedAt = updatedAt;

  state.meta = state.meta || {};
  state.meta.updatedAt = updatedAt;
  state.meta.storageVersion = STORAGE_VERSION;
  state.meta.saveId = id;
  state.meta.saveName = displayName;

  localStorage.setItem(getSaveStorageKey(id), JSON.stringify(state));
  index.activeId = options.setActive !== false ? id : index.activeId;
  setSaveIndex(index);

  lastSavedAt = Date.now();
  return { id, name: displayName, updatedAt };
}

function setActiveSaveId(id) {
  const index = getSaveIndex();
  index.activeId = id;
  setSaveIndex(index);
}

function loadState() {
  migrateLegacyStorage();
  const index = getSaveIndex();
  if (index.activeId) {
    const named = loadNamedResume(index.activeId);
    if (named) return named;
  }
  if (index.saves.length > 0) {
    const first = index.saves[0];
    return loadNamedResume(first.id);
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return mergeState(JSON.parse(raw));
  } catch {
    return null;
  }
}

function hasSavedState() {
  const index = getSaveIndex();
  if (index.saves.length > 0) return true;
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

function saveState(state, silent = false) {
  try {
    if (state.meta?.saveId) {
      const meta = getNamedResumeMeta(state.meta.saveId);
      const name = state.meta.saveName || meta?.name || state.personal?.name?.trim() || 'Untitled Resume';
      saveNamedResume(name, state, { setActive: true });
      if (!silent) updateSaveStatus('saved', name);
      return true;
    }

    state.meta = state.meta || {};
    state.meta.updatedAt = new Date().toISOString();
    state.meta.storageVersion = STORAGE_VERSION;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    lastSavedAt = Date.now();
    if (!silent) updateSaveStatus('saved');
    return true;
  } catch (e) {
    console.warn('Could not save resume:', e);
    if (!silent) updateSaveStatus('error');
    return false;
  }
}

function saveToLocalStorage(state, name) {
  if (saveTimeout) {
    clearTimeout(saveTimeout);
    saveTimeout = null;
  }
  try {
    const result = saveNamedResume(name, state, { setActive: true });
    updateSaveStatus('saved', result.name);
    return result;
  } catch (e) {
    console.warn('Could not save named resume:', e);
    updateSaveStatus('error');
    return null;
  }
}

function loadFromLocalStorage(saveId) {
  if (!saveId) {
    const index = getSaveIndex();
    saveId = index.activeId || index.saves[0]?.id;
  }
  if (!saveId) return null;
  const state = loadNamedResume(saveId);
  if (state) setActiveSaveId(saveId);
  return state;
}

function deleteNamedSave(id) {
  const index = getSaveIndex();
  index.saves = index.saves.filter((s) => s.id !== id);
  if (index.activeId === id) {
    index.activeId = index.saves[0]?.id || null;
  }
  setSaveIndex(index);
  localStorage.removeItem(getSaveStorageKey(id));
}

function clearState() {
  try {
    const index = getSaveIndex();
    index.saves.forEach((s) => localStorage.removeItem(getSaveStorageKey(s.id)));
    localStorage.removeItem(STORAGE_INDEX_KEY);
    localStorage.removeItem(STORAGE_KEY);
    lastSavedAt = null;
    updateSaveStatus('cleared');
    return true;
  } catch (e) {
    console.warn('Could not clear resume storage:', e);
    return false;
  }
}

function flushSave(state) {
  if (saveTimeout) {
    clearTimeout(saveTimeout);
    saveTimeout = null;
  }
  if (state) saveState(state, true);
}

function debouncedSave(state, delay = 300) {
  updateSaveStatus('saving', state.meta?.saveName);
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    saveState(state, false);
    saveTimeout = null;
  }, delay);
}

function updateSaveStatus(status, saveName) {
  const el = document.getElementById('save-status');
  if (!el) return;

  const labels = {
    saving: 'Saving…',
    saved: saveName ? `Saved: ${saveName}` : 'Saved locally',
    cleared: 'Storage cleared',
    error: 'Save failed — check browser storage',
    loaded: saveName ? `Loaded: ${saveName}` : 'Loaded',
    exported: 'File downloaded',
    imported: 'File loaded',
    empty: 'No saved resumes yet',
  };

  el.textContent = labels[status] || '';
  el.dataset.status = status;
  el.classList.toggle('save-status--error', status === 'error' || status === 'empty');
  el.classList.toggle(
    'save-status--ok',
    status === 'saved' || status === 'loaded' || status === 'imported' || status === 'exported'
  );
}

function formatLastSaved(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function bindAutoSaveOnExit() {
  const flush = () => {
    if (window.__resumeState) flushSave(window.__resumeState);
  };
  window.addEventListener('beforeunload', flush);
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });
}

function refreshSaveListSelect(selectedId) {
  const select = document.getElementById('load-name-select');
  if (!select) return;

  const saves = listNamedSaves();
  const prev = selectedId || select.value;
  select.innerHTML = '';

  if (!saves.length) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = 'No saves yet';
    opt.disabled = true;
    opt.selected = true;
    select.appendChild(opt);
    return;
  }

  saves.forEach((s) => {
    const opt = document.createElement('option');
    opt.value = s.id;
    const when = formatLastSaved(s.updatedAt);
    opt.textContent = when ? `${s.name} (${when})` : s.name;
    select.appendChild(opt);
  });

  const active = prev && saves.some((s) => s.id === prev) ? prev : saves[0].id;
  select.value = active;
}

function syncSaveNameInput(state) {
  const input = document.getElementById('save-name-input');
  if (!input) return;
  if (document.activeElement === input) return;
  const name = state.meta?.saveName || state.personal?.name?.trim() || '';
  input.value = name;
}
