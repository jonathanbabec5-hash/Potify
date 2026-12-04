import { useEffect, useRef } from 'react';
import { ui } from './runtime';

const movementCodes = new Set([
  'ArrowUp', 'KeyW', 'ArrowDown', 'KeyS', 'ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD', 'ShiftLeft', 'ShiftRight',
]);

export function useMovementKeys() {
  const pressed = useRef(new Set<string>());
  useEffect(() => {
    const keys = pressed.current;
    const clear = () => keys.clear();
    const down = (event: KeyboardEvent) => {
      const state = ui.get();
      if (!movementCodes.has(event.code) || !state.inGame || state.opening || state.modal || state.fading ||
          state.glLost || event.ctrlKey || event.metaKey || event.altKey ||
          (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]'))) return;
      if (event.code.startsWith('Arrow')) event.preventDefault();
      if (!event.repeat) keys.add(event.code);
    };
    const up = (event: KeyboardEvent) => { keys.delete(event.code); };
    const unsubscribe = ui.subscribe(() => {
      const state = ui.get();
      if (!state.inGame || state.opening || state.modal || state.fading || state.glLost) clear();
    });
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', clear);
    return () => {
      unsubscribe();
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', clear);
    };
  }, []);
  return pressed.current;
}
