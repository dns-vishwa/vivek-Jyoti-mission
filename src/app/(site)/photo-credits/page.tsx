import { PageBanner } from '@/components/PublicSections'

export const metadata = { title: 'Photo credits', alternates: { canonical: '/photo-credits' } }

const photos = [
  { name: 'Varanasi, India', author: 'Ninara', file: 'Varanasi,_India_(46616957204).jpg', license: 'CC BY 2.0', path: 'by/2.0' },
  { name: 'Ganga Aarti at Ghat, Varanasi', author: 'Utkarsh2111', file: 'Ganga_Aarti_at_Ghat,_Varanasi.jpg', license: 'CC BY-SA 4.0', path: 'by-sa/4.0' },
  { name: 'Belur Math during Durga Puja', author: 'Arne Hückelheim', file: 'BelurMath.JPG', license: 'CC BY-SA 3.0', path: 'by-sa/3.0' },
]

export default function Credits() {
  return <><PageBanner title="Photo credits" /><div className="wrap section"><div className="prose-content">
    <p>These cultural photographs are from Wikimedia Commons. Images were resized, converted to WebP, and may be cropped by the page layout. The homepage portrait is displayed with a slight sepia tint. They illustrate Indian heritage and the demonstration listings.</p>
    <ul><li><a href="https://commons.wikimedia.org/wiki/File:Swami_Vivekananda-1893-09-signed.jpg">Swami Vivekananda in Chicago, September 1893</a> · <a href="https://creativecommons.org/publicdomain/mark/1.0/">Public Domain Mark 1.0</a></li>{photos.map(photo => <li key={photo.file}><a href={'https://commons.wikimedia.org/wiki/File:' + photo.file}>{photo.name}</a> by {photo.author} · <a href={'https://creativecommons.org/licenses/' + photo.path + '/'}>{photo.license}</a></li>)}</ul>
  </div></div></>
}
