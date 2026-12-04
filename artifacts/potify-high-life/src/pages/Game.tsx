import { DeskLease } from '@/ui/DeskLease';
import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { game } from '@/game/store';
import { closeModal, openModal, ui, useG, useUI } from '@/game/runtime';
import { configureAudio, unlockAudio } from '@/game/audio';
import { interact } from '@/game/interact';
import GameCanvas, { hasWebGL } from '@/scene/GameCanvas';
import { Title } from '@/ui/Title';
import { HUD, Toasts, Fade, setCamera } from '@/ui/HUD';
import { Opening } from '@/ui/Opening';
import { Modals } from '@/ui/Menus';

function useHotkeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      unlockAudio();
      const target = e.target instanceof Element ? e.target : null;
      const tag = target?.tagName;
      const u = ui.get();
      if (e.defaultPrevented || e.repeat || !u.inGame || u.opening || u.fading || u.glLost) return;
      if (e.code === 'Escape') {
        if (u.modal?.type === 'story-page' && u.modal.fromDesk) return;
        e.preventDefault();
        if (u.modal) closeModal(); else openModal({ type: 'pause' });
        return;
      }
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.closest('[contenteditable]')) return;
      if ((e.code === 'Enter' || e.code === 'Space') && target?.closest('button, a[href]')) return;
      if (e.code === 'KeyP') { if (u.modal) closeModal(); else openModal({ type: 'pause' }); return; }
      if (u.modal) {
        const map: Record<string, string> = { KeyI: 'inventory', KeyM: 'map', KeyL: 'calendar', KeyC: 'avatar' };
        if (map[e.code] && u.modal.type === map[e.code]) closeModal();
        return;
      }
      switch (e.code) {
        case 'KeyE': case 'Enter': case 'Space': e.preventDefault(); interact(u.prompt); break;
        case 'KeyI': openModal({ type: 'inventory' }); break;
        case 'KeyM': openModal({ type: 'map' }); break;
        case 'KeyL': case 'KeyJ': openModal({ type: 'calendar' }); break;
        case 'KeyC': openModal({ type: 'avatar' }); break;
        case 'KeyO': openModal({ type: 'settings' }); break;
        case 'KeyQ': setCamera(-1); break;
        case 'KeyR': setCamera(1); break;
        case 'KeyN': game.setSettings({ muted: !game.getState().settings.muted }); break;
      }
    };
    // Touch activation is granted at pointerup on Safari.
    const onPointer = (event: PointerEvent) => {
      if ((event.pointerType === 'mouse') === (event.type === 'pointerdown')) unlockAudio();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('pointerup', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('pointerup', onPointer);
    };
  }, []);
}

function Loader() {
  const ready = useUI(s => s.ready);
  const opening = useUI(s => s.opening);
  const [gone, setGone] = useState(false);
  useEffect(() => { if (ready) { const t = setTimeout(() => setGone(true), 700); return () => clearTimeout(t); } return undefined; }, [ready]);
  if (gone || opening) return null;
  return (
    <div className={`fixed inset-0 z-[60] bg-[#293b33] flex flex-col items-center justify-center transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`}>
      <p className="city-wordmark">POTIFY</p>
      <div className="flex gap-1.5 mt-8 h-8 items-end">
        {[0, 1, 2, 3, 4].map(i => <span key={i} className="w-3 h-full bg-jade border-2 border-ink rounded-md origin-bottom" style={{ animation: `bars ${0.7 + i * 0.1}s ease-in-out infinite` }} />)}
      </div>
      <p className="font-black text-cream mt-4 uppercase tracking-[0.25em] text-xs">Opening Roof 7B</p>
    </div>
  );
}

function Recovery({ title, body, onRetry }: { title: string; body: string; onRetry?: () => void }) {
  return (
    <div className="fixed inset-0 z-[70] bg-[#293b33] flex items-center justify-center p-5">
      <div className="panel p-6 max-w-md text-center pop">
        <p className="logo-type text-5xl">POTIFY</p>
        <h1 className="font-display text-2xl mt-4">{title}</h1>
        <p className="font-bold text-muted-foreground mt-2">{body}</p>
        <p className="text-xs font-bold text-muted-foreground mt-2">Your save is kept in this browser.</p>
        <div className="grid gap-2 mt-5">
          {onRetry && <button className="chunk bg-tangerine text-cream py-3 flex items-center justify-center gap-2" onClick={onRetry} data-testid="button-retry"><RefreshCw className="w-4 h-4" /> Try again</button>}
          <button className="chunk bg-cream py-3" onClick={() => { game.save(); window.location.reload(); }} data-testid="button-reload">Reload page</button>
        </div>
      </div>
    </div>
  );
}

export default function GamePage() {
  useHotkeys();
  const inGame = useUI(s => s.inGame);
  const opening = useUI(s => s.opening);
  const readingLease = useUI(s => s.modal?.type === 'story-page' && s.modal.fromDesk);
  const glLost = useUI(s => s.glLost);
  const muted = useG(s => s.settings.muted);
  const music = useG(s => s.settings.music);
  const [crashKey, setCrashKey] = useState(0);
  const [crashed, setCrashed] = useState(false);
  const [webgl] = useState(() => hasWebGL());
  const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

  useEffect(() => { configureAudio({ muted, music }, inGame); }, [muted, music, inGame]);

  if (!webgl) return <Recovery title="3D isn't available here" body="This game needs WebGL 2. Try a recent Chrome, Firefox, Safari or Edge, or enable hardware acceleration." />;

  return (
    <div className="fixed inset-0 grain overflow-hidden bg-ink">
      {!crashed && <GameCanvas key={crashKey} onCrash={() => { setCrashed(true); ui.set({ modal: null }); }} />}
      {inGame ? (opening ? <Opening /> : <><HUD touch={touch} />{readingLease ? <DeskLease /> : <Modals />}</>) : <Title />}
      {!opening && <Toasts />}
      <Fade />
      <Loader />
      {crashed && <Recovery title="The rooftop flickered" body="The 3D scene hit a problem. Retry to rebuild it." onRetry={() => { setCrashed(false); setCrashKey(k => k + 1); }} />}
      {glLost && !crashed && <Recovery title="Graphics paused" body="The graphics context was lost (common on phones when switching apps)." onRetry={() => { ui.set({ glLost: false }); setCrashKey(k => k + 1); }} />}
    </div>
  );
}
