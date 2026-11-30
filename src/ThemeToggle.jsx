import { useEffect, useState } from 'react'

const STORAGE_KEY = 'theme'
const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches
const currentTheme = () => document.documentElement.dataset.theme || (systemDark() ? 'dark' : 'light')

/* A single neuron: hollow in light mode, filled in dark mode. Click to flip. */
const ThemeToggle = () => {
  const [theme, setTheme] = useState(currentTheme)
  const [firing, setFiring] = useState(false)

  // Follow system changes until the visitor has made their own choice.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setTheme(currentTheme())
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* private mode: the switch still works for this visit */
    }
    setTheme(next)
    setFiring(false)
    requestAnimationFrame(() => setFiring(true))
  }

  const other = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type='button'
      onClick={toggle}
      onAnimationEnd={() => setFiring(false)}
      aria-label={`Switch to ${other} theme`}
      title={`Switch to ${other} theme`}
      className={`neuron group relative ml-auto grid size-9 shrink-0 cursor-pointer place-items-center self-start rounded-full text-fg ${
        firing ? 'is-firing' : ''
      }`}
    >
      <span className='pointer-events-none absolute right-10 top-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-xs text-faint opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100'>
        theme: {theme}
      </span>
      <span className='neuron-ring pointer-events-none absolute inset-[11px] rounded-full border border-current opacity-0' />
      <span
        className={`size-3.5 rounded-full border-[1.5px] border-current transition-[background-color,transform] duration-200 group-hover:scale-110 group-active:scale-90 ${
          theme === 'dark' ? 'bg-current' : 'bg-transparent'
        }`}
      />
    </button>
  )
}

export default ThemeToggle
