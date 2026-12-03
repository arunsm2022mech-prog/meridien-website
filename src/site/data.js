// Facts that are the same in both languages: names, colours, logos, links.
// Text that changes with the language lives in src/i18n/fr.js and src/i18n/en.js.

export const contact = {
  email: 'contact@meridienbrandsociety.com',
  linkedin: 'https://www.linkedin.com/company/meridien-brand-society/',
  instagram: 'https://www.instagram.com/meridienbrandsociety/',
  // Paste the Calendly booking link here when the account exists; the booking block then appears.
  calendly: '',
};

// Client projects, in display order. `team[0]` is the person leading the project.
// `role` keys are translated in i18n (roles.*).
export const projects = [
  {
    id: 'rosy', name: 'Rosy Fresh', color: '#02465D',
    logo: { src: '/logos/rosy-fresh.png', w: 873, h: 513 },
    team: [{ name: 'Sirine', role: 'pm' }, 'Guan Wei', 'Muhammad Asjad', 'Xinyu', 'Guiza'],
  },
  {
    id: 'flaneries', name: 'Les Flâneries Musicales de Reims', color: '#EB1C24',
    logo: { src: '/logos/flaneries.png', w: 777, h: 612 },
    team: [{ name: 'Aditi', role: 'lead' }, 'Celestina', 'Sriganga', 'Shobhit', 'Samy', 'Charlotte'],
  },
  {
    id: 'tea', name: 'Tea Signal', color: '#2E5E4E',
    wordmark: 'Tea Signal',
    team: [{ name: 'Rithu', role: 'pm' }, 'Prassad', 'Mio', 'Mithun', 'Nishta'],
  },
  {
    id: 'bioli', name: 'Bioli', color: '#00AB38',
    logo: { src: '/logos/bioli.png', w: 612, h: 285 },
    team: [{ name: 'Abir', role: 'pm' }],
  },
];

// The bureau (decision board). Roles are translated in i18n (roles.*).
export const bureau = [
  { name: 'Marc', role: 'president' },
  { name: 'Sam', role: 'vp' },
  { name: 'Yidan', role: 'vp' },
];

// Departments, in the order of the organisation chart. Add first names to `members` when known.
export const departments = [
  { id: 'partnerships', members: [] },
  { id: 'communication', members: [] },
  { id: 'projects', members: [] },
  { id: 'events', members: [] },
  { id: 'training', members: [] },
];

export const poster = { src: '/events/christmas-dinner-2026.jpg', w: 720, h: 1018 };
