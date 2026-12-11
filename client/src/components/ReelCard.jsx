// Exercise 1.1 + Sprint 2: 60fps reel with IntersectionObserver auto-play
// and the endorse button wired to PATCH /api/v2/reels/:id/endorse
import { memo, useEffect, useRef, useState } from 'react';
import { Heart, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useAppDispatch } from '../context/AppProvider';
import { api } from '../lib/api';
import { getIdToken } from '../lib/firebase';
import { RecoilTelemetryHud } from './RecoilTelemetryHud';

export const ReelCard = memo(function ReelCard({ reel }) {
  const dispatch = useAppDispatch();
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  // Viewport auto-play engine & observer lifecycle
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Trap the browser's autoplay block rejection
          videoRef.current?.play().catch(err => {
            console.debug('Autoplay blocked', err);
            setMuted(true);
          });
        } else {
          // Free the hardware decoder when out of the viewport
          videoRef.current?.pause();
        }
      },
      { threshold: 0.75 }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    // Explicit teardown prevents observer memory leaks
    return () => observer.disconnect();
  }, []);

  function togglePlayback() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }

  async function endorse() {
    setNotice('');
    const token = await getIdToken();
    if (!token) {
      setNotice('Sign in to endorse');
      return;
    }
    setBusy(true);
    try {
      const updated = await api.endorse(reel._id, token);
      dispatch({ type: 'UPDATE_REEL', payload: updated });
      setNotice('Thanks for endorsing');
    } catch (err) {
      setNotice(err.status === 409 ? 'You already endorsed this reel' : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="reel-card" ref={containerRef} aria-label={reel.title}>
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <RecoilTelemetryHud
        telemetry={{
          fps: reel.fps,
          verticalRecoilDeg: reel.verticalRecoilDeg,
          syncOffsetMs: reel.syncOffsetMs
        }}
        zone={reel.zone}
      />

      {/* Pure CSS marquee (replaces react-ticker) */}
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          <span>{reel.title} • {reel.player} • {reel.stage} • {reel.fps} fps • recoil {reel.verticalRecoilDeg}° •&nbsp;</span>
          <span>{reel.title} • {reel.player} • {reel.stage} • {reel.fps} fps • recoil {reel.verticalRecoilDeg}° •&nbsp;</span>
        </div>
      </div>

      <div className="reel-controls">
        <button
          type="button"
          className="icon-btn"
          aria-pressed={isPlaying}
          aria-label="Toggle reel playback"
          onClick={togglePlayback}
        >
          {isPlaying ? <Pause size={22} aria-hidden="true" /> : <Play size={22} aria-hidden="true" />}
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-pressed={!muted}
          aria-label="Toggle sound"
          onClick={() => setMuted(m => !m)}
        >
          {muted ? <VolumeX size={22} aria-hidden="true" /> : <Volume2 size={22} aria-hidden="true" />}
        </button>
        <button
          type="button"
          className="icon-btn endorse-btn"
          aria-label={`Endorse this reel. ${reel.endorsements} endorsements`}
          disabled={busy}
          onClick={endorse}
        >
          <Heart size={22} aria-hidden="true" />
          <span aria-hidden="true">{reel.endorsements}</span>
        </button>
      </div>

      <p className="reel-notice" role="status">{notice}</p>
    </article>
  );
});
