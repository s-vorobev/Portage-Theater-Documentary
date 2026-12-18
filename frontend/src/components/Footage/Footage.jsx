import { useEffect, useRef, useState } from 'react'
import { useFetched } from '../../hooks/useFetched'
import { getMediaUrl } from '../../lib/api'
import RoundButton from '../RoundButton/RoundButton'
import './Footage.css'

const INTERACTION_EVENTS = ['click', 'keydown', 'touchstart', 'pointerdown']

// Fetches the video's signed URL once the page has finished loading, so the
// video never competes with the page's own assets.
async function loadVideoUrl(name, options) {
  if (document.readyState !== 'complete') {
    await new Promise((resolve) =>
      window.addEventListener('load', resolve, { once: true }),
    )
  }
  const { url } = await getMediaUrl(name, options)
  return url
}

// Starts playback. Muted autoplay is always allowed; with sound, browsers
// block it until the user interacts with the page, so it retries on the first
// interaction. Returns a cleanup function.
function startPlayback(video) {
  const play = () => video.play().catch(() => {})

  if (video.muted) {
    play()
    return () => {}
  }

  video.play().catch(() => {
    INTERACTION_EVENTS.forEach((event) =>
      window.addEventListener(event, play, { once: true, passive: true }),
    )
  })

  return () =>
    INTERACTION_EVENTS.forEach((event) =>
      window.removeEventListener(event, play),
    )
}

// The looping documentary footage with a mute toggle, filling its parent.
// `name` picks the video (see the backend's /media endpoint). It streams
// straight from the bucket.
function Footage({ name }) {
  const { data: videoUrl } = useFetched(loadVideoUrl, name)
  const videoRef = useRef(null)
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!videoUrl || !video) return

    video.muted = muted
    return startPlayback(video)
  }, [videoUrl, muted])

  // Stop playback and release the stream on unmount, so the video doesn't
  // keep playing (and downloading) after leaving the page.
  useEffect(() => {
    const video = videoRef.current
    return () => {
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [])

  return (
    <div className="footage">
      <video
        ref={videoRef}
        className="footage-video"
        src={videoUrl ?? undefined}
        preload="none"
        fetchPriority="low"
        loop
        playsInline
      />
      <RoundButton
        className="footage-mute"
        label={muted ? 'Unmute video' : 'Mute video'}
        aria-pressed={!muted}
        onClick={() => setMuted((isMuted) => !isMuted)}
      >
        <SpeakerIcon muted={muted} />
      </RoundButton>
    </div>
  )
}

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

export default Footage
