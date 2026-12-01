import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { ThemePalette } from '../data/themes';
import { InvitationData } from '../types/invitation';
import { extractYouTubeVideoId, sanitizeUrl } from '../utils/helpers';

export interface MusicControllerHandle {
  startFromUserGesture: () => void;
}

interface MusicPlayerProps {
  music: InvitationData['music'];
  isPlaying: boolean;
  onToggle: () => void;
  palette: ThemePalette;
  visible: boolean;
  controllerRef?: React.RefObject<MusicControllerHandle | null>;
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById: (videoId: string) => void;
  cueVideoById: (videoId: string) => void;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          height?: string | number;
          width?: string | number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayer }) => void;
            onStateChange?: (event: { data: number; target: YTPlayer }) => void;
            onError?: (event: { data: number }) => void;
          };
        }
      ) => YTPlayer;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

class AmbientWeddingSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noteTimer: number | null = null;
  private droneOscs: OscillatorNode[] = [];
  private running = false;

  start() {
    if (this.running) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.001, this.ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.14, this.ctx.currentTime + 1.8);
    master.connect(this.ctx.destination);
    this.masterGain = master;

    const droneFreqs = [146.83, 220.0, 293.66];
    this.droneOscs = droneFreqs.map((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const filter = this.ctx!.createBiquadFilter();
      osc.type = idx === 1 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      gain.gain.value = idx === 0 ? 0.24 : 0.12;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      osc.start();
      return osc;
    });

    const scaleNotes = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 440.0, 369.99];
    let step = 0;

    const pluck = () => {
      if (!this.running || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const freq = scaleNotes[step % scaleNotes.length];
      step += 1;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.6);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 2.7);
    };

    this.running = true;
    pluck();
    this.noteTimer = window.setInterval(pluck, 1900);
  }

  stop() {
    this.running = false;
    if (this.noteTimer !== null) {
      clearInterval(this.noteTimer);
      this.noteTimer = null;
    }
    this.droneOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore
      }
    });
    this.droneOscs = [];
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // ignore
      }
      this.masterGain = null;
    }
  }
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  music,
  isPlaying,
  onToggle,
  palette,
  visible,
  controllerRef,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<AmbientWeddingSynth | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);
  const ytReadyRef = useRef(false);
  const isPlayingRef = useRef(isPlaying);
  const [ytFailed, setYtFailed] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);

  isPlayingRef.current = isPlaying;

  const youtubeVideoId =
    music.mode === 'youtube' ? extractYouTubeVideoId(music.youtubeUrl) : null;

  const customAudioSource =
    music.mode === 'upload'
      ? sanitizeUrl(music.uploadedAudioDataUrl)
      : music.mode === 'url'
        ? sanitizeUrl(music.audioUrl)
        : '';

  useEffect(() => {
    setYtFailed(false);
    setAudioFailed(false);
  }, [music.mode, youtubeVideoId, customAudioSource]);

  // Initialize hidden YouTube IFrame API player immediately on app mount so it's ready on tap
  useEffect(() => {
    if (music.mode !== 'youtube' || !youtubeVideoId) {
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
        ytReadyRef.current = false;
      }
      return;
    }

    let cancelled = false;

    const createPlayer = () => {
      if (cancelled || !ytContainerRef.current || !window.YT?.Player) return;
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.cueVideoById(youtubeVideoId);
          if (isPlayingRef.current) {
            ytPlayerRef.current.unMute();
            ytPlayerRef.current.playVideo();
          }
        } catch {
          // ignore
        }
        return;
      }

      ytPlayerRef.current = new window.YT.Player(ytContainerRef.current, {
        height: '1',
        width: '1',
        videoId: youtubeVideoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            ytReadyRef.current = true;
            if (isPlayingRef.current) {
              try {
                event.target.unMute();
                event.target.playVideo();
              } catch {
                // ignore
              }
            }
          },
          onStateChange: (event) => {
            // Loop on ENDED (0)
            if (event.data === 0) {
              try {
                event.target.seekTo(0, true);
                event.target.playVideo();
              } catch {
                // ignore
              }
            }
          },
          onError: () => {
            // Silently fall back to ambient synth on embed restrictions (101/150) or network failure
            setYtFailed(true);
            if (isPlayingRef.current) {
              if (!synthRef.current) synthRef.current = new AmbientWeddingSynth();
              synthRef.current.start();
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      createPlayer();
    } else {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        createPlayer();
      };
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.head.appendChild(tag);
      }
    }

    return () => {
      cancelled = true;
    };
  }, [music.mode, youtubeVideoId]);

  useImperativeHandle(controllerRef, () => ({
    startFromUserGesture: () => {
      if (music.mode === 'youtube' && youtubeVideoId && !ytFailed) {
        if (ytPlayerRef.current && ytReadyRef.current) {
          try {
            ytPlayerRef.current.unMute();
            ytPlayerRef.current.playVideo();
            return;
          } catch {
            // fall through
          }
        }
      }
      if (customAudioSource && !audioFailed && audioRef.current) {
        audioRef.current.play().catch(() => {
          setAudioFailed(true);
          if (!synthRef.current) synthRef.current = new AmbientWeddingSynth();
          synthRef.current.start();
        });
      }
    },
  }));

  useEffect(() => {
    if (!synthRef.current) {
      synthRef.current = new AmbientWeddingSynth();
    }
    const synth = synthRef.current;
    const audioEl = audioRef.current;
    const ytPlayer = ytPlayerRef.current;

    if (!isPlaying) {
      synth.stop();
      if (audioEl) audioEl.pause();
      if (ytPlayer && ytReadyRef.current) {
        try {
          ytPlayer.pauseVideo();
        } catch {
          // ignore
        }
      }
      return;
    }

    if (music.mode === 'youtube' && youtubeVideoId && !ytFailed) {
      synth.stop();
      if (audioEl) audioEl.pause();
      if (ytPlayer && ytReadyRef.current) {
        try {
          ytPlayer.unMute();
          ytPlayer.playVideo();
        } catch {
          setYtFailed(true);
          synth.start();
        }
      }
    } else if (customAudioSource && !audioFailed && audioEl) {
      synth.stop();
      if (ytPlayer && ytReadyRef.current) {
        try {
          ytPlayer.pauseVideo();
        } catch {
          // ignore
        }
      }
      audioEl.play().catch(() => {
        setAudioFailed(true);
        synth.start();
      });
    } else {
      if (audioEl) audioEl.pause();
      if (ytPlayer && ytReadyRef.current) {
        try {
          ytPlayer.pauseVideo();
        } catch {
          // ignore
        }
      }
      synth.start();
    }

    return () => {
      synth.stop();
    };
  }, [isPlaying, music.mode, youtubeVideoId, ytFailed, customAudioSource, audioFailed]);

  return (
    <>
      {/* Hidden 1px off-screen YouTube IFrame container (never display:none so IFrame API works) */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-9999px',
          top: '-9999px',
          width: '1px',
          height: '1px',
          opacity: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        <div ref={ytContainerRef} />
      </div>

      {customAudioSource && (
        <audio
          ref={audioRef}
          src={customAudioSource}
          loop
          preload="auto"
          onError={() => setAudioFailed(true)}
        />
      )}

      {visible && (
        <button
          type="button"
          onClick={onToggle}
          aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
          title={isPlaying ? `Playing: ${music.trackTitle || 'Wedding Melody'}` : 'Play music'}
          className="fixed bottom-4 left-4 z-40 flex items-center justify-center w-12 h-12 rounded-full shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer"
          style={{
            backgroundColor: palette.surface,
            color: palette.primary,
            border: `1px solid ${palette.border}`,
          }}
        >
          {isPlaying ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 opacity-70" />}
        </button>
      )}
    </>
  );
};
