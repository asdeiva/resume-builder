const TEMPLATE_IDS = [
  'classic',
  'modern',
  'minimal',
  'professional',
  'creative',
  'executive',
  'technical',
  'elegant',
  'bold',
  'academic',
  'compact',
  'timeline',
];

const TEMPLATE_OPTIONS = [
  { group: 'Standard', items: [
    { value: 'classic', label: 'Classic' },
    { value: 'modern', label: 'Modern' },
    { value: 'minimal', label: 'Minimal' },
    { value: 'compact', label: 'Compact' },
  ]},
  { group: 'Professional', items: [
    { value: 'professional', label: 'Professional' },
    { value: 'executive', label: 'Executive' },
    { value: 'academic', label: 'Academic' },
    { value: 'timeline', label: 'Timeline' },
  ]},
  { group: 'Distinctive', items: [
    { value: 'creative', label: 'Creative' },
    { value: 'technical', label: 'Technical' },
    { value: 'elegant', label: 'Elegant' },
    { value: 'bold', label: 'Bold' },
  ]},
];

function isValidTemplate(id) {
  return TEMPLATE_IDS.includes(id);
}

function normalizeTemplate(id) {
  return isValidTemplate(id) ? id : 'classic';
}

function applyTemplateClass(element, templateId) {
  if (!element) return;
  TEMPLATE_IDS.forEach((id) => element.classList.remove(`template-${id}`));
  element.classList.add(`template-${normalizeTemplate(templateId)}`);
}

function populateTemplateSelect(selectEl, currentValue) {
  if (!selectEl) return;
  selectEl.innerHTML = '';
  TEMPLATE_OPTIONS.forEach((group) => {
    const optgroup = document.createElement('optgroup');
    optgroup.label = group.group;
    group.items.forEach((item) => {
      const opt = document.createElement('option');
      opt.value = item.value;
      opt.textContent = item.label;
      optgroup.appendChild(opt);
    });
    selectEl.appendChild(optgroup);
  });
  selectEl.value = normalizeTemplate(currentValue);
}
