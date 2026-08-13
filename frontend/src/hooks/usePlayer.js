import { useCallback, useEffect, useRef, useState } from 'react';

export function usePlayer(tracks) {
  const playerRef = useRef(null);
  const pollRef = useRef(null);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const currentTrack = tracks[trackIndex] || null;

  useEffect(() => {
    if (!tracks.length) return;
    setTrackIndex((i) => (tracks[i] ? i : 0));
    setCurrentTime(0);
  }, [tracks]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startPolling = useCallback(() => {
    stopPolling();
    pollRef.current = setInterval(() => {
      if (!playerRef.current) return;
      const t = playerRef.current.getCurrentTime?.() || 0;
      const d = playerRef.current.getDuration?.() || 0;
      setCurrentTime(t);
      if (d) setDuration(d);
    }, 400);
  }, [stopPolling]);

  useEffect(() => stopPolling, [stopPolling]);

  const handleReady = useCallback(
    (event) => {
      playerRef.current = event.target;
      const d = event.target.getDuration?.() || 0;
      if (d) setDuration(d);
      startPolling();
      event.target.playVideo?.();
    },
    [startPolling]
  );

  const handleStateChange = useCallback((event) => {
    const YT = window.YT;
    const state = event.data;
    setIsPlaying(state === YT?.PlayerState?.PLAYING);
    if (state === YT?.PlayerState?.PLAYING || state === YT?.PlayerState?.PAUSED) {
      setCurrentTime(playerRef.current?.getCurrentTime?.() || 0);
      const d = playerRef.current?.getDuration?.() || 0;
      if (d) setDuration(d);
    }
  }, []);

  const playNext = useCallback(() => {
    setCurrentTime(0);
    setTrackIndex((i) => (tracks.length ? (i + 1) % tracks.length : 0));
  }, [tracks.length]);

  const playPrev = useCallback(() => {
    setCurrentTime(0);
    setTrackIndex((i) => (tracks.length ? (i - 1 + tracks.length) % tracks.length : 0));
  }, [tracks.length]);

  const handleEnd = useCallback(() => {
    playNext();
  }, [playNext]);

  const play = useCallback(() => {
    playerRef.current?.playVideo?.();
    setIsPlaying(true);
  }, []);

  const pause = useCallback(() => {
    playerRef.current?.pauseVideo?.();
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => (isPlaying ? pause() : play()), [isPlaying, play, pause]);

  const seekBy = useCallback(
    (secs) => {
      const t = playerRef.current?.getCurrentTime?.() || 0;
      playerRef.current?.seekTo?.(Math.max(0, Math.min(t + secs, duration || t)), true);
    },
    [duration]
  );

  const seekTo = useCallback((value) => {
    playerRef.current?.seekTo?.(value, true);
    setCurrentTime(value);
  }, []);

  const playAt = useCallback((index) => {
    setCurrentTime(0);
    setTrackIndex(index);
  }, []);

  return {
    playerRef,
    currentTrack,
    trackIndex,
    isPlaying,
    currentTime,
    duration,
    handleReady,
    handleStateChange,
    handleEnd,
    play,
    pause,
    togglePlay,
    seekBy,
    seekTo,
    playAt,
    playNext,
    playPrev,
  };
}
