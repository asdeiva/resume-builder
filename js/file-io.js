const FILE_FORMAT = 'resume-builder-v1';

function getResumeExportFilename(state) {
  const name = state.personal?.name?.trim() || 'resume';
  const safe = name.replace(/[^\w\s-]/g, '').replace(/\s+/g, '_').slice(0, 40) || 'resume';
  const date = new Date().toISOString().slice(0, 10);
  return `${safe}_${date}.json`;
}

function exportResumeToFile(state) {
  const payload = {
    format: FILE_FORMAT,
    version: STORAGE_VERSION,
    exportedAt: new Date().toISOString(),
    data: state,
  };
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = getResumeExportFilename(state);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function parseImportedResume(text) {
  const parsed = JSON.parse(text);
  const data = parsed.data ?? parsed;
  if (!data || typeof data !== 'object' || !data.personal || !data.sections) {
    throw new Error('Invalid resume file. Expected a resume-builder JSON export.');
  }
  return mergeState(data);
}

function importResumeFromFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(parseImportedResume(reader.result));
      } catch (e) {
        reject(e);
      }
    };
    reader.onerror = () => reject(reader.error || new Error('Could not read file'));
    reader.readAsText(file);
  });
}

function triggerLoadFilePicker() {
  const input = document.getElementById('file-load-input');
  if (input) {
    input.value = '';
    input.click();
  }
}
