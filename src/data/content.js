// All site content lives here. Add new projects to the `projects` list.

const base = import.meta.env.BASE_URL

export const profile = {
  name: 'Bashanta Tiwari',
  role: 'Computer Science (AI) student',
  location: 'Kathmandu, Nepal',
  intro:
    'I’m learning to become an AI engineer. I build small, practical things with Python and machine learning.',
  email: 'tiwaribashanta9@gmail.com',
  cv: `${base}assets/Bashanta_Tiwari_Resume.pdf`,
  photo: `${base}assets/avatar.jpg`,
  links: [
    { label: 'GitHub', href: 'https://github.com/bashantatiwari' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/bashantatiwari/' },
  ],
}

export const projects = [
  {
    title: 'SelfGlance',
    description: 'A desktop assistant that runs a language model locally to help you stick to your daily plan.',
    tags: ['Rust', 'Tauri', 'Local LLM'],
    href: 'https://github.com/bashantatiwari/selfglance_app',
  },
  {
    title: 'X-Lens',
    description: 'An API that checks image quality before asking a vision-language model about the image.',
    tags: ['Python', 'FastAPI', 'Qwen2.5-VL'],
    href: 'https://github.com/bashantatiwari/X-Lens',
  },
  {
    title: 'Worthly',
    description: 'Estimates laptop prices from hardware specs using a Random Forest model.',
    tags: ['scikit-learn', 'Django'],
    href: 'https://worthly-flax.vercel.app',
  },
]

export const education = {
  degree: 'BSc Computer Science (AI)',
  school: 'Birmingham City University',
  years: '2024 – present',
}
