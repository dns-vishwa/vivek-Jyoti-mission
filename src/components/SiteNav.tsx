'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, ChevronDown, HeartHandshake, Menu, X } from 'lucide-react'

type NavLink = { label: string; href: string; children?: { label: string; href: string }[] }

export function SiteNav({ links, label, href }: { links: NavLink[]; label: string; href: string }) {
  const pathname = usePathname()
  const [expandedAt, setExpandedAt] = useState<string | null>(null)
  const [dropdown, setDropdown] = useState('')
  const navRef = useRef<HTMLElement>(null)
  const open = expandedAt === pathname
  const close = () => {
    setExpandedAt(null)
    setDropdown('')
  }

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setDropdown('')
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [])

  return (
    <>
      <button
        className="menu-toggle"
        type="button"
        aria-controls="primary-menu"
        aria-expanded={open}
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => (open ? close() : setExpandedAt(pathname))}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      <nav
        ref={navRef}
        id="primary-menu"
        className={'primary-nav' + (open ? ' opened' : '')}
        aria-label="Main navigation"
        onKeyDown={event => {
          if (event.key === 'Escape') {
            if (dropdown) {
              event.currentTarget.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus()
              setDropdown('')
            } else close()
          }
        }}
      >
        {links.map((link, index) => {
          const childMatch = link.children?.some(child => {
            const base = child.href.split('#')[0]
            return base && base !== '/' && (pathname === base || pathname.startsWith(base + '/'))
          })
          const current =
            link.href === '/'
              ? pathname === '/'
              : pathname === link.href || pathname.startsWith(link.href + '/') || Boolean(childMatch)

          return link.children?.length ? (
            <div
              className={'nav-group' + (dropdown === link.href ? ' is-open' : '')}
              key={link.href}
              onMouseEnter={() => {
                if (typeof window !== 'undefined' && window.innerWidth > 960) setDropdown(link.href)
              }}
              onMouseLeave={() => {
                if (typeof window !== 'undefined' && window.innerWidth > 960) setDropdown('')
              }}
            >
              <div className="nav-parent">
                <Link
                  className={current ? 'active' : ''}
                  aria-current={current ? 'page' : undefined}
                  href={link.href}
                  onClick={close}
                >
                  {link.label}
                </Link>
                <button
                  type="button"
                  aria-label={'Toggle ' + link.label + ' submenu'}
                  aria-expanded={dropdown === link.href}
                  aria-controls={'nav-items-' + index}
                  onClick={() => setDropdown(prev => (prev === link.href ? '' : link.href))}
                >
                  <ChevronDown size={14} />
                </button>
              </div>
              <ul className="nav-dropdown" id={'nav-items-' + index} hidden={dropdown !== link.href}>
                {link.children.map(child => (
                  <li key={child.href}>
                    <Link href={child.href} onClick={close}>
                      <span>{child.label}</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <Link
              key={link.href}
              href={link.href}
              className={current ? 'active' : ''}
              aria-current={current ? 'page' : undefined}
              onClick={close}
            >
              {link.label}
            </Link>
          )
        })}
        <Link href={href} className="button button-donate nav-mobile-action" onClick={close}>
          <HeartHandshake size={15} />
          {label}
        </Link>
      </nav>
      <Link href={href} className="button button-donate nav-action" onClick={close}>
        <HeartHandshake size={15} />
        {label}
      </Link>
    </>
  )
}
