import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { AmbientEngine, MODE_LABELS, AMBIENT_MODES } from '../audio/ambientEngine';

export function useAmbientAudio() {
  const engineRef = useRef(null);
  const [mode, setMode] = useState('off');
  const [current, setCurrent] = useState('off');
  const [volume, setVolume] = useState(0.5);

  const getEngine = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = new AmbientEngine();
      engineRef.current.onChange = setCurrent;
    }
    engineRef.current.resume();
    return engineRef.current;
  }, []);

  const toggle = useCallback(
    (nextMode) => {
      const engine = getEngine();
      if (nextMode === 'off' || mode === nextMode) {
        engine.setMode('off');
        setMode('off');
        setCurrent('off');
        toast('Ambient off');
        return;
      }
      engine.setMode(nextMode);
      setMode(nextMode);
      toast(`Ambient: ${MODE_LABELS[nextMode] || nextMode}`);
    },
    [getEngine, mode]
  );

  const setVolumeLevel = useCallback((value) => {
    setVolume(value);
    engineRef.current?.setVolume(value);
  }, []);

  useEffect(() => {
    return () => engineRef.current?.dispose();
  }, []);

  return { mode, current, volume, toggle, setVolume: setVolumeLevel, modes: AMBIENT_MODES };
}
