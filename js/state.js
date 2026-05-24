function generateId() {
  return crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createExperienceItem(overrides = {}) {
  return {
    id: generateId(),
    company: '',
    role: '',
    location: '',
    start: '',
    end: '',
    current: false,
    bullets: [''],
    ...overrides,
  };
}

function createEducationItem(overrides = {}) {
  return {
    id: generateId(),
    school: '',
    degree: '',
    field: '',
    start: '',
    end: '',
    details: '',
    ...overrides,
  };
}

function createSkillCategory(overrides = {}) {
  return {
    id: generateId(),
    category: '',
    skills: [],
    ...overrides,
  };
}

function createProjectItem(overrides = {}) {
  return {
    id: generateId(),
    name: '',
    link: '',
    tech: '',
    description: '',
    ...overrides,
  };
}

function createCertificationItem(overrides = {}) {
  return {
    id: generateId(),
    name: '',
    issuer: '',
    date: '',
    ...overrides,
  };
}

function createLanguageItem(overrides = {}) {
  return {
    id: generateId(),
    language: '',
    proficiency: '',
    ...overrides,
  };
}

function createCustomBlock(overrides = {}) {
  return {
    id: generateId(),
    title: '',
    visible: true,
    layout: 'bullets',
    lines: [''],
    ...overrides,
  };
}

const CUSTOM_SECTION_PRESETS = [
  { title: 'Volunteer Work', lines: [''] },
  { title: 'Awards & Honors', lines: [''] },
  { title: 'Publications', lines: [''] },
  { title: 'References', lines: ['Available upon request'] },
  { title: 'Interests & Hobbies', lines: [''] },
  { title: 'Professional Memberships', lines: [''] },
];

function normalizeCustomItems(items) {
  if (!Array.isArray(items)) return [createCustomBlock()];
  return items.map((item) => ({
    ...createCustomBlock(),
    ...item,
    id: item.id || generateId(),
    visible: item.visible !== false,
    layout: item.layout === 'paragraph' ? 'paragraph' : 'bullets',
    lines: Array.isArray(item.lines) && item.lines.length ? item.lines : [''],
  }));
}

function getDefaultState() {
  return {
    meta: {
      template: 'classic',
      pageSize: 'a4',
      updatedAt: null,
      sectionOrder: getDefaultSectionOrder(),
    },
    personal: {
      name: '',
      title: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      github: '',
    },
    sections: {
      summary: { visible: true, text: '' },
      experience: { visible: true, items: [createExperienceItem()] },
      education: { visible: true, items: [createEducationItem()] },
      skills: { visible: true, items: [createSkillCategory()] },
      projects: { visible: true, items: [createProjectItem()] },
      certifications: { visible: true, items: [createCertificationItem()] },
      languages: { visible: true, items: [createLanguageItem()] },
      custom: { visible: true, items: [] },
    },
  };
}

function getSampleState() {
  return {
    meta: {
      template: 'classic',
      pageSize: 'a4',
      updatedAt: null,
      sectionOrder: getDefaultSectionOrder(),
    },
    personal: {
      name: 'Alex Morgan',
      title: 'Senior Software Engineer',
      email: 'alex.morgan@email.com',
      phone: '(555) 123-4567',
      location: 'San Francisco, CA',
      website: 'alexmorgan.dev',
      linkedin: 'linkedin.com/in/alexmorgan',
      github: 'github.com/alexmorgan',
    },
    sections: {
      summary: {
        visible: true,
        text: 'Results-driven software engineer with 8+ years building scalable web applications. Passionate about clean architecture, developer experience, and delivering user-focused products.',
      },
      experience: {
        visible: true,
        items: [
          createExperienceItem({
            company: 'TechCorp Inc.',
            role: 'Senior Software Engineer',
            location: 'San Francisco, CA',
            start: 'Jan 2021',
            end: '',
            current: true,
            bullets: [
              'Led migration of monolith to microservices, reducing deploy time by 60%',
              'Mentored team of 5 engineers; established code review and testing standards',
              'Built real-time analytics dashboard serving 50K+ daily active users',
            ],
          }),
          createExperienceItem({
            company: 'StartupXYZ',
            role: 'Full Stack Developer',
            location: 'Remote',
            start: 'Mar 2018',
            end: 'Dec 2020',
            current: false,
            bullets: [
              'Developed customer-facing React application from zero to 10K users',
              'Designed RESTful APIs with Node.js and PostgreSQL',
            ],
          }),
        ],
      },
      education: {
        visible: true,
        items: [
          createEducationItem({
            school: 'State University',
            degree: 'B.S.',
            field: 'Computer Science',
            start: '2014',
            end: '2018',
            details: 'GPA 3.8, Dean\'s List',
          }),
        ],
      },
      skills: {
        visible: true,
        items: [
          createSkillCategory({
            category: 'Languages',
            skills: ['JavaScript', 'TypeScript', 'Python', 'SQL'],
          }),
          createSkillCategory({
            category: 'Frameworks',
            skills: ['React', 'Node.js', 'Express', 'PostgreSQL'],
          }),
          createSkillCategory({
            category: 'Tools',
            skills: ['Git', 'Docker', 'AWS', 'CI/CD'],
          }),
        ],
      },
      projects: {
        visible: true,
        items: [
          createProjectItem({
            name: 'Open Source CLI Tool',
            link: 'github.com/alexmorgan/cli-tool',
            tech: 'Node.js, TypeScript',
            description: 'Developer productivity tool with 2K+ GitHub stars and active community contributions.',
          }),
        ],
      },
      certifications: {
        visible: true,
        items: [
          createCertificationItem({
            name: 'AWS Solutions Architect',
            issuer: 'Amazon Web Services',
            date: '2023',
          }),
        ],
      },
      languages: {
        visible: true,
        items: [
          createLanguageItem({ language: 'English', proficiency: 'Native' }),
          createLanguageItem({ language: 'Spanish', proficiency: 'Professional' }),
        ],
      },
      custom: {
        visible: true,
        items: [
          createCustomBlock({
            title: 'Volunteer Work',
            lines: ['Code mentor at local nonprofit coding bootcamp (2022–present)'],
          }),
          createCustomBlock({
            title: 'Awards & Honors',
            lines: ['Employee of the Year, TechCorp Inc. (2023)'],
          }),
        ],
      },
    },
  };
}

function mergeState(saved) {
  const defaults = getDefaultState();
  if (!saved || typeof saved !== 'object') return defaults;

  const meta = { ...defaults.meta, ...saved.meta };
  if (typeof normalizeTemplate === 'function') {
    meta.template = normalizeTemplate(meta.template);
  }

  const merged = {
    meta,
    personal: { ...defaults.personal, ...saved.personal },
    sections: {
      summary: { ...defaults.sections.summary, ...saved.sections?.summary },
      experience: {
        ...defaults.sections.experience,
        ...saved.sections?.experience,
        items: saved.sections?.experience?.items?.length
          ? saved.sections.experience.items
          : defaults.sections.experience.items,
      },
      education: {
        ...defaults.sections.education,
        ...saved.sections?.education,
        items: saved.sections?.education?.items?.length
          ? saved.sections.education.items
          : defaults.sections.education.items,
      },
      skills: {
        ...defaults.sections.skills,
        ...saved.sections?.skills,
        items: saved.sections?.skills?.items?.length
          ? saved.sections.skills.items
          : defaults.sections.skills.items,
      },
      projects: {
        ...defaults.sections.projects,
        ...saved.sections?.projects,
        items: saved.sections?.projects?.items?.length
          ? saved.sections.projects.items
          : defaults.sections.projects.items,
      },
      certifications: {
        ...defaults.sections.certifications,
        ...saved.sections?.certifications,
        items: saved.sections?.certifications?.items?.length
          ? saved.sections.certifications.items
          : defaults.sections.certifications.items,
      },
      languages: {
        ...defaults.sections.languages,
        ...saved.sections?.languages,
        items: saved.sections?.languages?.items?.length
          ? saved.sections.languages.items
          : defaults.sections.languages.items,
      },
      custom: {
        ...defaults.sections.custom,
        ...saved.sections?.custom,
        items: normalizeCustomItems(
          saved.sections?.custom?.items?.length
            ? saved.sections.custom.items
            : defaults.sections.custom.items
        ),
      },
    },
  };

  if (typeof normalizeSectionOrder === 'function') {
    normalizeSectionOrder(saved.meta?.sectionOrder, merged);
  }

  return merged;
}

function reorderItems(items, index, direction) {
  const newIndex = index + direction;
  if (newIndex < 0 || newIndex >= items.length) return items;
  const copy = [...items];
  [copy[index], copy[newIndex]] = [copy[newIndex], copy[index]];
  return copy;
}
