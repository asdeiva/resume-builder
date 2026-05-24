function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatDateRange(start, end, current) {
  if (!start && !end && !current) return '';
  const endPart = current ? 'Present' : end || '';
  if (start && endPart) return `${start} – ${endPart}`;
  return start || endPart;
}

function formatUrl(url) {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  return `https://${trimmed}`;
}

function displayUrl(url) {
  if (!url) return '';
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

function renderContactItems(personal) {
  const items = [];
  if (personal.email) items.push({ type: 'text', value: personal.email });
  if (personal.phone) items.push({ type: 'text', value: personal.phone });
  if (personal.location) items.push({ type: 'text', value: personal.location });
  if (personal.website) {
    items.push({ type: 'link', href: formatUrl(personal.website), label: displayUrl(personal.website) });
  }
  if (personal.linkedin) {
    items.push({ type: 'link', href: formatUrl(personal.linkedin), label: displayUrl(personal.linkedin) });
  }
  if (personal.github) {
    items.push({ type: 'link', href: formatUrl(personal.github), label: displayUrl(personal.github) });
  }
  return items;
}

function renderSummarySection(state) {
  const { summary } = state.sections;
  if (!summary.visible || !summary.text.trim()) return '';
  return `
    <section class="resume__section">
      <h2 class="resume__section-title">Summary</h2>
      <p class="resume__summary">${escapeHtml(summary.text)}</p>
    </section>
  `;
}

function renderExperienceSection(state) {
  const { experience } = state.sections;
  if (!experience.visible) return '';
  const items = experience.items.filter(
    (e) => e.company || e.role || e.bullets.some((b) => b.trim())
  );
  if (!items.length) return '';

  let html = `<section class="resume__section"><h2 class="resume__section-title">Experience</h2>`;
  items.forEach((job) => {
    const dates = formatDateRange(job.start, job.end, job.current);
    const bullets = job.bullets.filter((b) => b.trim());
    html += `
      <div class="resume-entry">
        <div class="resume-entry__dates">${escapeHtml(dates)}</div>
        <div class="resume-entry__body">
          <div class="resume-entry__heading">
            <h3 class="resume-entry__role">${escapeHtml(job.role || 'Role')}</h3>
            ${job.location ? `<span class="resume-entry__location">${escapeHtml(job.location)}</span>` : ''}
          </div>
          <p class="resume-entry__company">${escapeHtml(job.company)}</p>
          ${bullets.length ? `
            <ul class="resume__bullets">
              ${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
            </ul>
          ` : ''}
        </div>
      </div>
    `;
  });
  html += `</section>`;
  return html;
}

function renderEducationSection(state) {
  const { education } = state.sections;
  if (!education.visible) return '';
  const items = education.items.filter((e) => e.school || e.degree);
  if (!items.length) return '';

  let html = `<section class="resume__section"><h2 class="resume__section-title">Education</h2>`;
  items.forEach((edu) => {
    const dates = formatDateRange(edu.start, edu.end, false);
    const degreeLine = [edu.degree, edu.field].filter(Boolean).join(' in ');
    html += `
      <div class="resume-entry">
        <div class="resume-entry__dates">${escapeHtml(dates)}</div>
        <div class="resume-entry__body">
          <h3 class="resume-entry__role">${escapeHtml(edu.school)}</h3>
          ${degreeLine ? `<p class="resume-entry__company">${escapeHtml(degreeLine)}</p>` : ''}
          ${edu.details ? `<p class="resume-entry__detail">${escapeHtml(edu.details)}</p>` : ''}
        </div>
      </div>
    `;
  });
  html += `</section>`;
  return html;
}

function renderSkillsSection(state) {
  const { skills } = state.sections;
  if (!skills.visible) return '';
  const items = skills.items.filter(
    (s) => s.category || (Array.isArray(s.skills) ? s.skills.length : s.skills)
  );
  if (!items.length) return '';

  let html = `<section class="resume__section"><h2 class="resume__section-title">Skills</h2><div class="resume-skills">`;
  items.forEach((cat) => {
    const skillList = Array.isArray(cat.skills)
      ? cat.skills
      : String(cat.skills || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    if (!skillList.length && !cat.category) return;
    html += `
      <div class="resume-skills__row">
        <span class="resume-skills__category">${escapeHtml(cat.category)}</span>
        <p class="resume-skills__list">${skillList.map(escapeHtml).join(' · ')}</p>
      </div>
    `;
  });
  html += `</div></section>`;
  return html;
}

function renderProjectsSection(state) {
  const { projects } = state.sections;
  if (!projects.visible) return '';
  const items = projects.items.filter((p) => p.name || p.description);
  if (!items.length) return '';

  let html = `<section class="resume__section"><h2 class="resume__section-title">Projects</h2>`;
  items.forEach((proj) => {
    const link = proj.link ? formatUrl(proj.link) : '';
    html += `
      <div class="resume-project">
        <div class="resume-project__header">
          <h3 class="resume-project__name">
            ${link
              ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener">${escapeHtml(proj.name)}</a>`
              : escapeHtml(proj.name)}
          </h3>
          ${proj.tech ? `<span class="resume-project__tech">${escapeHtml(proj.tech)}</span>` : ''}
        </div>
        ${proj.description ? `<p class="resume-project__desc">${escapeHtml(proj.description)}</p>` : ''}
      </div>
    `;
  });
  html += `</section>`;
  return html;
}

function renderCertificationsSection(state) {
  const { certifications } = state.sections;
  if (!certifications.visible) return '';
  const items = certifications.items.filter((c) => c.name);
  if (!items.length) return '';

  let html = `<section class="resume__section"><h2 class="resume__section-title">Certifications</h2>`;
  items.forEach((cert) => {
    html += `
      <div class="resume-line-item">
        <span><strong>${escapeHtml(cert.name)}</strong>${cert.issuer ? ` — ${escapeHtml(cert.issuer)}` : ''}</span>
        <span class="resume-line-item__meta">${escapeHtml(cert.date)}</span>
      </div>
    `;
  });
  html += `</section>`;
  return html;
}

function renderLanguagesSection(state) {
  const { languages } = state.sections;
  if (!languages.visible) return '';
  const items = languages.items.filter((l) => l.language);
  if (!items.length) return '';

  let html = `<section class="resume__section"><h2 class="resume__section-title">Languages</h2>`;
  items.forEach((lang) => {
    html += `
      <div class="resume-line-item">
        <span>${escapeHtml(lang.language)}</span>
        <span class="resume-line-item__meta">${escapeHtml(lang.proficiency)}</span>
      </div>
    `;
  });
  html += `</section>`;
  return html;
}

function renderCustomItemSection(state, itemId) {
  const { custom } = state.sections;
  if (!custom.visible) return '';
  const block = custom.items.find((i) => i.id === itemId);
  if (!block || block.visible === false) return '';
  if (!block.title?.trim() && !block.lines.some((l) => l.trim())) return '';

  const lines = block.lines.filter((l) => l.trim());
  const sectionTitle = block.title?.trim() || 'Custom Section';
  const layout = block.layout === 'paragraph' ? 'paragraph' : 'bullets';

  let html = `<section class="resume__section">`;
  html += `<h2 class="resume__section-title">${escapeHtml(sectionTitle)}</h2>`;
  html += `<div class="resume-custom-block resume-custom-block--${layout}">`;
  if (lines.length) {
    if (layout === 'paragraph') {
      html += lines.map((l) => `<p class="resume-custom-block__para">${escapeHtml(l)}</p>`).join('');
    } else {
      html += `<ul class="resume-custom-block__lines">${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`;
    }
  }
  html += `</div></section>`;
  return html;
}

const SECTION_RENDERERS = {
  summary: renderSummarySection,
  experience: renderExperienceSection,
  education: renderEducationSection,
  skills: renderSkillsSection,
  projects: renderProjectsSection,
  certifications: renderCertificationsSection,
  languages: renderLanguagesSection,
};

function renderSectionByKey(state, key) {
  if (key.startsWith('custom:')) {
    return renderCustomItemSection(state, key.slice(7));
  }
  const renderer = SECTION_RENDERERS[key];
  return renderer ? renderer(state) : '';
}

function renderResume(state, container) {
  const { personal, meta } = state;
  const contactItems = renderContactItems(personal);
  const order = getEffectiveSectionOrder(state);

  let html = `
    <article class="resume" id="resume-preview">
      <header class="resume__header">
        ${personal.name ? `<h1 class="resume__name">${escapeHtml(personal.name)}</h1>` : ''}
        ${personal.title ? `<p class="resume__title">${escapeHtml(personal.title)}</p>` : ''}
        ${contactItems.length ? `
          <div class="resume__contact">
            ${contactItems.map((item, i) => `
              <span class="resume__contact-item">
                ${i > 0 ? '<span class="resume__contact-sep"></span>' : ''}
                ${item.type === 'link'
                  ? `<a href="${escapeHtml(item.href)}" target="_blank" rel="noopener">${escapeHtml(item.label)}</a>`
                  : escapeHtml(item.value)}
              </span>
            `).join('')}
          </div>
        ` : ''}
      </header>
  `;

  order.forEach((key) => {
    html += renderSectionByKey(state, key);
  });

  html += `</article>`;

  container.innerHTML = html;

  const wrapper = document.getElementById('preview-wrapper');
  if (wrapper) {
    wrapper.className = `preview-wrapper preview-wrapper--${meta.pageSize}`;
    applyTemplateClass(wrapper, meta.template);
  }
}
