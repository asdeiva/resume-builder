const REORDERABLE_SECTIONS = [
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'languages',
];

const SECTION_LABELS_ORDER = {
  summary: 'Summary',
  experience: 'Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  languages: 'Languages',
};

function getDefaultSectionOrder() {
  return [...REORDERABLE_SECTIONS];
}

function customSectionKey(id) {
  return `custom:${id}`;
}

function parseSectionKey(key) {
  if (key.startsWith('custom:')) {
    return { type: 'custom', id: key.slice(7) };
  }
  return { type: 'standard', key };
}

function getSectionOrderLabel(state, key) {
  const parsed = parseSectionKey(key);
  if (parsed.type === 'custom') {
    const item = state.sections.custom.items.find((i) => i.id === parsed.id);
    return item?.title?.trim() || 'Custom Section';
  }
  return SECTION_LABELS_ORDER[key] || key;
}

/** Full ordered list for preview + editor (standard keys + custom:id per block). */
function getEffectiveSectionOrder(state) {
  const stored = Array.isArray(state.meta.sectionOrder)
    ? [...state.meta.sectionOrder]
    : getDefaultSectionOrder();

  const result = [];
  const seen = new Set();

  const pushKey = (key) => {
    if (seen.has(key)) return;
    seen.add(key);
    result.push(key);
  };

  stored.forEach((key) => {
    if (key === 'custom') {
      state.sections.custom.items.forEach((item) => pushKey(customSectionKey(item.id)));
    } else if (key.startsWith('custom:')) {
      const id = key.slice(7);
      if (state.sections.custom.items.some((i) => i.id === id)) {
        pushKey(key);
      }
    } else if (REORDERABLE_SECTIONS.includes(key)) {
      pushKey(key);
    }
  });

  REORDERABLE_SECTIONS.forEach((key) => {
    if (!result.includes(key)) pushKey(key);
  });

  state.sections.custom.items.forEach((item) => {
    pushKey(customSectionKey(item.id));
  });

  return result;
}

function normalizeSectionOrder(savedOrder, state) {
  state.meta.sectionOrder = getEffectiveSectionOrder(state);
  if (Array.isArray(savedOrder) && savedOrder.length) {
    const merged = [];
    const seen = new Set();
    savedOrder.forEach((key) => {
      if (key === 'custom') {
        state.sections.custom.items.forEach((item) => {
          const k = customSectionKey(item.id);
          if (!seen.has(k)) {
            merged.push(k);
            seen.add(k);
          }
        });
      } else if (key.startsWith('custom:') || REORDERABLE_SECTIONS.includes(key)) {
        if (!seen.has(key)) {
          merged.push(key);
          seen.add(key);
        }
      }
    });
    REORDERABLE_SECTIONS.forEach((k) => {
      if (!seen.has(k)) merged.push(k);
    });
    state.sections.custom.items.forEach((item) => {
      const k = customSectionKey(item.id);
      if (!seen.has(k)) merged.push(k);
    });
    state.meta.sectionOrder = merged;
  }
}

function moveSectionOrderEntry(state, key, direction) {
  const order = getEffectiveSectionOrder(state);
  const idx = order.indexOf(key);
  if (idx < 0) return;
  const newIdx = idx + direction;
  if (newIdx < 0 || newIdx >= order.length) return;
  [order[idx], order[newIdx]] = [order[newIdx], order[idx]];
  state.meta.sectionOrder = order;
}

function addCustomToSectionOrder(state, itemId, afterKey = null) {
  const key = customSectionKey(itemId);
  const order = getEffectiveSectionOrder(state).filter((k) => k !== key);
  if (afterKey && order.includes(afterKey)) {
    const idx = order.indexOf(afterKey);
    order.splice(idx + 1, 0, key);
  } else {
    order.push(key);
  }
  state.meta.sectionOrder = order;
}

function removeCustomFromSectionOrder(state, itemId) {
  const key = customSectionKey(itemId);
  state.meta.sectionOrder = getEffectiveSectionOrder(state).filter((k) => k !== key);
}

function resetSectionOrder(state) {
  state.meta.sectionOrder = [
    ...getDefaultSectionOrder(),
    ...state.sections.custom.items.map((i) => customSectionKey(i.id)),
  ];
}
