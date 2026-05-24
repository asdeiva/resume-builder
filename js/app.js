function initResumeState() {
  migrateLegacyStorage();
  const stored = loadState();
  if (stored) {
    if (typeof normalizeSectionOrder === 'function') {
      normalizeSectionOrder(stored.meta?.sectionOrder, stored);
    }
    return stored;
  }

  const fresh = getDefaultState();
  if (typeof normalizeSectionOrder === 'function') {
    normalizeSectionOrder(fresh.meta?.sectionOrder, fresh);
  }
  return fresh;
}

let resumeState = initResumeState();

const previewRoot = document.getElementById('preview-root');
const editorRoot = document.getElementById('editor-root');
const templateSelect = document.getElementById('template-select');
const pageSizeSelect = document.getElementById('page-size-select');
const saveNameInput = document.getElementById('save-name-input');
const loadNameSelect = document.getElementById('load-name-select');

function updateSaveStatusFromState() {
  const name = resumeState.meta?.saveName;
  if (!name) return;
  const when = resumeState.meta?.updatedAt ? formatLastSaved(resumeState.meta.updatedAt) : '';
  const el = document.getElementById('save-status');
  if (el && el.dataset.status === 'saved') {
    el.textContent = when ? `Saved: ${name} · ${when}` : `Saved: ${name}`;
  }
}

function updateUI() {
  renderResume(resumeState, previewRoot);
  resumeState.meta.template = normalizeTemplate(resumeState.meta.template);
  applyTemplateClass(document.body, resumeState.meta.template);
  const wrapper = document.getElementById('preview-wrapper');
  applyTemplateClass(wrapper, resumeState.meta.template);
  if (templateSelect) templateSelect.value = resumeState.meta.template;
  if (pageSizeSelect) pageSizeSelect.value = resumeState.meta.pageSize;
  syncSaveNameInput(resumeState);
  refreshSaveListSelect(resumeState.meta?.saveId);
  updateSaveStatusFromState();
}

function onStateChange() {
  updateUI();
  debouncedSave(resumeState);
}

function applyFreshState(nextState, status, statusName) {
  resumeState = nextState;
  window.__resumeState = resumeState;
  if (typeof normalizeSectionOrder === 'function') {
    normalizeSectionOrder(resumeState.meta.sectionOrder, resumeState);
  }
  populateTemplateSelect(templateSelect, resumeState.meta.template);
  buildEditor(resumeState, editorRoot, onStateChange);
  updateUI();
  flushSave(resumeState);
  if (status) updateSaveStatus(status, statusName || resumeState.meta?.saveName);
}

function loadSelectedSave() {
  const saveId = loadNameSelect?.value;
  if (!saveId) {
    updateSaveStatus('empty');
    return false;
  }

  const stored = loadFromLocalStorage(saveId);
  if (!stored) {
    updateSaveStatus('error');
    refreshSaveListSelect();
    return false;
  }

  if (typeof normalizeSectionOrder === 'function') {
    normalizeSectionOrder(stored.meta?.sectionOrder, stored);
  }
  applyFreshState(stored, 'loaded', stored.meta?.saveName);
  return true;
}

window.__resumeState = resumeState;
window.__resumeOnChange = onStateChange;

function init() {
  bindAutoSaveOnExit();

  populateTemplateSelect(templateSelect, resumeState.meta.template);
  buildEditor(resumeState, editorRoot, onStateChange);
  refreshSaveListSelect(resumeState.meta?.saveId);
  syncSaveNameInput(resumeState);
  updateUI();

  if (resumeState.meta?.saveName) {
    updateSaveStatus('loaded', resumeState.meta.saveName);
  } else if (listNamedSaves().length) {
    updateSaveStatus('loaded');
  }

  templateSelect?.addEventListener('change', (e) => {
    resumeState.meta.template = e.target.value;
    onStateChange();
  });

  pageSizeSelect?.addEventListener('change', (e) => {
    resumeState.meta.pageSize = e.target.value;
    onStateChange();
  });

  document.getElementById('btn-print')?.addEventListener('click', () => {
    printResume(resumeState);
  });

  document.getElementById('btn-download-pdf')?.addEventListener('click', () => {
    downloadPdf(resumeState);
  });

  document.getElementById('btn-sample')?.addEventListener('click', () => {
    if (confirm('Load sample resume? This replaces your current content.')) {
      const sample = getSampleState();
      if (typeof normalizeSectionOrder === 'function') {
        normalizeSectionOrder(sample.meta?.sectionOrder, sample);
      }
      sample.meta.saveId = null;
      sample.meta.saveName = null;
      applyFreshState(sample, 'loaded', 'Sample');
    }
  });

  document.getElementById('btn-reset')?.addEventListener('click', () => {
    if (confirm('Reset to a blank resume?')) {
      const blank = getDefaultState();
      blank.meta.saveId = resumeState.meta?.saveId || null;
      blank.meta.saveName = saveNameInput?.value?.trim() || resumeState.meta?.saveName || null;
      applyFreshState(blank, 'saved', blank.meta.saveName);
    }
  });

  document.getElementById('btn-clear')?.addEventListener('click', () => {
    if (confirm('Clear all saved resumes from this browser?')) {
      clearState();
      const blank = getDefaultState();
      applyFreshState(blank, 'cleared');
      refreshSaveListSelect();
      if (saveNameInput) saveNameInput.value = '';
    }
  });

  document.getElementById('btn-save-local')?.addEventListener('click', () => {
    const name = saveNameInput?.value?.trim() || resumeState.personal?.name?.trim() || '';
    const result = saveToLocalStorage(resumeState, name);
    if (result) {
      refreshSaveListSelect(result.id);
      syncSaveNameInput(resumeState);
      updateSaveStatusFromState();
    }
  });

  document.getElementById('btn-load-local')?.addEventListener('click', () => {
    loadSelectedSave();
  });

  document.getElementById('btn-delete-save')?.addEventListener('click', () => {
    const saveId = loadNameSelect?.value;
    if (!saveId) {
      updateSaveStatus('empty');
      return;
    }
    const meta = getNamedResumeMeta(saveId);
    const label = meta?.name || 'this resume';
    if (!confirm(`Delete "${label}" from localStorage?`)) return;

    const wasActive = resumeState.meta?.saveId === saveId;
    deleteNamedSave(saveId);
    refreshSaveListSelect();

    if (wasActive) {
      const next = loadFromLocalStorage(loadNameSelect?.value);
      if (next) {
        applyFreshState(next, 'loaded', next.meta?.saveName);
      } else {
        const blank = getDefaultState();
        applyFreshState(blank, 'cleared');
        if (saveNameInput) saveNameInput.value = '';
      }
    } else {
      updateSaveStatus('saved', resumeState.meta?.saveName);
    }
  });

  document.getElementById('btn-save-file')?.addEventListener('click', () => {
    try {
      exportResumeToFile(resumeState);
      updateSaveStatus('exported', resumeState.meta?.saveName);
    } catch (e) {
      console.error(e);
      updateSaveStatus('error');
    }
  });

  document.getElementById('btn-load-file')?.addEventListener('click', () => {
    triggerLoadFilePicker();
  });

  document.getElementById('file-load-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const imported = await importResumeFromFile(file);
      const baseName = file.name.replace(/\.json$/i, '').trim();
      imported.meta.saveId = null;
      imported.meta.saveName = baseName || imported.personal?.name?.trim() || null;
      if (saveNameInput && imported.meta.saveName) {
        saveNameInput.value = imported.meta.saveName;
      }
      applyFreshState(imported, 'imported', imported.meta.saveName);
    } catch (err) {
      console.error(err);
      updateSaveStatus('error');
    }
    e.target.value = '';
  });
}

document.addEventListener('DOMContentLoaded', init);
