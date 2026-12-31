export const NAV_ITEMS = [
  { label: 'Home', path: '/' },
  { label: 'Work', path: '/work' },
  { label: 'Team', path: '/team' },
  { label: 'About', path: '/about' },
  { label: 'Achievements', path: '/achievements' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Contact', path: '/contact' },
];

export const SITE_CONFIG = {
  brandName: 'Runtime',
  githubOrgUrl: 'https://github.com/sehjalsaxena/team-runtime',
  contactEndpoint: 'https://script.google.com/macros/s/AKfycbxHtXx1KCPm8nYAv-UjL99V_dWdqC0IqE1cscMkaCXa-T5aARGKLlH-0C_K11bP2_GF/exec', // Paste your Google Apps Script Web App URL (https://script.google.com/macros/s/.../exec)
  contactChannels: [
    {
      id: 'email',
      label: 'Email',
      placeholder: 'Configure email in src/data/site.js',
      href: null,
      configHint: 'Set href to "mailto:team@yourdomain.com" in src/data/site.js',
    },
    {
      id: 'github',
      label: 'GitHub',
      placeholder: 'Configure GitHub URL in src/data/site.js',
      href: 'https://github.com/sehjalsaxena/team-runtime',
      configHint: 'Set href to "https://github.com/your-org" in src/data/site.js',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      placeholder: 'Configure LinkedIn URL in src/data/site.js',
      href: null,
      configHint: 'Set href to "https://linkedin.com/company/your-team" in src/data/site.js',
    },
  ],
};
