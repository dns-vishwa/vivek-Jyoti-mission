import type { GlobalConfig } from 'payload'
import { editors, publicRead } from './access'
import { image, labeled, text, textarea } from './collections'

const access = { read: publicRead, update: editors }
const links = { name: 'links', type: 'array' as const, fields: [text('label', true), text('href', true, 1000)] }
export const globals: GlobalConfig[] = [
  {
    slug: 'organisation',
    label: 'Website Settings',
    admin: { group: 'Administration' },
    access,
    fields: [
      {
        type: 'tabs',
        tabs: [
          {
            label: 'Organisation Identity',
            fields: [
              labeled(text('name'), 'Organisation Name'),
              labeled(text('shortName'), 'Short Name'),
              labeled(text('bengaliName'), 'Bengali Name (Optional)'),
              labeled(text('tagline'), 'Official Tagline'),
              labeled(textarea('description'), 'About the Mission'),
            ],
          },
          {
            label: 'Contact Information',
            fields: [
              labeled(textarea('address'), 'Office Address'),
              { name: 'email', label: 'Primary Contact Email', type: 'email' },
              labeled(text('phone'), 'Primary Contact Phone'),
              { name: 'partnershipEmail', label: 'Partnership & Sponsorship Email', type: 'email' },
            ],
          },
          {
            label: 'Social Media Links',
            fields: [
              { ...links, name: 'socialLinks', label: 'Social Media Links' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'navigation',
    label: 'Navigation Menu',
    admin: { group: 'Administration' },
    access,
    fields: [
      { ...links, label: 'Top Navigation Links', fields: [...links.fields, { ...links, name: 'children', label: 'Dropdown Items' }] },
      labeled(text('actionLabel'), 'Header Button Text'),
      labeled(text('actionHref'), 'Header Button Link'),
    ],
  },
  {
    slug: 'home',
    label: 'Homepage',
    admin: { group: 'Content Management' },
    access,
    fields: [
      {
        type: 'tabs',
        tabs: [
          {
            label: 'Homepage Banner',
            fields: [
              labeled(text('heroEyebrow'), 'Banner Eyebrow'),
              labeled(text('heroTitle'), 'Homepage Headline'),
              labeled(text('heroAccent'), 'Headline Accent'),
              labeled(text('heroStatement'), 'Core Philosophy Statement'),
              { ...links, name: 'heroPlatforms', label: 'Featured Media Platforms' },
              labeled(textarea('heroDescription'), 'Homepage Introduction'),
              labeled(image('heroImage'), 'Homepage Banner Image'),
              labeled(text('primaryLabel'), 'Primary Button Label'),
              labeled(text('primaryHref'), 'Primary Button Link'),
              labeled(text('secondaryLabel'), 'Secondary Button Label'),
              labeled(text('secondaryHref'), 'Secondary Button Link'),
            ],
          },
          {
            label: 'About the Mission',
            fields: [
              labeled(text('aboutTitle'), 'About Section Heading'),
              labeled(textarea('aboutDescription'), 'About the Mission Summary'),
              labeled(image('aboutImage'), 'About Section Photograph'),
              labeled(text('visionTitle'), 'Vision Heading'),
              labeled(textarea('vision'), 'Vision Statement'),
              labeled(text('missionTitle'), 'Mission Heading'),
              labeled(textarea('mission'), 'Mission Statement'),
            ],
          },
          {
            label: 'Events, Gallery & Support CTA',
            fields: [
              labeled(text('eventsTitle'), 'Events Section Heading'),
              labeled(textarea('eventsDescription'), 'Events Section Subtitle'),
              labeled(text('galleryTitle'), 'Gallery Section Heading'),
              labeled(textarea('galleryDescription'), 'Gallery Section Subtitle'),
              labeled(text('ctaTitle'), 'Support Call-to-Action Heading'),
              labeled(textarea('ctaDescription'), 'Support Call-to-Action Text'),
              labeled(text('ctaLabel'), 'Support Button Label'),
              labeled(text('ctaHref'), 'Support Button Link'),
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'footer',
    label: 'Footer Content',
    admin: { group: 'Administration' },
    access,
    fields: [
      labeled(textarea('description'), 'Footer Summary'),
      { ...links, label: 'Footer Quick Links' },
      labeled(text('copyright'), 'Copyright Notice'),
    ],
  },
  {
    slug: 'branding',
    label: 'Logo & Default SEO',
    admin: { group: 'Administration' },
    access,
    fields: [
      labeled(image('logo'), 'Organisation Logo'),
      labeled(image('defaultShareImage'), 'Default Social Share Image'),
      {
        type: 'collapsible',
        label: 'Default Search & SEO Settings',
        admin: { initCollapsed: true },
        fields: [
          labeled(text('seoTitle'), 'Default Site Title'),
          labeled(textarea('seoDescription', 320), 'Default Meta Description'),
        ],
      },
    ],
  },
]
