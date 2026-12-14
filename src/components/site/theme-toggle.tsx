import { useEffect, useState } from 'react'
import { Icon } from './icon'

export const themeScript = `(function(){try{var t=localStorage.getItem('ricoui-theme');document.documentElement.dataset.theme=t==='dark'||t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch(e){}})()`

export function ThemeToggle({ labeled = false }: { labeled?: boolean }) {
  const dark = useSiteTheme() === 'dark'
  function toggle() {
    const next = !dark
    document.documentElement.dataset.theme = next ? 'dark' : 'light'
    try { localStorage.setItem('ricoui-theme', next ? 'dark' : 'light') } catch {}
  }
  return <button className="icon-button theme-toggle" aria-label={dark ? 'Use light theme' : 'Use dark theme'} title={dark ? 'Use light theme' : 'Use dark theme'} onClick={toggle}><Icon name={dark ? 'sun' : 'moon'} />{labeled && <span>{dark ? 'Switch to light mode' : 'Switch to dark mode'}</span>}</button>
}

export function useSiteTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  useEffect(() => {
    const update = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
    update()
    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])
  return theme
}
