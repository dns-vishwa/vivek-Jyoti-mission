import Link from 'next/link'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { ComponentProps, ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'

export function PageBanner({
  title,
  description,
  eyebrow,
  trail,
  bengaliTitle,
  variant = 'light',
  children,
}: {
  title: string
  description?: string | null
  eyebrow?: string
  trail?: { label: string; href: string }[]
  bengaliTitle?: string | null
  variant?: 'light' | 'maroon'
  children?: ReactNode
}) {
  return (
    <section className={'page-banner' + (variant === 'maroon' ? ' page-banner-maroon' : '')}>
      <div className="wrap page-banner-inner">
        {trail && (
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            {trail.map(link => (
              <span className="breadcrumb-step" key={link.href}>
                <ChevronRight size={13} />
                <Link href={link.href}>{link.label}</Link>
              </span>
            ))}
            <ChevronRight size={13} />
            <span aria-current="page">{title}</span>
          </nav>
        )}
        {eyebrow && (
          <p className="eyebrow">
            <span />
            {eyebrow}
          </p>
        )}
        <h1>{title}</h1>
        {bengaliTitle && (
          <p className="banner-bengali" lang="bn">
            {bengaliTitle}
          </p>
        )}
        {description && <p className="banner-lead">{description}</p>}
        {children}
      </div>
    </section>
  )
}

export function BodyText({
  data,
  bengali = false,
  className = '',
}: {
  data: ComponentProps<typeof RichText>['data'] | null | undefined
  bengali?: boolean
  className?: string
}) {
  if (!data) return null
  return (
    <div className={('prose-content ' + className).trim()} lang={bengali ? 'bn' : undefined}>
      <RichText data={data} />
    </div>
  )
}
