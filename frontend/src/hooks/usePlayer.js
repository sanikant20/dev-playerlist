import { useCallback, useEffect, useRef, useState } from 'react';

const PREFS_KEY = 'nepali-dev-player-prefs-v1';
const MAX_RETRIES = 2;

export function trackKey(track) {
  if (!track) return null;
  return `${track.source === 'local' ? 'local' : 'youtube'}:${track.id}`;
}

function shuffled(keys) {
  const arr = [...keys];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function readPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

function lowerYouTubeBandwidth(player) {
  try {
    player?.setPlaybackQualityRange?.('tiny', 'small');
    player?.setPlaybackQuality?.('small');
  } catch {
    // ignore if unsupported by iframe instance
  }
}

export function usePlayer(tracks) {
  const initialPrefs = useRef(readPrefs());
  const playerRef = useRef(null);
  const audioRef = useRef(null);
  const prefetchRef = useRef(null);
  const pollRef = useRef(null);
  const retryTimerRef = useRef(null);
  const retryCountRef = useRef(0);
  const wasPlayingRef = useRef(false);
  const bagRef = useRef([]);
  const historyRef = useRef([]);
  const mixRef = useRef(false);
  const currentKeyRef = useRef(null);
  const handleEndRef = useRef(null);
  const handleErrorRef = useRef(null);

  const [queue, setQueue] = useState([]);
  const [currentKey, setCurrentKey] = useState(null);
  const [shuffle, setShuffle] = useState(
    typeof initialPrefs.current.shuffle === 'boolean' ? initialPrefs.current.shuffle : true
  );
  const [repeat, setRepeat] = useState(
    ['off', 'all', 'one'].includes(initialPrefs.current.repeat) ? initialPrefs.current.repeat : 'all'
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(
    typeof initialPrefs.current.volume === 'number' ? Math.max(0, Math.min(1, initialPrefs.current.volume)) : 0.7
  );
  const [muted, setMuted] = useState(false);

  currentKeyRef.current = currentKey;
  const currentTrack = queue.find((t) => trackKey(t) === currentKey) || null;

  // Persist user playback preferences
  useEffect(() => {
    writePrefs({ shuffle, repeat, volume });
  }, [shuffle, repeat, volume]);

  // Reset retry counter whenever the active track changes
  useEffect(() => {
    retryCountRef.current = 0;
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, [currentKey]);

  useEffect(() => {
    if (mixRef.current) return;
    setQueue((prev) => {
      const pinned = prev.filter((t) => t.pinned);
      const seen = new Set(tracks.map(trackKey));
      return [...tracks, ...pinned.filter((t) => !seen.has(trackKey(t)))];
    });
  }, [tracks]);

  useEffect(() => {
    if (!queue.length) {
      setCurrentKey(null);
      bagRef.current = [];
      return;
    }
    let resolvedKey = currentKeyRef.current;
    if (!resolvedKey || !queue.some((t) => trackKey(t) === resolvedKey)) {
      const featured = queue.find((t) => t.featured);
      const pick = featured || queue[Math.floor(Math.random() * queue.length)];
      resolvedKey = trackKey(pick);
      setCurrentKey(resolvedKey);
    }
    bagRef.current = shuffled(queue.map(trackKey).filter((k) => k !== resolvedKey));
  }, [queue]);

  // Prefetch next local/offline track so track changes stay gapless even on weak networks
  useEffect(() => {
    if (!queue.length || !currentKey) return;
    const idx = queue.findIndex((t) => trackKey(t) === currentKey);
    const nextTrack = queue[(idx + 1) % queue.length];
    if (nextTrack?.source === 'local' && nextTrack.url) {
      const pre = prefetchRef.current || new Audio();
      prefetchRef.current = pre;
      pre.preload = 'auto';
      pre.src = nextTrack.url;
    }
  }, [queue, currentKey]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startPolling = useCallback(() => {
    stopPolling();
    pollRef.current = setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      const t = player.getCurrentTime?.() || 0;
      const d = player.getDuration?.() || 0;
      setCurrentTime(t);
      if (d) setDuration(d);
    }, 500);
  }, [stopPolling]);

  // Setup HTML5 Audio engine (for offline/local audio) with buffering + retry listeners
  useEffect(() => {
    const audio = audioRef.current || new Audio();
    audioRef.current = audio;
    audio.preload = 'auto';
    audio.volume = volume;

    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onMeta = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onPlay = () => {
      setIsPlaying(true);
      wasPlayingRef.current = true;
    };
    const onPlaying = () => {
      setIsBuffering(false);
      retryCountRef.current = 0;
    };
    const onPause = () => {
      setIsPlaying(false);
      setIsBuffering(false);
    };
    const onWaiting = () => setIsBuffering(true);
    const onCanPlay = () => setIsBuffering(false);
    const onEnded = () => handleEndRef.current?.();
    const onError = () => handleErrorRef.current?.();

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('durationchange', onMeta);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('stalled', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('durationchange', onMeta);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('stalled', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, []);

  // Auto-resume playback when the network reconnects after a drop
  useEffect(() => {
    const onOnline = () => {
      if (wasPlayingRef.current && currentTrack?.source === 'youtube') {
        lowerYouTubeBandwidth(playerRef.current);
        playerRef.current?.playVideo?.();
      }
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [currentTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volume;
    playerRef.current?.setVolume?.(muted ? 0 : Math.round(volume * 100));
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setCurrentTime(0);
    setDuration(currentTrack?.duration || 0);
    setIsBuffering(Boolean(currentTrack));

    if (currentTrack?.source === 'local') {
      const target = new URL(currentTrack.url, window.location.href).href;
      if (audio.src !== target) {
        audio.src = currentTrack.url;
        audio.load();
      }
      audio.volume = muted ? 0 : volume;
      audio.play().catch(() => {
        setIsPlaying(false);
        setIsBuffering(false);
      });
    } else {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      setIsPlaying(false);
    }
  }, [currentKey]);

  useEffect(
    () => () => {
      stopPolling();
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    },
    [stopPolling]
  );

  const handleReady = useCallback(
    (event) => {
      playerRef.current = event.target;
      event.target.setVolume?.(muted ? 0 : Math.round(volume * 100));
      lowerYouTubeBandwidth(event.target);
      const d = event.target.getDuration?.() || 0;
      if (d) setDuration(d);
      startPolling();
      event.target.playVideo?.();
    },
    [startPolling, volume, muted]
  );

  const handleStateChange = useCallback((event) => {
    const YT = window.YT;
    const state = event.data;
    if (state === YT?.PlayerState?.BUFFERING) {
      setIsBuffering(true);
      lowerYouTubeBandwidth(event.target);
      return;
    }
    if (state === YT?.PlayerState?.PLAYING) {
      setIsPlaying(true);
      setIsBuffering(false);
      wasPlayingRef.current = true;
      retryCountRef.current = 0;
      lowerYouTubeBandwidth(event.target);
    } else if (state === YT?.PlayerState?.PAUSED) {
      setIsPlaying(false);
      setIsBuffering(false);
      wasPlayingRef.current = false;
    } else if (state === YT?.PlayerState?.UNSTARTED || state === YT?.PlayerState?.CUED) {
      setIsPlaying(false);
      setIsBuffering(false);
    }
    if (state === YT?.PlayerState?.PLAYING || state === YT?.PlayerState?.PAUSED) {
      setCurrentTime(playerRef.current?.getCurrentTime?.() || 0);
      const d = playerRef.current?.getDuration?.() || 0;
      if (d) setDuration(d);
    }
  }, []);

  const play = useCallback(() => {
    if (!currentTrack) return;
    wasPlayingRef.current = true;
    if (currentTrack.source === 'local') {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      lowerYouTubeBandwidth(playerRef.current);
      playerRef.current?.playVideo?.();
      setIsPlaying(true);
    }
  }, [currentTrack]);

  const pause = useCallback(() => {
    wasPlayingRef.current = false;
    setIsBuffering(false);
    audioRef.current?.pause();
    playerRef.current?.pauseVideo?.();
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => (isPlaying ? pause() : play()), [isPlaying, pause, play]);

  const seekTo = useCallback(
    (value) => {
      if (currentTrack?.source === 'local') {
        if (audioRef.current) audioRef.current.currentTime = Math.max(0, value);
      } else {
        playerRef.current?.seekTo?.(value, true);
      }
      setCurrentTime(value);
    },
    [currentTrack]
  );

  const seekBy = useCallback(
    (secs) => {
      const t =
        currentTrack?.source === 'local'
          ? audioRef.current?.currentTime || 0
          : playerRef.current?.getCurrentTime?.() || 0;
      seekTo(Math.max(0, Math.min(t + secs, duration || t + secs)));
    },
    [currentTrack, duration, seekTo]
  );

  const pickNextKey = useCallback(
    (excludeKey) => {
      const keys = queue.map(trackKey);
      if (!keys.length) return null;
      const candidates = keys.filter((k) => k !== excludeKey);
      if (!candidates.length) return excludeKey;
      if (!shuffle) {
        const idx = keys.indexOf(excludeKey);
        return keys[(idx + 1) % keys.length];
      }
      if (!bagRef.current.length) bagRef.current = shuffled(keys);
      let next = bagRef.current.shift();
      if (!candidates.includes(next)) {
        next = bagRef.current.find((k) => candidates.includes(k));
        bagRef.current = bagRef.current.filter((k) => k !== next);
      }
      return next && candidates.includes(next)
        ? next
        : candidates[Math.floor(Math.random() * candidates.length)];
    },
    [queue, shuffle]
  );

  const playNext = useCallback(() => {
    if (!queue.length) return;
    if (repeat === 'one') {
      seekTo(0);
      play();
      return;
    }
    const keys = queue.map(trackKey);
    if (!shuffle && repeat === 'off' && currentKey === keys[keys.length - 1]) {
      pause();
      return;
    }
    const next = pickNextKey(currentKey);
    if (currentKey) historyRef.current.push(currentKey);
    setCurrentKey(next);
  }, [queue, repeat, shuffle, currentKey, pickNextKey, seekTo, play, pause]);

  const playPrev = useCallback(() => {
    if (!queue.length) return;
    const keys = queue.map(trackKey);
    const previous = historyRef.current.pop();
    if (previous && keys.includes(previous)) {
      setCurrentKey(previous);
      return;
    }
    setCurrentKey(keys[(keys.indexOf(currentKey) - 1 + keys.length) % keys.length]);
  }, [queue, currentKey]);

  const handleEnd = useCallback(() => playNext(), [playNext]);

  // Retry transient network failures with backoff before skipping
  const handleError = useCallback(() => {
    if (retryCountRef.current < MAX_RETRIES && typeof navigator !== 'undefined' && navigator.onLine) {
      retryCountRef.current += 1;
      setIsBuffering(true);
      const delay = retryCountRef.current * 1500;
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      retryTimerRef.current = setTimeout(() => {
        if (currentTrack?.source === 'local') {
          audioRef.current?.load();
          audioRef.current?.play().catch(() => setIsPlaying(false));
        } else {
          lowerYouTubeBandwidth(playerRef.current);
          playerRef.current?.playVideo?.();
        }
      }, delay);
      return;
    }
    setIsBuffering(false);
    if (queue.length > 1) playNext();
  }, [currentTrack, playNext, queue.length]);

  handleEndRef.current = handleEnd;
  handleErrorRef.current = handleError;

  // Media Session API for lock screen & hardware media keys
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !currentTrack) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title || 'Unknown title',
        artist: currentTrack.artist || 'SafarFM',
        album: currentTrack.playlistTitle || 'Hindi · Nepali · Bhojpuri',
        artwork: currentTrack.thumbnail
          ? [{ src: currentTrack.thumbnail, sizes: '320x180', type: 'image/jpeg' }]
          : [],
      });
      navigator.mediaSession.setActionHandler('play', play);
      navigator.mediaSession.setActionHandler('pause', pause);
      navigator.mediaSession.setActionHandler('previoustrack', playPrev);
      navigator.mediaSession.setActionHandler('nexttrack', playNext);
      navigator.mediaSession.setActionHandler('seekbackward', () => seekBy(-10));
      navigator.mediaSession.setActionHandler('seekforward', () => seekBy(10));
    } catch {
      // ignore unsupported handlers
    }
  }, [currentTrack, play, pause, playPrev, playNext, seekBy]);

  const playTrack = useCallback(
    (track) => {
      const key = trackKey(track);
      if (!key) return;
      setQueue((prev) => {
        if (prev.some((t) => trackKey(t) === key)) return prev;
        return [...prev, { ...track, pinned: true }];
      });
      if (currentKey && currentKey !== key) historyRef.current.push(currentKey);
      setCurrentKey(key);
    },
    [currentKey]
  );

  const addToQueue = useCallback(
    (track) => {
      const key = trackKey(track);
      if (!key) return false;
      let added = false;
      setQueue((prev) => {
        if (prev.some((t) => trackKey(t) === key)) return prev;
        added = true;
        return [...prev, { ...track, pinned: true }];
      });
      if (!currentKey) setCurrentKey(key);
      return added;
    },
    [currentKey]
  );

  const removeFromQueue = useCallback(
    (key) => {
      setQueue((prev) => {
        const next = prev.filter((t) => trackKey(t) !== key);
        if (key === currentKey) {
          setCurrentKey(next.length ? trackKey(next[0]) : null);
        }
        return next;
      });
      bagRef.current = bagRef.current.filter((k) => k !== key);
    },
    [currentKey]
  );

  const moveInQueue = useCallback((fromIndex, toIndex) => {
    setQueue((prev) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length ||
        fromIndex === toIndex
      ) {
        return prev;
      }
      const next = [...prev];
      const [item] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, item);
      return next;
    });
  }, []);

  const loadMix = useCallback((tracks, label = 'Mix') => {
    const items = (tracks || []).map((t) => ({ ...t, source: t.source || 'youtube', playlistTitle: label }));
    if (!items.length) return;
    const pick = items[Math.floor(Math.random() * items.length)];
    const keys = items.map(trackKey);
    mixRef.current = true;
    historyRef.current = [];
    bagRef.current = shuffled(keys.filter((k) => k !== trackKey(pick)));
    setQueue(items);
    setCurrentKey(trackKey(pick));
  }, []);

  const resetMix = useCallback(() => {
    mixRef.current = false;
  }, []);

  const clearAdded = useCallback(() => {
    mixRef.current = false;
    setQueue((prev) => {
      const next = prev.filter((t) => !t.pinned);
      if (currentKey && !next.some((t) => trackKey(t) === currentKey)) {
        setCurrentKey(next.length ? trackKey(next[0]) : null);
      }
      return next;
    });
  }, [currentKey]);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => {
      const next = !prev;
      if (next) bagRef.current = shuffled(queue.map(trackKey));
      return next;
    });
  }, [queue]);

  const cycleRepeat = useCallback(() => {
    setRepeat((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  const setVolume = useCallback((value) => {
    setVolumeState(Math.max(0, Math.min(1, value)));
    if (value > 0) setMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  return {
    queue,
    currentTrack,
    currentKey,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    shuffle,
    repeat,
    volume,
    muted,
    playerRef,
    handleReady,
    handleStateChange,
    handleEnd,
    handleError,
    play,
    pause,
    togglePlay,
    seekBy,
    seekTo,
    playTrack,
    addToQueue,
    loadMix,
    removeFromQueue,
    moveInQueue,
    clearAdded,
    resetMix,
    playNext,
    playPrev,
    toggleShuffle,
    cycleRepeat,
    setVolume,
    toggleMute,
  };
}
