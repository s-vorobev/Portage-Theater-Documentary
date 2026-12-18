import { useEffect, useRef, useState } from 'react'
import { useIsMobile } from '../hooks/useIsMobile'
import { apiUrl, endpoints } from '../lib/api'
import './Footage.css'

function SpeakerIcon({ muted }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      {muted ? (
        <>
          <line x1="22" x2="16" y1="9" y2="15" />
          <line x1="16" x2="22" y1="9" y2="15" />
        </>
      ) : (
        <>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </>
      )}
    </svg>
  )
}

// Resolves once the page has finished loading, so the video never competes
// with the page's own assets.
function afterPageLoad() {
  if (document.readyState === 'complete') return Promise.resolve()
  return new Promise((resolve) =>
    window.addEventListener('load', resolve, { once: true }),
  )
}

function Footage({ className, style }) {
  const isMobile = useIsMobile()
  const endpoint = isMobile ? endpoints.footageMobile : endpoints.footage

  const videoRef = useRef(null)
  // Presigned bucket URL. The browser streams the video straight from the
  // bucket (with Range requests for seeking) instead of through the API.
  const [videoSrc, setVideoSrc] = useState(null)
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    afterPageLoad()
      .then(() => fetch(apiUrl(endpoint), { signal: controller.signal }))
      .then((response) => {
        if (!response.ok)
          throw new Error(`Footage request failed: ${response.status}`)
        return response.json()
      })
      .then(({ url }) => setVideoSrc(url))
      .catch((err) => {
        if (err.name !== 'AbortError') console.error(err)
      })

    return () => controller.abort()
  }, [endpoint])

  useEffect(() => {
    const video = videoRef.current
    if (!videoSrc || !video) return

    video.muted = muted
    const start = () => video.play().catch(() => {})

    if (muted) {
      // Muted autoplay is always allowed.
      start()
      return
    }

    // Unmuted: browsers block autoplay-with-sound until the user has
    // interacted with the page, so fall back to the first interaction.
    const events = ['click', 'keydown', 'touchstart', 'pointerdown']
    const onInteract = () => start()

    video.play().catch(() => {
      events.forEach((event) =>
        window.addEventListener(event, onInteract, {
          once: true,
          passive: true,
        }),
      )
    })

    return () =>
      events.forEach((event) => window.removeEventListener(event, onInteract))
  }, [videoSrc, muted])

  // Stop playback and release the stream when the component unmounts, so the
  // video doesn't keep playing (and downloading) after leaving the page.
  useEffect(() => {
    const video = videoRef.current
    return () => {
      if (!video) return
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [])

  const toggleMute = () => setMuted((m) => !m)

  return (
    <div className={className} style={style}>
      <video
        ref={videoRef}
        className="footage-video"
        src={videoSrc ?? undefined}
        preload="none"
        fetchPriority="low"
        loop
        playsInline
        controls={false}
      />
      <button
        type="button"
        className="footage-mute"
        onClick={toggleMute}
        aria-label={muted ? 'Unmute video' : 'Mute video'}
        aria-pressed={!muted}
      >
        <SpeakerIcon muted={muted} />
      </button>
    </div>
  )
}

export default Footage
