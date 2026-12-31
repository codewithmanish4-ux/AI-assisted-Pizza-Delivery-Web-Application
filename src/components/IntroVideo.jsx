import { useCallback, useEffect, useRef, useState } from 'react'
import './IntroVideo.css'

const EXIT_DURATION_MS = 450
const PLAYBACK_FAILURE_DELAY_MS = 1800

function IntroVideo({ onComplete }) {
  const videoRef = useRef(null)
  const skipButtonRef = useRef(null)
  const exitTimerRef = useRef(null)
  const failureTimerRef = useRef(null)
  const isClosingRef = useRef(false)
  const hasPlaybackFailedRef = useRef(false)
  const [isClosing, setIsClosing] = useState(false)
  const [playbackFailed, setPlaybackFailed] = useState(false)

  const finishIntro = useCallback(() => {
    if (isClosingRef.current) {
      return
    }

    isClosingRef.current = true
    window.clearTimeout(failureTimerRef.current)
    videoRef.current?.pause()
    setIsClosing(true)

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const delay = prefersReducedMotion ? 0 : EXIT_DURATION_MS

    exitTimerRef.current = window.setTimeout(onComplete, delay)
  }, [onComplete])

  const handlePlaybackFailure = useCallback(
    (error) => {
      if (hasPlaybackFailedRef.current) {
        return
      }

      hasPlaybackFailedRef.current = true
      setPlaybackFailed(true)

      if (error && error.name !== 'NotAllowedError') {
        console.error('The CRUSTO intro video could not be played.', error)
      }

      failureTimerRef.current = window.setTimeout(
        finishIntro,
        PLAYBACK_FAILURE_DELAY_MS,
      )
    },
    [finishIntro],
  )

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    skipButtonRef.current?.focus()

    const video = videoRef.current
    const playResult = video?.play()

    if (playResult && typeof playResult.catch === 'function') {
      playResult.catch(handlePlaybackFailure)
    }

    return () => {
      document.body.style.overflow = previousOverflow
      video?.pause()
      window.clearTimeout(exitTimerRef.current)
      window.clearTimeout(failureTimerRef.current)
    }
  }, [handlePlaybackFailure])

  return (
    <section
      className={`intro-screen${isClosing ? ' intro-screen--closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="CRUSTO opening intro"
    >
      <video
        ref={videoRef}
        className="intro-screen__video"
        src="/assets/crusto-intro.mp4"
        autoPlay
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
        onEnded={finishIntro}
        onError={(event) => handlePlaybackFailure(event.currentTarget.error)}
      />

      <div className="intro-screen__shade" aria-hidden="true" />

      <div className="intro-screen__content">
        <div className="intro-screen__brand">
          <span className="intro-screen__logo">CRUSTO</span>
          <span className="intro-screen__tagline">GOOD PIZZA. GOOD MOOD.</span>
        </div>

        {playbackFailed && (
          <p className="intro-screen__status" role="status">
            The intro could not play. Opening the homepage shortly.
          </p>
        )}

        <button
          ref={skipButtonRef}
          className="intro-screen__skip"
          type="button"
          onClick={finishIntro}
        >
          Skip Intro <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  )
}

export default IntroVideo
