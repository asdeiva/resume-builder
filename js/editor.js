const SECTION_LABELS = {
  personal: 'Personal Info',
  summary: 'Summary',
  experience: 'Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  languages: 'Languages',
  custom: 'Custom Sections',
};

const LIST_SECTION_CONFIG = {
  experience: { factory: createExperienceItem, label: 'Experience' },
  education: { factory: createEducationItem, label: 'Education' },
  skills: { factory: createSkillCategory, label: 'Skills' },
  projects: { factory: createProjectItem, label: 'Projects' },
  certifications: { factory: createCertificationItem, label: 'Certifications' },
  languages: { factory: createLanguageItem, label: 'Languages' },
};

function rebuildEditor(state, onChange) {
  buildEditor(state, document.getElementById('editor-root'), onChange);
}

function buildEditor(state, container, onChange) {
  container.innerHTML = '';

  container.appendChild(renderPersonalSectionCard(state, onChange));
  container.appendChild(renderSectionOrderPanel(state, onChange));

  const order = getEffectiveSectionOrder(state);
  order.forEach((orderKey) => {
    container.appendChild(renderOrderedSectionCard(state, orderKey, order, onChange));
  });

  container.appendChild(renderAddCustomPanel(state, onChange));
}

function renderPersonalSectionCard(state, onChange) {
  const card = document.createElement('div');
  card.className = 'section-card section-card--fixed';
  card.dataset.section = 'personal';

  const header = document.createElement('div');
  header.className = 'section-card__header';
  header.innerHTML = `
    <span class="section-card__chevron">▼</span>
    <span class="section-card__title">${SECTION_LABELS.personal}</span>
    <span class="section-card__badge">Always first</span>
  `;
  header.addEventListener('click', (e) => {
    if (e.target.closest('.section-card__badge')) return;
    card.classList.toggle('section-card--collapsed');
  });

  const body = document.createElement('div');
  body.className = 'section-card__body';
  body.appendChild(renderPersonalForm(state, onChange));
  card.appendChild(header);
  card.appendChild(body);
  return card;
}

function renderSectionOrderPanel(state, onChange) {
  const panel = document.createElement('div');
  panel.className = 'section-order-panel section-card';

  const header = document.createElement('div');
  header.className = 'section-card__header section-order-panel__header';
  header.innerHTML = `
    <span class="section-card__chevron">▼</span>
    <span class="section-card__title">Section order on resume</span>
    <button type="button" class="btn btn--sm" id="btn-reset-order">Reset order</button>
  `;
  header.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    panel.classList.toggle('section-card--collapsed');
  });

  const body = document.createElement('div');
  body.className = 'section-card__body';
  const hint = document.createElement('p');
  hint.className = 'custom-sections-hint';
  hint.textContent = 'Drag sections into the order you want on the PDF. Personal info stays at the top.';
  body.appendChild(hint);

  const list = document.createElement('ol');
  list.className = 'section-order-list';
  const order = getEffectiveSectionOrder(state);

  order.forEach((key, index) => {
    const li = document.createElement('li');
    li.className = 'section-order-list__item';
    li.innerHTML = `
      <span class="section-order-list__pos">${index + 1}</span>
      <span class="section-order-list__label">${getSectionOrderLabel(state, key)}</span>
      <span class="section-order-list__actions">
        <button type="button" class="btn btn--sm btn--icon" title="Move up">↑</button>
        <button type="button" class="btn btn--sm btn--icon" title="Move down">↓</button>
      </span>
    `;
    const [upBtn, downBtn] = li.querySelectorAll('button');
    upBtn.disabled = index === 0;
    downBtn.disabled = index === order.length - 1;
    upBtn.addEventListener('click', () => {
      moveSectionOrderEntry(state, key, -1);
      onChange();
      rebuildEditor(state, onChange);
    });
    downBtn.addEventListener('click', () => {
      moveSectionOrderEntry(state, key, 1);
      onChange();
      rebuildEditor(state, onChange);
    });
    list.appendChild(li);
  });

  body.appendChild(list);
  panel.appendChild(header);
  panel.appendChild(body);

  panel.querySelector('#btn-reset-order').addEventListener('click', (e) => {
    e.stopPropagation();
    resetSectionOrder(state);
    onChange();
    rebuildEditor(state, onChange);
  });

  return panel;
}

function renderOrderedSectionCard(state, orderKey, fullOrder, onChange) {
  const parsed = parseSectionKey(orderKey);
  const index = fullOrder.indexOf(orderKey);

  if (parsed.type === 'custom') {
    const item = state.sections.custom.items.find((i) => i.id === parsed.id);
    if (!item) return document.createDocumentFragment();
    return renderCustomSectionCard(state, item, orderKey, index, fullOrder, onChange);
  }

  const key = parsed.key;
  const card = document.createElement('div');
  card.className = 'section-card';
  card.dataset.section = key;

  const header = createSectionCardHeader(state, orderKey, index, fullOrder, onChange, SECTION_LABELS[key] || key);
  header.addEventListener('click', (e) => {
    if (e.target.closest('.section-card__move, .visibility-label, .section-card__toggle')) return;
    card.classList.toggle('section-card--collapsed');
  });

  const body = document.createElement('div');
  body.className = 'section-card__body';

  if (key === 'summary') {
    body.appendChild(renderSummaryForm(state, onChange));
  } else if (LIST_SECTION_CONFIG[key]) {
    const cfg = LIST_SECTION_CONFIG[key];
    body.appendChild(renderListSection(state, key, cfg.factory, onChange));
  }

  card.appendChild(header);
  card.appendChild(body);
  return card;
}

function createSectionCardHeader(state, orderKey, index, fullOrder, onChange, title) {
  const parsed = parseSectionKey(orderKey);
  const visibilityKey = parsed.type === 'custom' ? null : parsed.key;

  const header = document.createElement('div');
  header.className = 'section-card__header';

  const move = document.createElement('span');
  move.className = 'section-card__move';
  move.innerHTML = `
    <button type="button" class="btn btn--sm btn--icon" title="Move section up">↑</button>
    <button type="button" class="btn btn--sm btn--icon" title="Move section down">↓</button>
  `;
  const [upBtn, downBtn] = move.querySelectorAll('button');
  upBtn.disabled = index === 0;
  downBtn.disabled = index === fullOrder.length - 1;
  upBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    moveSectionOrderEntry(state, orderKey, -1);
    onChange();
    rebuildEditor(state, onChange);
  });
  downBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    moveSectionOrderEntry(state, orderKey, 1);
    onChange();
    rebuildEditor(state, onChange);
  });

  const chevron = document.createElement('span');
  chevron.className = 'section-card__chevron';
  chevron.textContent = '▼';

  const titleEl = document.createElement('span');
  titleEl.className = 'section-card__title';
  titleEl.textContent = title;

  header.appendChild(move);
  header.appendChild(chevron);
  header.appendChild(titleEl);

  if (visibilityKey && state.sections[visibilityKey]) {
    const toggle = document.createElement('label');
    toggle.className = 'visibility-label section-card__toggle';
    toggle.addEventListener('click', (e) => e.stopPropagation());
    toggle.innerHTML = `
      <input type="checkbox" data-visibility="${visibilityKey}" ${state.sections[visibilityKey].visible !== false ? 'checked' : ''}>
      Show
    `;
    toggle.querySelector('input').addEventListener('change', (e) => {
      state.sections[visibilityKey].visible = e.target.checked;
      onChange();
    });
    header.appendChild(toggle);
  } else if (parsed.type === 'custom') {
    const item = state.sections.custom.items.find((i) => i.id === parsed.id);
    const toggle = document.createElement('label');
    toggle.className = 'visibility-label section-card__toggle';
    toggle.addEventListener('click', (e) => e.stopPropagation());
    toggle.innerHTML = `
      <input type="checkbox" ${item?.visible !== false ? 'checked' : ''}>
      Show
    `;
    toggle.querySelector('input').addEventListener('change', (e) => {
      if (item) item.visible = e.target.checked;
      onChange();
    });
    header.appendChild(toggle);
  }

  return header;
}

function renderCustomSectionCard(state, item, orderKey, index, fullOrder, onChange) {
  const card = document.createElement('div');
  card.className = 'section-card section-card--custom';
  card.dataset.section = orderKey;

  const title = item.title?.trim() || 'Custom Section';
  const header = createSectionCardHeader(state, orderKey, index, fullOrder, onChange, title);
  header.addEventListener('click', (e) => {
    if (e.target.closest('.section-card__move, .visibility-label')) return;
    card.classList.toggle('section-card--collapsed');
  });

  const body = document.createElement('div');
  body.className = 'section-card__body';
  body.appendChild(renderCustomItemFields(state, item, onChange));

  const actions = document.createElement('div');
  actions.className = 'item-card__actions';
  actions.style.marginTop = 'var(--space-3)';
  const dupBtn = document.createElement('button');
  dupBtn.type = 'button';
  dupBtn.className = 'btn btn--sm';
  dupBtn.textContent = 'Duplicate';
  dupBtn.addEventListener('click', () => {
    const copy = createCustomBlock({
      title: item.title ? `${item.title} (copy)` : '',
      visible: item.visible,
      layout: item.layout,
      lines: [...item.lines],
    });
    state.sections.custom.items.push(copy);
    addCustomToSectionOrder(state, copy.id, orderKey);
    state.sections.custom.visible = true;
    onChange();
    rebuildEditor(state, onChange);
  });
  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'btn btn--sm btn--danger';
  removeBtn.textContent = 'Remove section';
  removeBtn.addEventListener('click', () => {
    state.sections.custom.items = state.sections.custom.items.filter((i) => i.id !== item.id);
    removeCustomFromSectionOrder(state, item.id);
    onChange();
    rebuildEditor(state, onChange);
  });
  actions.appendChild(dupBtn);
  actions.appendChild(removeBtn);
  body.appendChild(actions);

  card.appendChild(header);
  card.appendChild(body);
  return card;
}

function renderCustomItemFields(state, item, onChange) {
  const wrap = document.createElement('div');
  wrap.appendChild(
    createInput('Section heading (e.g. Volunteer Work)', item.title, (v) => {
      item.title = v;
      onChange();
    })
  );
  const layoutGroup = document.createElement('div');
  layoutGroup.className = 'form-group';
  layoutGroup.innerHTML = '<label>Layout</label>';
  const layoutSelect = document.createElement('select');
  layoutSelect.innerHTML = `
    <option value="bullets">Bullet list</option>
    <option value="paragraph">Paragraphs</option>
  `;
  layoutSelect.value = item.layout === 'paragraph' ? 'paragraph' : 'bullets';
  layoutSelect.addEventListener('change', () => {
    item.layout = layoutSelect.value;
    onChange();
  });
  layoutGroup.appendChild(layoutSelect);
  wrap.appendChild(layoutGroup);
  wrap.appendChild(renderLines(item, onChange));
  return wrap;
}

function renderAddCustomPanel(state, onChange) {
  const wrap = document.createElement('div');
  wrap.className = 'add-custom-panel';
  const title = document.createElement('h3');
  title.className = 'add-custom-panel__title';
  title.textContent = 'Add another custom section';
  wrap.appendChild(title);

  const presets = document.createElement('div');
  presets.className = 'custom-presets';
  presets.innerHTML = '<span class="custom-presets__label">Quick add:</span>';
  CUSTOM_SECTION_PRESETS.forEach((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn--sm custom-preset-btn';
    btn.textContent = preset.title;
    btn.addEventListener('click', () => {
      const block = createCustomBlock({ title: preset.title, lines: [...preset.lines] });
      state.sections.custom.items.push(block);
      addCustomToSectionOrder(state, block.id);
      state.sections.custom.visible = true;
      onChange();
      rebuildEditor(state, onChange);
    });
    presets.appendChild(btn);
  });
  wrap.appendChild(presets);

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn btn--primary btn--sm';
  addBtn.textContent = '+ Add Custom Section';
  addBtn.addEventListener('click', () => {
    const block = createCustomBlock();
    state.sections.custom.items.push(block);
    addCustomToSectionOrder(state, block.id);
    state.sections.custom.visible = true;
    onChange();
    rebuildEditor(state, onChange);
  });
  wrap.appendChild(addBtn);
  return wrap;
}

function renderPersonalForm(state, onChange) {
  const wrap = document.createElement('div');
  const fields = [
    ['name', 'Full Name'],
    ['title', 'Job Title'],
    ['email', 'Email'],
    ['phone', 'Phone'],
    ['location', 'Location'],
    ['website', 'Website'],
    ['linkedin', 'LinkedIn'],
    ['github', 'GitHub'],
  ];

  fields.forEach(([key, label]) => {
    wrap.appendChild(
      createInput(label, state.personal[key], (val) => {
        state.personal[key] = val;
        onChange();
      })
    );
  });
  return wrap;
}

function renderSummaryForm(state, onChange) {
  const wrap = document.createElement('div');
  const group = document.createElement('div');
  group.className = 'form-group';
  group.innerHTML = '<label>Professional Summary</label>';
  const textarea = document.createElement('textarea');
  textarea.rows = 5;
  textarea.value = state.sections.summary.text;
  textarea.placeholder = 'Brief overview of your experience and goals...';
  textarea.addEventListener('input', () => {
    state.sections.summary.text = textarea.value;
    onChange();
  });
  group.appendChild(textarea);
  wrap.appendChild(group);
  return wrap;
}

function renderListSection(state, sectionKey, factory, onChange) {
  const wrap = document.createElement('div');
  const section = state.sections[sectionKey];

  section.items.forEach((item, index) => {
    wrap.appendChild(renderItemCard(state, sectionKey, item, index, factory, onChange, () => {
      rebuildEditor(state, onChange);
    }));
  });

  const addRow = document.createElement('div');
  addRow.className = 'add-btn-row';
  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn btn--sm';
  addBtn.textContent = `+ Add ${SECTION_LABELS[sectionKey].replace(/s$/, '')}`;
  addBtn.addEventListener('click', () => {
    section.items.push(factory());
    onChange();
    rebuildEditor(state, onChange);
  });
  addRow.appendChild(addBtn);
  wrap.appendChild(addRow);

  return wrap;
}

function renderItemCard(state, sectionKey, item, index, factory, onChange, rebuild) {
  const card = document.createElement('div');
  card.className = 'item-card';
  card.dataset.id = item.id;

  const actions = document.createElement('div');
  actions.className = 'item-card__actions';
  actions.innerHTML = `
    <button type="button" class="btn btn--sm btn--icon" title="Move up">↑</button>
    <button type="button" class="btn btn--sm btn--icon" title="Move down">↓</button>
    <button type="button" class="btn btn--sm btn--danger">Remove</button>
  `;

  const [upBtn, downBtn, removeBtn] = actions.querySelectorAll('button');
  upBtn.disabled = index === 0;
  downBtn.disabled = index === state.sections[sectionKey].items.length - 1;

  upBtn.addEventListener('click', () => {
    state.sections[sectionKey].items = reorderItems(state.sections[sectionKey].items, index, -1);
    onChange();
    rebuild();
  });
  downBtn.addEventListener('click', () => {
    state.sections[sectionKey].items = reorderItems(state.sections[sectionKey].items, index, 1);
    onChange();
    rebuild();
  });
  removeBtn.addEventListener('click', () => {
    if (state.sections[sectionKey].items.length <= 1) {
      state.sections[sectionKey].items = [factory()];
    } else {
      state.sections[sectionKey].items = state.sections[sectionKey].items.filter((i) => i.id !== item.id);
    }
    onChange();
    rebuild();
  });

  card.appendChild(actions);

  const body = document.createElement('div');
  body.appendChild(renderItemFields(state, sectionKey, item, onChange));
  card.appendChild(body);

  return card;
}

function renderItemFields(state, sectionKey, item, onChange) {
  const frag = document.createDocumentFragment();

  switch (sectionKey) {
    case 'experience':
      frag.appendChild(
        createInput('Company', item.company, (v) => {
          item.company = v;
          onChange();
        })
      );
      frag.appendChild(
        createInput('Role / Title', item.role, (v) => {
          item.role = v;
          onChange();
        })
      );
      frag.appendChild(
        createInput('Location', item.location, (v) => {
          item.location = v;
          onChange();
        })
      );
      frag.appendChild(createDateRow(item, onChange));
      frag.appendChild(renderBullets(item, onChange));
      break;

    case 'education':
      frag.appendChild(
        createInput('School', item.school, (v) => {
          item.school = v;
          onChange();
        })
      );
      const degreeRow = document.createElement('div');
      degreeRow.className = 'form-row';
      degreeRow.appendChild(wrapField('Degree', item.degree, (v) => { item.degree = v; onChange(); }));
      degreeRow.appendChild(wrapField('Field of Study', item.field, (v) => { item.field = v; onChange(); }));
      frag.appendChild(degreeRow);
      const dateRow = document.createElement('div');
      dateRow.className = 'form-row';
      dateRow.appendChild(wrapField('Start', item.start, (v) => { item.start = v; onChange(); }));
      dateRow.appendChild(wrapField('End', item.end, (v) => { item.end = v; onChange(); }));
      frag.appendChild(dateRow);
      frag.appendChild(
        createInput('Details (GPA, honors, etc.)', item.details, (v) => {
          item.details = v;
          onChange();
        })
      );
      break;

    case 'skills':
      frag.appendChild(
        createInput('Category', item.category, (v) => {
          item.category = v;
          onChange();
        })
      );
      const skillsStr = Array.isArray(item.skills) ? item.skills.join(', ') : item.skills || '';
      frag.appendChild(
        createInput('Skills (comma-separated)', skillsStr, (v) => {
          item.skills = v
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          onChange();
        })
      );
      break;

    case 'projects':
      frag.appendChild(
        createInput('Project Name', item.name, (v) => {
          item.name = v;
          onChange();
        })
      );
      frag.appendChild(
        createInput('Link', item.link, (v) => {
          item.link = v;
          onChange();
        })
      );
      frag.appendChild(
        createInput('Technologies', item.tech, (v) => {
          item.tech = v;
          onChange();
        })
      );
      frag.appendChild(
        createInput('Description', item.description, (v) => {
          item.description = v;
          onChange();
        }, 'textarea')
      );
      break;

    case 'certifications':
      frag.appendChild(
        createInput('Certification Name', item.name, (v) => {
          item.name = v;
          onChange();
        })
      );
      frag.appendChild(
        createInput('Issuer', item.issuer, (v) => {
          item.issuer = v;
          onChange();
        })
      );
      frag.appendChild(
        createInput('Date', item.date, (v) => {
          item.date = v;
          onChange();
        })
      );
      break;

    case 'languages':
      const langRow = document.createElement('div');
      langRow.className = 'form-row';
      langRow.appendChild(wrapField('Language', item.language, (v) => { item.language = v; onChange(); }));
      langRow.appendChild(wrapField('Proficiency', item.proficiency, (v) => { item.proficiency = v; onChange(); }));
      frag.appendChild(langRow);
      break;

    case 'custom':
      break;
  }

  return frag;
}

function wrapField(label, value, onInput) {
  const group = document.createElement('div');
  group.className = 'form-group';
  const lbl = document.createElement('label');
  lbl.textContent = label;
  const input = document.createElement('input');
  input.type = 'text';
  input.value = value || '';
  input.addEventListener('input', () => onInput(input.value));
  group.appendChild(lbl);
  group.appendChild(input);
  return group;
}

function createInput(label, value, onInput, type = 'input') {
  const group = document.createElement('div');
  group.className = 'form-group';
  const lbl = document.createElement('label');
  lbl.textContent = label;
  let el;
  if (type === 'textarea') {
    el = document.createElement('textarea');
    el.rows = 3;
  } else {
    el = document.createElement('input');
    el.type = 'text';
  }
  el.value = value || '';
  el.addEventListener('input', () => onInput(el.value));
  group.appendChild(lbl);
  group.appendChild(el);
  return group;
}

function createDateRow(item, onChange) {
  const wrap = document.createElement('div');
  const row = document.createElement('div');
  row.className = 'form-row';
  row.appendChild(wrapField('Start Date', item.start, (v) => { item.start = v; onChange(); }));
  row.appendChild(wrapField('End Date', item.end, (v) => { item.end = v; onChange(); }));
  wrap.appendChild(row);

  const checkGroup = document.createElement('div');
  checkGroup.className = 'form-group';
  const label = document.createElement('label');
  label.className = 'visibility-label';
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = item.current;
  checkbox.addEventListener('change', () => {
    item.current = checkbox.checked;
    onChange();
  });
  label.appendChild(checkbox);
  label.appendChild(document.createTextNode(' I currently work here'));
  checkGroup.appendChild(label);
  wrap.appendChild(checkGroup);
  return wrap;
}

function renderBullets(item, onChange) {
  const wrap = document.createElement('div');
  wrap.className = 'bullet-list';
  const label = document.createElement('label');
  label.textContent = 'Bullet Points';
  label.style.display = 'block';
  label.style.fontSize = '0.75rem';
  label.style.marginBottom = 'var(--space-1)';
  wrap.appendChild(label);

  item.bullets.forEach((bullet, bi) => {
    const row = document.createElement('div');
    row.className = 'bullet-row';
    const input = document.createElement('input');
    input.type = 'text';
    input.value = bullet;
    input.placeholder = 'Achievement or responsibility...';
    input.addEventListener('input', () => {
      item.bullets[bi] = input.value;
      onChange();
    });
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn--sm btn--danger btn--icon';
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', () => {
      if (item.bullets.length <= 1) item.bullets = [''];
      else item.bullets.splice(bi, 1);
      onChange();
      buildEditor(
        window.__resumeState,
        document.getElementById('editor-root'),
        window.__resumeOnChange
      );
    });
    row.appendChild(input);
    row.appendChild(removeBtn);
    wrap.appendChild(row);
  });

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn btn--sm';
  addBtn.textContent = '+ Add bullet';
  addBtn.addEventListener('click', () => {
    item.bullets.push('');
    onChange();
    buildEditor(
      window.__resumeState,
      document.getElementById('editor-root'),
      window.__resumeOnChange
    );
  });
  wrap.appendChild(addBtn);
  return wrap;
}

function renderLines(item, onChange) {
  const wrap = document.createElement('div');
  wrap.className = 'bullet-list';
  const label = document.createElement('label');
  label.textContent = 'Lines';
  label.style.display = 'block';
  label.style.fontSize = '0.75rem';
  label.style.marginBottom = 'var(--space-1)';
  wrap.appendChild(label);

  item.lines.forEach((line, li) => {
    const row = document.createElement('div');
    row.className = 'bullet-row';
    const input = document.createElement('input');
    input.type = 'text';
    input.value = line;
    input.addEventListener('input', () => {
      item.lines[li] = input.value;
      onChange();
    });
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn--sm btn--danger btn--icon';
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', () => {
      if (item.lines.length <= 1) item.lines = [''];
      else item.lines.splice(li, 1);
      onChange();
      buildEditor(
        window.__resumeState,
        document.getElementById('editor-root'),
        window.__resumeOnChange
      );
    });
    row.appendChild(input);
    row.appendChild(removeBtn);
    wrap.appendChild(row);
  });

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn btn--sm';
  addBtn.textContent = '+ Add line';
  addBtn.addEventListener('click', () => {
    item.lines.push('');
    onChange();
    buildEditor(
      window.__resumeState,
      document.getElementById('editor-root'),
      window.__resumeOnChange
    );
  });
  wrap.appendChild(addBtn);
  return wrap;
}
