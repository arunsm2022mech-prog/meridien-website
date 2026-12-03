// Every page of the site, with its address in each language.
// French is the default at the root; English lives under /en/.
export const SITE = 'https://www.meridienbrandsociety.com';

export const routes = {
  home: { fr: '/', en: '/en/' },
  projects: { fr: '/projets/', en: '/en/projects/' },
  team: { fr: '/equipe/', en: '/en/team/' },
  sessions: { fr: '/sessions/', en: '/en/sessions/' },
  membership: { fr: '/adhesion/', en: '/en/membership/' },
  work: { fr: '/entreprises/', en: '/en/work-with-us/' },
  legal: { fr: '/mentions-legales/', en: '/en/legal/' },
};

export const langs = ['fr', 'en'];

// Generated HTML file for a route, relative to the project root ('/en/team/' -> 'en/team/index.html').
export const fileFor = (path) => `${path.slice(1)}index.html`;
