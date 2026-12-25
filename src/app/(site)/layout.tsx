import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Mail, MapPin, Phone, Youtube } from 'lucide-react'
import '@fontsource-variable/cormorant-garamond'
import '@fontsource-variable/dm-sans'
import '@fontsource/noto-serif-bengali/400.css'
import './site.css'
import { SiteNav } from '@/components/SiteNav'
import { Emblem } from '@/components/Emblem'
import { getSettings, safeHref, siteURL } from '@/lib/content'
import { corePhilosophy, missionMotto } from '@/lib/mission-content'

export const dynamic = 'force-dynamic'
export async function generateMetadata(): Promise<Metadata> {
  const { branding, logo, shareImage } = await getSettings()
  const share = shareImage?.url ?? '/images/share.jpg'
  return {
    metadataBase: new URL(siteURL),
    title: { default: branding.seoTitle, template: '%s | ' + branding.seoTitle },
    description: branding.seoDescription,
    openGraph: { type: 'website', siteName: branding.seoTitle, title: branding.seoTitle, description: branding.seoDescription, images: [share] },
    twitter: { card: 'summary_large_image', title: branding.seoTitle, description: branding.seoDescription, images: [share] },
    icons: logo?.url ? { icon: logo.url } : { icon: '/mark.svg' },
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { organisation, navigation, footer, logo, announcement } = await getSettings()
  const links = navigation.links.map(link => ({
    label: link.label,
    href: safeHref(link.href),
    children: link.children?.map(child => ({ label: child.label, href: safeHref(child.href) })),
  }))

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#content">Skip to content</a>

        <div className="utility">
          <div className="wrap utility-inner">
            <div className="utility-brand">
              <span lang="bn" className="utility-bn">{organisation.bengaliName}</span>
              <span className="utility-dot" aria-hidden="true">•</span>
              <span className="utility-pillars">{corePhilosophy}</span>
            </div>
            <span className="utility-message">
              {announcement ? (
                <Link href={safeHref(announcement.link, '/news')}>{announcement.title} →</Link>
              ) : (
                organisation.tagline
              )}
            </span>
            <div className="utility-actions">
              <a
                href="https://www.youtube.com/@swadesitvbharat?sub_confirmation=1"
                target="_blank"
                rel="noreferrer"
                className="utility-yt"
              >
                <Youtube size={13} /> SwadesiTV
              </a>
              <Link href="/contact">Enquiries <ArrowUpRight size={12} /></Link>
            </div>
          </div>
        </div>

        <header className="site-header">
          <div className="wrap header-inner">
            <Link className="identity" href="/">
              {logo?.url ? (
                <img className="brand-logo" src={logo.url} alt="" width={50} height={50} />
              ) : (
                <Emblem />
              )}
              <span className="identity-text">
                <strong>{organisation.shortName}</strong>
                <small>Public Charitable Trust</small>
              </span>
            </Link>
            <SiteNav links={links} label={navigation.actionLabel} href={safeHref(navigation.actionHref, '/donate')} />
          </div>
        </header>

        <main id="content">{children}</main>

        <footer className="site-footer">
          <div className="footer-motto-band">
            <div className="wrap footer-motto-inner">
              <span>{missionMotto}</span>
            </div>
          </div>

          <div className="wrap footer-main">
            <div className="footer-col-brand">
              <Link className="identity footer-identity" href="/">
                {logo?.url ? (
                  <img className="brand-logo" src={logo.url} alt="" width={50} height={50} />
                ) : (
                  <Emblem />
                )}
                <span className="identity-text">
                  <strong>{organisation.shortName}</strong>
                  <small>Public Charitable Trust</small>
                </span>
              </Link>
              <p className="footer-tagline">{organisation.tagline}</p>
              <p className="footer-desc">{footer.description}</p>
              <p className="footer-bengali" lang="bn">{organisation.bengaliName}</p>
            </div>

            <div className="footer-col">
              <h2>Institution</h2>
              <Link href="/about">About the Trust</Link>
              <Link href="/vision-mission">Vision &amp; Mission</Link>
              <Link href="/activities">Our Activities</Link>
              <Link href="/media-conclave">Media Conclave Series</Link>
              <Link href="/events">Events &amp; Conclaves</Link>
              <Link href="/gallery">Media Gallery</Link>
              <Link href="/news">News &amp; Updates</Link>
            </div>

            <div className="footer-col">
              <h2>Participate &amp; Digital</h2>
              <Link href="/donate">Support &amp; Donate</Link>
              <Link href="/partnerships">Sponsorship &amp; Partnerships</Link>
              <Link href="/volunteer">Volunteer With Us</Link>
              <Link href="/media">Media &amp; Digital Initiatives</Link>
              {organisation.socialLinks.map((link: { label: string; href: string }) => (
                <Link key={link.href} href={safeHref(link.href)}>
                  {link.label} <ArrowUpRight size={13} />
                </Link>
              ))}
            </div>

            <div className="footer-col">
              <h2>Correspondence</h2>
              {organisation.address && (
                <p className="footer-contact-item"><MapPin size={15} /> <span>{organisation.address}</span></p>
              )}
              {organisation.email && (
                <a className="footer-contact-item" href={'mailto:' + organisation.email}>
                  <Mail size={15} /> <span>{organisation.email}</span>
                </a>
              )}
              {organisation.phone && (
                <a className="footer-contact-item" href={'tel:' + organisation.phone.replace(/[^\d+]/g, '')}>
                  <Phone size={15} /> <span>{organisation.phone}</span>
                </a>
              )}
              {organisation.partnershipEmail && (
                <div className="footer-partner-box">
                  <small>Media Conclave Partnerships</small>
                  <a href={'mailto:' + organisation.partnershipEmail}>{organisation.partnershipEmail}</a>
                </div>
              )}
              <Link className="footer-cta-link" href="/contact">
                Send an institutional enquiry <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>

          <div className="wrap footer-bottom">
            <span>© {new Date().getFullYear()} {footer.copyright}. All Rights Reserved.</span>
            <div>
              {footer.links.map(link => (
                <Link key={link.href} href={safeHref(link.href)}>{link.label}</Link>
              ))}
            </div>
          </div>
        </footer>
      </body>
    </html>
  )
}
