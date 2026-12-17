import { useEffect, useState } from 'react'
import { useIsMobile } from '../hooks/useIsMobile'

const API_BASE = import.meta.env.VITE_API_URL

function afterPageLoad() {
  if (document.readyState === 'complete') return Promise.resolve()
  return new Promise((resolve) =>
    window.addEventListener('load', resolve, { once: true }),
  )
}

// Asks the backend for a presigned bucket URL, then lets the <video> element
// stream directly from the bucket (Range requests, seeking and caching are
// handled by the browser and the bucket, no proxy or redirect in between).
function Footage({ className, style }) {
  const isMobile = useIsMobile()
  const name = isMobile ? 'footage-mobile' : 'footage'
  const [src, setSrc] = useState(null)
  // Bumped when playback errors (e.g. the signed URL expired) to fetch a new one.
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    afterPageLoad()
      .then(() =>
        fetch(`${API_BASE}/api/media/${name}`, { signal: controller.signal }),
      )
      .then((res) => {
        if (!res.ok) throw new Error(`Media request failed: ${res.status}`)
        return res.json()
      })
      .then(({ url }) => setSrc(url))
      .catch((err) => {
        if (err.name !== 'AbortError') console.error(err)
      })

    return () => controller.abort()
  }, [name, attempt])

  return (
    <video
      className={className}
      style={style}
      src={src ?? undefined}
      preload="auto"
      autoPlay
      muted
      loop
      playsInline
      disablePictureInPicture
      onError={() => attempt < 3 && setAttempt((n) => n + 1)}
    />
  )
}

export default Footage
