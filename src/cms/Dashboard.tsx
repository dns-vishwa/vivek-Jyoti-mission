import type { CSSProperties } from 'react'
import type { ServerProps } from 'payload'
import { db } from '@/lib/db'
import { money } from '@/lib/domain'
import { staff } from './access'

const palette = {
  maroon: '#4E1D18',
  maroonDeep: '#3A1410',
  ivory: '#FCF8F0',
  ivoryCard: '#FFFDF8',
  border: '#E5D9C5',
  saffron: '#D97A2B',
  gold: '#C38844',
  ink: '#2C1810',
  muted: '#6E5649',
}

const headerBanner: CSSProperties = {
  background: `linear-gradient(135deg, ${palette.maroon} 0%, ${palette.maroonDeep} 100%)`,
  color: palette.ivory,
  padding: '20px 24px',
  borderRadius: 6,
  borderBottom: `3px solid ${palette.saffron}`,
  marginBottom: 18,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 12,
}

const cardStyle: CSSProperties = {
  padding: '16px 18px',
  border: `1px solid ${palette.border}`,
  borderTop: `3px solid ${palette.maroon}`,
  background: palette.ivoryCard,
  color: palette.ink,
  borderRadius: 5,
}

const primaryShortcut: CSSProperties = {
  display: 'inline-block',
  padding: '9px 15px',
  background: palette.maroon,
  color: palette.ivory,
  border: `1px solid ${palette.maroon}`,
  borderRadius: 4,
  fontWeight: 600,
  fontSize: 13,
  textDecoration: 'none',
}

const pillAction: CSSProperties = {
  display: 'inline-block',
  padding: '8px 14px',
  border: `1px solid ${palette.gold}`,
  background: palette.ivory,
  color: palette.maroon,
  borderRadius: 4,
  fontWeight: 600,
  fontSize: 13,
  textDecoration: 'none',
}

export async function Dashboard({ user }: ServerProps) {
  if (user?.role === 'content-editor') {
    return (
      <section style={{ marginBottom: 28 }}>
        <div style={headerBanner}>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, color: palette.ivory }}>Vivek Jyoti Mission · Editorial Desk</h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#F2E5D5' }}>Education • Empowerment • Service</p>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <a style={primaryShortcut} href="/admin/globals/home">Edit Homepage</a>
          <a style={pillAction} href="/admin/collections/articles/create">Publish News</a>
          <a style={pillAction} href="/admin/collections/media/create">Upload Photographs</a>
          <a style={pillAction} href="/admin/collections/activities">Manage Activities</a>
          <a style={pillAction} href="/admin/collections/pages">Edit Pages</a>
        </div>
      </section>
    )
  }

  if (!staff(user?.role)) return null

  if (user?.role === 'check-in') {
    return (
      <section style={{ marginBottom: 24, ...cardStyle }}>
        <h2 style={{ marginTop: 0, color: palette.maroon }}>Attendee Admission</h2>
        <p style={{ color: palette.muted }}>Use the scanner below to verify attendee QR tickets at the venue.</p>
        <p style={{ marginBottom: 0 }}>
          <a style={primaryShortcut} href="/check-in">Open QR Ticket Check-In Scanner →</a>
        </p>
      </section>
    )
  }

  const [{ rows }, summary, operations, finance] = await Promise.all([
    db.query<{
      id: number
      title: string
      start_at: Date
      capacity: string
      bookings: string
      tickets: string
      held: string
      revenue: string
      pending: string
      refunds: string
      checked: string
    }>(`
      select e.id,e.title,e.start_at,e.capacity, coalesce(b.bookings,0) bookings,coalesce(b.tickets,0) tickets,coalesce(b.held,0) held,
        coalesce(p.revenue,0) revenue,coalesce(b.pending,0) pending,coalesce(p.refunds,0) refunds,coalesce(t.checked,0) checked
      from events e
      left join (select event_id,count(*) filter(where status='confirmed') bookings,
         sum(quantity) filter(where status='confirmed') tickets,sum(quantity) filter(where status='pending' and expires_at>now()) held,
         count(*) filter(where status='pending' and expires_at>now()) pending from bookings group by event_id) b on b.event_id=e.id
      left join (select b.event_id,sum(p.amount_paise) filter(where p.status='captured') revenue,
         count(*) filter(where p.status='needs-refund') refunds from payments p join bookings b on b.id=p.booking_id group by b.event_id) p on p.event_id=e.id
      left join (select event_id,count(*) filter(where checked_in_at is not null) checked from tickets group by event_id) t on t.event_id=e.id
      where e._status='published' or b.event_id is not null order by (e.start_at>=now()) desc,
         case when e.start_at>=now() then e.start_at end asc, e.start_at desc limit 50`),
    db.query<{ bookings: string; tickets: string; upcoming: string; completed: string; checked: string }>(`
      select (select count(*) from bookings where status='confirmed') bookings,
      (select count(*) from tickets) tickets,
      (select count(*) from tickets where checked_in_at is not null) checked,
      (select count(*) from events where _status='published' and not archived and not coalesce(demonstration, false) and
        (lifecycle='upcoming' or (lifecycle='auto' and start_at>now()))) upcoming,
      (select count(*) from events where _status='published' and not archived and not coalesce(demonstration, false) and
        (lifecycle='completed' or (lifecycle='auto' and end_at<now()))) completed`),
    db.query<{ drafts: string; published: string; partnerships: string; volunteers: string; contacts: string }>(`
      select (select count(*) from events where _status='draft') drafts,
        (select count(*) from events where _status='published') published,
        (select count(*) from partnership_enquiries where status='new') partnerships,
        (select count(*) from volunteer_applications where status='new') volunteers,
        (select count(*) from contact_enquiries where coalesce(resolved, false)=false) contacts`),
    user?.role === 'super-admin'
      ? db.query<{ total: string; pending: string; review: string }>(`
        select coalesce(sum(amount_paise) filter(where status='confirmed'),0) total,
          count(*) filter(where status='pending') pending,
          count(*) filter(where status='needs-review') review from donations`)
      : Promise.resolve(null),
  ])

  const stats = summary.rows[0]
  const work = operations.rows[0]
  const openEnquiries = Number(work.partnerships) + Number(work.volunteers) + Number(work.contacts)

  return (
    <section style={{ marginBottom: 32 }}>
      <div style={headerBanner}>
        <div>
          <h2 style={{ margin: 0, fontSize: 21, color: palette.ivory }}>Vivek Jyoti Mission · Trust Administration</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#F2E5D5' }}>Education • Empowerment • Service</p>
        </div>
        <a style={{ ...pillAction, background: palette.saffron, color: '#FFFFFF', borderColor: palette.saffron }} href="/check-in">
          QR Check-In Scanner →
        </a>
      </div>

      {/* Prominent Shortcuts */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9, marginBottom: 20 }}>
        <a style={primaryShortcut} href="/admin/collections/events/create">Create New Event</a>
        <a style={pillAction} href="/admin/collections/media/create">Upload Photographs</a>
        <a style={pillAction} href="/admin/collections/articles/create">Publish News</a>
        <a style={pillAction} href="/admin/collections/bookings">Manage Bookings</a>
        <a style={pillAction} href="/admin/globals/home">Edit Homepage</a>
        {user?.role === 'super-admin' && <a style={pillAction} href="/admin/collections/donations">Donations</a>}
      </div>

      {/* Core Operational Metrics (Live DB Counts) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 12, marginBottom: 22 }}>
        <div style={cardStyle}>
          <div style={{ fontSize: 12, color: palette.muted, fontWeight: 600 }}>Upcoming Events</div>
          <strong style={{ fontSize: 26, color: palette.maroon }}>{stats.upcoming}</strong>
          <div style={{ fontSize: 12, color: palette.muted }}>Active public schedule</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: 12, color: palette.muted, fontWeight: 600 }}>Total Published Events</div>
          <strong style={{ fontSize: 26, color: palette.maroon }}>{work.published}</strong>
          <div style={{ fontSize: 12, color: palette.muted }}>{work.drafts} unpublished drafts</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: 12, color: palette.muted, fontWeight: 600 }}>Completed Conclaves</div>
          <strong style={{ fontSize: 26, color: palette.maroon }}>{stats.completed}</strong>
          <div style={{ fontSize: 12, color: palette.muted }}>Verified archive records</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: 12, color: palette.muted, fontWeight: 600 }}>Ticket Bookings</div>
          <strong style={{ fontSize: 26, color: palette.maroon }}>{stats.bookings}</strong>
          <div style={{ fontSize: 12, color: palette.muted }}>{stats.tickets} issued · {stats.checked} checked in</div>
        </div>
        {finance && (
          <div style={cardStyle}>
            <div style={{ fontSize: 12, color: palette.muted, fontWeight: 600 }}>Donations Received</div>
            <strong style={{ fontSize: 26, color: palette.maroon }}>{money(Number(finance.rows[0].total))}</strong>
            <div style={{ fontSize: 12, color: palette.muted }}>
              {finance.rows[0].pending} pending · {finance.rows[0].review} review
            </div>
          </div>
        )}
        <div style={cardStyle}>
          <div style={{ fontSize: 12, color: palette.muted, fontWeight: 600 }}>Recent Enquiries</div>
          <strong style={{ fontSize: 26, color: palette.maroon }}>{openEnquiries}</strong>
          <div style={{ fontSize: 12, color: palette.muted }}>
            <a href="/admin/collections/contact-enquiries" style={{ color: palette.maroon }}>Contact ({work.contacts})</a>{' · '}
            <a href="/admin/collections/partnership-enquiries" style={{ color: palette.maroon }}>Partners ({work.partnerships})</a>{' · '}
            <a href="/admin/collections/volunteer-applications" style={{ color: palette.maroon }}>Volunteers ({work.volunteers})</a>
          </div>
        </div>
      </div>

      {/* Event Registration & Capacity Table */}
      <div style={{ overflowX: 'auto', border: `1px solid ${palette.border}`, borderRadius: 5, background: palette.ivoryCard }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, color: palette.ink, background: palette.ivoryCard }}>
          <thead>
            <tr style={{ background: palette.maroon, color: palette.ivory }}>
              {['Event', 'Bookings', 'Issued', 'Remaining', 'Pending', 'Refund Review', 'Revenue', 'Checked In', 'Attendees'].map(label => (
                <th scope="col" key={label} style={{ textAlign: 'left', padding: '11px 14px', fontWeight: 600, color: palette.ivory, borderBottom: `2px solid ${palette.saffron}` }}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={row.id} style={{ background: idx % 2 === 0 ? palette.ivoryCard : palette.ivory, borderBottom: `1px solid ${palette.border}` }}>
                <th scope="row" style={{ textAlign: 'left', padding: '11px 14px', fontWeight: 600 }}>
                  <a href={'/admin/collections/events/' + row.id} style={{ color: palette.maroon, fontWeight: 600, textDecoration: 'none' }}>{row.title}</a>
                </th>
                <td style={{ padding: '11px 14px', color: palette.ink }}>{row.bookings}</td>
                <td style={{ padding: '11px 14px', color: palette.ink }}>{row.tickets}</td>
                <td style={{ padding: '11px 14px', color: palette.ink }}>{Math.max(0, Number(row.capacity) - Number(row.tickets) - Number(row.held))}</td>
                <td style={{ padding: '11px 14px', color: palette.ink }}>{row.pending}</td>
                <td style={{ padding: '11px 14px', color: palette.ink }}>{row.refunds}</td>
                <td style={{ padding: '11px 14px', color: palette.ink }}>{money(Number(row.revenue))}</td>
                <td style={{ padding: '11px 14px', color: palette.ink }}>{row.checked}</td>
                <td style={{ padding: '11px 14px' }}>
                  <a href={'/api/platform/attendee-export?event=' + row.id} style={{ color: palette.maroon, fontWeight: 600 }}>
                    CSV<span className="sr-only"> for {row.title}</span>
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
