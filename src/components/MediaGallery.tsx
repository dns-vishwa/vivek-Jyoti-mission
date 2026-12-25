'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react'

type Photo = { src: string; full: string; alt: string; caption?: string | null; edition?: string | null; featured?: boolean | null }
type Video = { id: string; title: string }

export function ConclavePhotoCarousel({
  photos,
  editions,
}: {
  photos: Photo[]
  editions?: string[]
}) {
  const [activeEdition, setActiveEdition] = useState<string>('All')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const start = useRef(0)

  const filtered = activeEdition === 'All'
    ? photos
    : photos.filter(p => p.edition === activeEdition)

  const moveLightbox = useCallback(
    (step: number) => {
      setLightboxIndex(curr => (curr === null ? 0 : (curr + step + filtered.length) % filtered.length))
    },
    [filtered.length],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!dialog.current?.open) return
      if (e.key === 'ArrowLeft') moveLightbox(-1)
      if (e.key === 'ArrowRight') moveLightbox(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [moveLightbox])

  if (!photos.length) return null

  function scrollTrack(direction: -1 | 1) {
    const el = trackRef.current
    if (!el) return
    const step = Math.max(320, Math.round(el.clientWidth * 0.78))
    el.scrollBy({ left: direction * step, behavior: 'smooth' })
  }

  const currentPhoto = lightboxIndex !== null ? filtered[lightboxIndex] : null

  return (
    <div className="photo-carousel-block">
      <div className="photo-carousel-toolbar">
        {editions && editions.length > 1 ? (
          <div className="photo-carousel-tabs" role="tablist" aria-label="Filter conclave photographs">
            {['All', ...editions].map(label => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={activeEdition === label}
                className={'carousel-tab' + (activeEdition === label ? ' is-active' : '')}
                onClick={() => {
                  setActiveEdition(label)
                  trackRef.current?.scrollTo({ left: 0, behavior: 'smooth' })
                }}
              >
                {label === 'All' ? `All Highlights (${photos.length})` : label}
              </button>
            ))}
          </div>
        ) : (
          <span className="card-kicker">{filtered.length} Event Photographs</span>
        )}
        <div className="photo-carousel-arrows">
          <button type="button" aria-label="Scroll photographs left" onClick={() => scrollTrack(-1)}>
            <ChevronLeft size={18} />
          </button>
          <button type="button" aria-label="Scroll photographs right" onClick={() => scrollTrack(1)}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div ref={trackRef} className="photo-carousel-track" aria-label="Conclave photo scroller">
        {filtered.map((item, i) => (
          <figure key={item.src + '-' + i} className="photo-carousel-slide">
            <button
              type="button"
              aria-label={'Enlarge photo: ' + (item.caption || item.alt)}
              onClick={() => {
                setLightboxIndex(i)
                dialog.current?.showModal()
              }}
            >
              <img src={item.src} alt={item.alt} loading="lazy" width={720} height={450} />
              {item.edition && <span className="slide-edition-pill">{item.edition}</span>}
            </button>
            {item.caption && <figcaption>{item.caption}</figcaption>}
          </figure>
        ))}
      </div>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Full-screen photo viewer"
        onClose={() => setLightboxIndex(null)}
        onClick={event => {
          if (event.target === dialog.current) dialog.current?.close()
        }}
      >
        <div className="lightbox-controls">
          <span aria-live="polite">
            {lightboxIndex !== null ? lightboxIndex + 1 : 1} / {filtered.length}
          </span>
          <button type="button" aria-label="Close photo viewer" onClick={() => dialog.current?.close()}>
            <X size={21} />
          </button>
        </div>
        {currentPhoto && (
          <div
            onTouchStart={event => {
              start.current = event.changedTouches[0].clientX
            }}
            onTouchEnd={event => {
              const delta = start.current - event.changedTouches[0].clientX
              if (Math.abs(delta) > 45) moveLightbox(delta > 0 ? 1 : -1)
            }}
          >
            <img src={currentPhoto.full} alt={currentPhoto.alt} width={1200} height={750} />
          </div>
        )}
        <div className="lightbox-controls">
          <button type="button" aria-label="Previous photo" disabled={filtered.length < 2} onClick={() => moveLightbox(-1)}>
            <ChevronLeft size={20} />
          </button>
          <span>{currentPhoto?.caption}</span>
          <button type="button" aria-label="Next photo" disabled={filtered.length < 2} onClick={() => moveLightbox(1)}>
            <ChevronRight size={20} />
          </button>
        </div>
      </dialog>
    </div>
  )
}

export function MediaGallery({ photos }: { photos: Photo[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const start = useRef(0)
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(false)
  const move = useCallback((step: number) => setIndex(value => (value + step + photos.length) % photos.length), [photos.length])
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (!dialog.current?.open) return
      if (event.key === 'ArrowLeft') move(-1)
      if (event.key === 'ArrowRight') move(1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [move])
  if (!photos.length) return null
  const photo = photos[index]
  return <>
    <div className="photo-grid">{photos.map((item, i) => <figure key={i} className={item.featured ? 'photo-featured' : undefined}>
      <button type="button" aria-label={'Enlarge photo ' + (i + 1) + (item.alt ? ' · ' + item.alt : '')} onClick={event => {
        trigger.current = event.currentTarget
        setIndex(i)
        setShown(true)
        dialog.current?.showModal()
        close.current?.focus()
      }}><img src={item.src} alt={item.alt} loading="lazy" width={640} height={420} /></button>
      {item.caption && <figcaption>{item.caption}</figcaption>}
    </figure>)}</div>
    <dialog ref={dialog} className="lightbox" aria-label="Full-screen photo viewer" onClose={() => { setShown(false); trigger.current?.focus() }} onClick={event => {
      if (event.target === dialog.current) dialog.current?.close()
    }}>
      <div className="lightbox-controls">
        <span aria-live="polite">{index + 1} / {photos.length}</span>
        <button type="button" aria-label="Close photo viewer" ref={close} onClick={() => dialog.current?.close()}><X size={21} /></button>
      </div>
      {photo && shown && <div onTouchStart={event => { start.current = event.changedTouches[0].clientX }} onTouchEnd={event => {
        const delta = start.current - event.changedTouches[0].clientX
        if (Math.abs(delta) > 45) move(delta > 0 ? 1 : -1)
      }}>
        <img src={photo.full} alt={photo.alt} width={1200} height={750} />
      </div>}
      <div className="lightbox-controls">
        <button type="button" aria-label="Previous photo" disabled={photos.length < 2} onClick={() => move(-1)}><ChevronLeft size={20} /></button>
        <span>{photo?.caption}</span>
        <button type="button" aria-label="Next photo" disabled={photos.length < 2} onClick={() => move(1)}><ChevronRight size={20} /></button>
      </div>
    </dialog>
  </>
}

export function VideoCarousel({ videos }: { videos: Video[] }) {
  const [playing, setPlaying] = useState<number | null>(null)
  const [index, setIndex] = useState(0)
  const deck = useRef<HTMLDivElement>(null)
  if (!videos.length) return null
  const carousel = videos.length > 2
  function move(step: number) {
    const target = (index + step + videos.length) % videos.length
    const card = deck.current?.children[target] as HTMLElement | undefined
    if (!card) return
    setPlaying(null)
    setIndex(target)
    deck.current?.scrollTo({ left: card.offsetLeft })
  }
  return <div aria-label={carousel ? 'Video carousel' : 'Videos'}>
    <div ref={deck} className={'video-deck' + (carousel ? ' video-deck-carousel' : videos.length === 2 ? ' video-deck-pair' : '')}
      onScroll={event => {
        if (!carousel) return
        const container = event.currentTarget
        const first = container.firstElementChild as HTMLElement | null
        const second = container.children[1] as HTMLElement | undefined
        if (first && second) setIndex(Math.min(videos.length - 1, Math.round(container.scrollLeft / (second.offsetLeft - first.offsetLeft))))
      }}>
      {videos.map((video, position) => <article key={video.id + '-' + position} className="video-card">
        {playing === position ? <iframe className="video-frame" src={'https://www.youtube-nocookie.com/embed/' + video.id + '?autoplay=1'}
          title={video.title} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /> :
          <button type="button" className="video-poster" onClick={() => setPlaying(position)} aria-label={'Play ' + video.title}>
            <img src={'https://i.ytimg.com/vi/' + video.id + '/hqdefault.jpg'} alt="" width={480} height={360} loading="lazy" /><span><Play fill="currentColor" size={20} /></span>
          </button>}
        <p className="video-caption">{video.title}</p>
      </article>)}
    </div>
    {carousel && <div className="carousel-controls">
      <button type="button" aria-label="Previous video" onClick={() => move(-1)}><ChevronLeft size={20} /></button>
      <span aria-live="polite">{index + 1} / {videos.length}</span>
      <button type="button" aria-label="Next video" onClick={() => move(1)}><ChevronRight size={20} /></button>
    </div>}
  </div>
}
