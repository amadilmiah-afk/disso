import { useEffect, useState } from 'react'

export default function ImageGallery({ urls }) {
  const [openAt, setOpenAt] = useState(null)

  useEffect(() => {
    if (openAt === null) return
    function onKey(e) {
      if (e.key === 'Escape') setOpenAt(null)
      if (e.key === 'ArrowRight') setOpenAt((i) => Math.min((i ?? 0) + 1, urls.length - 1))
      if (e.key === 'ArrowLeft') setOpenAt((i) => Math.max((i ?? 0) - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openAt, urls.length])

  if (!urls || urls.length === 0) return <p className="muted">No evidence uploaded.</p>

  return (
    <>
      <ul className="gallery-grid">
        {urls.map((url, i) => (
          <li key={url}>
            <button type="button" className="gallery-thumb" onClick={() => setOpenAt(i)}>
              <img src={url} alt={`Evidence ${i + 1}`} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>

      {openAt !== null && (
        <div className="lightbox" onClick={() => setOpenAt(null)}>
          <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <img src={urls[openAt]} alt={`Evidence ${openAt + 1}`} />
            <button className="lightbox-close" onClick={() => setOpenAt(null)}>×</button>
            {openAt > 0 && (
              <button className="lightbox-nav prev" onClick={() => setOpenAt(openAt - 1)} aria-label="Previous">‹</button>
            )}
            {openAt < urls.length - 1 && (
              <button className="lightbox-nav next" onClick={() => setOpenAt(openAt + 1)} aria-label="Next">›</button>
            )}
            <p className="lightbox-caption">{openAt + 1} of {urls.length}</p>
          </div>
        </div>
      )}
    </>
  )
}
