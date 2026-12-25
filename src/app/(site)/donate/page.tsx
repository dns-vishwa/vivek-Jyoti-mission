import Link from 'next/link'
import QRCode from 'qrcode'
import { ArrowRight, CheckCircle2, Landmark, QrCode, ShieldCheck } from 'lucide-react'
import { DonationForm } from '@/components/DonationForm'
import { BodyText, PageBanner } from '@/components/PublicSections'
import { getPage } from '@/lib/content'
import { donationOptions } from '@/lib/donations'
import { reasonsToStand } from '@/lib/mission-content'

export const metadata = { title: 'Support Our Mission · Donate', alternates: { canonical: '/donate' } }

export default async function DonatePage() {
  const [page, methods] = await Promise.all([getPage('support'), donationOptions()])
  const upiLink = methods.upi
    ? 'upi://pay?' + new URLSearchParams({ pa: methods.upi.id, pn: methods.upi.payee, cu: 'INR' })
    : ''

  return (
    <>
      <PageBanner
        variant="maroon"
        title="Support Our Mission"
        eyebrow="Donate Today · Education • Empowerment • Service"
        description={
          page?.summary ||
          'Your contribution helps promote literacy, holistic education, meaningful thought conclaves and sustainable rural upliftment.'
        }
        trail={[{ label: 'Support Us', href: '/support' }]}
      />

      <div className="wrap section content-grid">
        <div>
          <p className="eyebrow">
            <span />
            Charitable Appeal
          </p>
          <h2 style={{ marginBottom: 14 }}>Stand With Vivek Jyoti Mission</h2>
          {page?.body ? (
            <>
              <BodyText data={page.body} />
              <BodyText data={page.bengaliBody} bengali />
            </>
          ) : (
            <p className="prose-content">
              Your contribution can help us promote education, literacy, empowerment, meaningful dialogue and social
              transformation. Stand with Vivek Jyoti Mission Public Charitable Trust and become a part of our journey
              towards building an enlightened and compassionate society.
            </p>
          )}

          <div className="grid-2" style={{ marginTop: 26 }}>
            {reasonsToStand.map(reason => (
              <article className="partner-card" key={reason.title} style={{ padding: 20 }}>
                <CheckCircle2 size={19} color="var(--rust)" />
                <h3>{reason.title}</h3>
                <p className="card-summary">{reason.description}</p>
              </article>
            ))}
          </div>

          {methods.bank && (
            <section className="event-details side-panel" style={{ marginTop: 32 }}>
              <p className="eyebrow" style={{ marginBottom: 4 }}>
                <span />
                <Landmark size={14} /> Verified Bank Account
              </p>
              <h2>Direct Bank Transfer (NEFT / RTGS / IMPS)</h2>
              <dl className="agenda">
                {Object.entries({
                  'Account Name': methods.bank.name,
                  'Account Number': methods.bank.number,
                  'Account Type': methods.bank.type,
                  'IFSC Code': methods.bank.ifsc,
                  Branch: methods.bank.branch,
                  'Branch Address': methods.bank.address,
                }).map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                    <dt>
                      <strong>{label}</strong>
                    </dt>
                    <dd style={{ margin: 0, fontFamily: label === 'Account Number' || label === 'IFSC Code' ? 'monospace' : 'inherit' }}>
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {methods.upi && (
            <section className="event-details side-panel" style={{ marginTop: 24 }}>
              <p className="eyebrow" style={{ marginBottom: 4 }}>
                <span />
                <QrCode size={14} /> Verified Trust UPI
              </p>
              <h2>Donate via UPI</h2>
              <p>
                <strong>{methods.upi.payee}</strong> · <code>{methods.upi.id}</code>
              </p>
              <img
                src={await QRCode.toDataURL(upiLink, { width: 210 })}
                alt={'Scan to pay ' + methods.upi.payee + ' by UPI'}
                width={210}
                height={210}
                style={{ border: '1px solid var(--line-strong)', padding: 8, background: '#fff' }}
              />
            </section>
          )}

          {(methods.bank || methods.upi) && (
            <p className="notice" style={{ marginTop: 18 }}>
              After completing a direct bank or UPI transfer, please share your transaction reference via our{' '}
              <Link className="text-link" href="/contact?topic=donation">
                donation correspondence desk
              </Link>{' '}
              for administrative reconciliation.
            </p>
          )}
        </div>

        <div className="sticky">
          {methods.online ? (
            <DonationForm presets={methods.presets} />
          ) : (
            <aside className="side-panel">
              <p className="eyebrow" style={{ marginBottom: 6 }}>
                <span />
                <ShieldCheck size={14} /> Verification Safeguard
              </p>
              <h2>Official Contribution Desk</h2>
              <p>
                To protect supporters and ensure complete banking accuracy, public bank transfer details, UPI QR codes and
                online Razorpay contributions are activated directly from the Trust’s restricted administrative settings
                once verified against official bank documentation.
              </p>
              <div className="notice" style={{ marginBottom: 18, fontSize: 13.5 }}>
                <strong>Contribute Today:</strong> Request verified remittance instructions or pledge support for an
                educational, agricultural or conclave initiative directly through our Trust desk.
              </div>
              <div style={{ display: 'grid', gap: 10 }}>
                <Link className="button button-donate" href="/contact?topic=donation">
                  Request Verified Donation Details <ArrowRight size={16} />
                </Link>
                <Link className="button button-outline" href="/partnerships">
                  Corporate &amp; Conclave Sponsorship <ArrowRight size={16} />
                </Link>
                <Link className="button button-outline" href="/volunteer">
                  Volunteer Your Time <ArrowRight size={16} />
                </Link>
              </div>
            </aside>
          )}
        </div>
      </div>
    </>
  )
}
