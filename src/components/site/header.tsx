import { Link, useRouterState } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { BookOpen, House, LayoutGrid, PanelsTopLeft, Menu, X } from 'lucide-react'
import { ThemeToggle } from './theme-toggle'
import { SearchTrigger } from './global-search'
import { GitHubStars } from './github-stars'
import { headerNavigation, siteLinks } from '../../data/site-navigation'

const navIcons = { Home: House, Components: LayoutGrid, Templates: PanelsTopLeft, Docs: BookOpen }

function BrandSymbol() {
  return <img className="brand-symbol" src="/logo.png" width={32} height={32} alt="" />
}

export function Header() {
  const path = useRouterState({ select: state => state.location.pathname })
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    const outside = (event: globalThis.PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); toggle.current?.focus() }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  const floating = path !== '/home'
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    if (!floating || path === '/browse') {
      setScrolled(false)
      return
    }
    const update = () => setScrolled(window.scrollY > 24)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [path, floating])
  return <header ref={header} data-menu-open={open} className={floating ? 'site-header floating-header' : 'site-header'} data-surface={path === '/browse' || scrolled}><div className="header-inner">
    <Link to={siteLinks.home} className="wordmark" aria-label="RicoUI Blocks home">{path === '/home' ? <span className="brand-mark">r.</span> : <BrandSymbol />}<span className="wordmark-name">Rico<span>UI</span></span><span className="brand-tag">Blocks</span></Link>
    <button className="mobile-nav-toggle icon-button" type="button" ref={toggle} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="site-primary-navigation" onClick={() => setOpen(!open)}>{open ? <X size={20}/> : <Menu size={20}/>}</button>
    <nav id="site-primary-navigation" aria-label="Primary navigation" className="header-nav">
      {headerNavigation.map(item => {
        const NavIcon = navIcons[item.label]
        return <Link key={item.to} to={item.to} onClick={() => setOpen(false)} activeProps={{ className: 'nav-active' }} activeOptions={{ exact: item.to === '/' }}>
          <NavIcon className="mobile-link-icon" size={17} aria-hidden="true"/>{item.label}
        </Link>
      })}
      <div className="mobile-nav-tools"><SearchTrigger /><ThemeToggle labeled /></div>
    </nav>
    <div className="header-social"><SearchTrigger compact />
      <a className="icon-button header-x-link" href={siteLinks.x} target="_blank" rel="noreferrer" aria-label="RicoUI on X">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z"/>
        </svg>
      </a>
      <GitHubStars /><ThemeToggle /></div>
  </div></header>
}
