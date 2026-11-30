import LearningNet from './LearningNet'
import ThemeToggle from './ThemeToggle'
import { profile, projects, education } from './data/content'

const Section = ({ title, children }) => (
  <section className='mt-16'>
    <h2 className='mb-5 text-sm text-muted'>{title}</h2>
    {children}
  </section>
)

const App = () => (
  <div className='mx-auto max-w-xl px-5 py-20 sm:py-28'>
    <header>
      <div className='flex items-center gap-4'>
        <img
          src={profile.photo}
          alt={profile.name}
          width='64'
          height='64'
          className='size-16 shrink-0 rounded-full object-cover ring-1 ring-line'
        />
        <div>
          <h1 className='text-xl font-medium'>{profile.name}</h1>
          <p className='mt-0.5 text-muted'>
            {profile.role} · {profile.location}
          </p>
        </div>
        <ThemeToggle />
      </div>
      <p className='mt-6 leading-relaxed'>{profile.intro}</p>
    </header>

    <div className='mt-12'>
      <LearningNet />
    </div>

    <Section title='Projects'>
      <ul className='space-y-6'>
        {projects.map((p) => (
          <li key={p.title}>
            <a href={p.href} target='_blank' rel='noreferrer' className='group block'>
              <h3 className='font-medium underline decoration-line underline-offset-4 transition-colors group-hover:decoration-fg'>
                {p.title}
              </h3>
              <p className='mt-1 leading-relaxed text-muted'>{p.description}</p>
              <p className='mt-1.5 font-mono text-xs text-faint'>{p.tags.join(' · ')}</p>
            </a>
          </li>
        ))}
      </ul>
    </Section>

    <Section title='Education'>
      <div className='flex items-baseline justify-between gap-4'>
        <div>
          <p>{education.degree}</p>
          <p className='text-muted'>{education.school}</p>
        </div>
        <p className='shrink-0 text-sm text-faint'>{education.years}</p>
      </div>
    </Section>

    <Section title='Contact'>
      <p className='leading-relaxed'>
        The best way to reach me is by email at{' '}
        <a href={`mailto:${profile.email}`} className='underline decoration-line underline-offset-4 hover:decoration-fg'>
          {profile.email}
        </a>
        .
      </p>
      <ul className='mt-4 flex gap-5 text-muted'>
        {profile.links.map((l) => (
          <li key={l.label}>
            <a href={l.href} target='_blank' rel='noreferrer' className='hover:text-fg'>
              {l.label} ↗
            </a>
          </li>
        ))}
        <li>
          <a href={profile.cv} download='Bashanta_Tiwari_Resume.pdf' className='hover:text-fg'>
            Résumé ↓
          </a>
        </li>
      </ul>
    </Section>

    <footer className='mt-24 text-sm text-faint'>© {new Date().getFullYear()} {profile.name}</footer>
  </div>
)

export default App
