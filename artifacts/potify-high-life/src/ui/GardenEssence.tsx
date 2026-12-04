import stampFilm from '@/assets/cinematic/quest-stamp.mp4';
import stampPoster from '@/assets/cinematic/quest-stamp.webp';
import { useEffect, useRef, useState } from 'react';
import { holdRadioForQuest } from '@/game/audio';
import { ESSENCE_DONE, STEPS, essenceHere, essenceStage } from '@/game/gardenEssence.mjs';
import { game } from '@/game/store';
import { useG } from '@/game/runtime';
import { worldProp, type WorldPropId } from '@/game/worldProps';
import songUrl from '@/assets/garden-essence.m4a?url';
import { Sheet } from './common';

const title = 'The Night the Tower Turned';
const panel = 'my-3 rounded-xl border border-[#9a855c] bg-[#f5ecd6] p-3 text-sm leading-relaxed';
const button = 'chunk bg-butter min-h-11 px-4 py-2 text-left';

export function EssenceGoal() {
  const stage = useG(s => s.story.leaseRead ? essenceStage(s.essence) : null);
  if (stage === null) return null;
  return <details className={panel}>
    <summary className="cursor-pointer font-bold">{title}</summary>
    {stage === ESSENCE_DONE
      ? <p>Complete · Garden Essence can be played on Floor 12. The signed sleeve is in the 7B Household Album.</p>
      : <><p className="font-bold">{STEPS[stage].title}</p><p>{STEPS[stage].place}</p></>}
  </details>;
}

export function EssenceAlbum() {
  const complete = useG(s => essenceStage(s.essence) === ESSENCE_DONE);
  if (!complete) return null;
  return <section className={panel}>
    <h3 className="font-display text-lg">{title}</h3>
    <p>Signed Garden Essence sleeve. “Put the batch note in the log. Put the song on the deck.”</p>
    <p>Tessa, Jun, Jax, Ansel &amp; Rowan. Listen on Floor 12.</p>
  </section>;
}

function Recording() {
  const audio = useRef<HTMLAudioElement>(null);
  const [failed, setFailed] = useState(false);
  const blocked = useG(s => s.settings.muted || !s.settings.music);
  useEffect(() => {
    const media = audio.current;
    const pause = () => { media?.pause(); holdRadioForQuest(false); };
    const onHide = () => { if (document.hidden) pause(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', pause);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', pause);
      pause();
    };
  }, []);
  useEffect(() => {
    if (blocked) { audio.current?.pause(); holdRadioForQuest(false); }
  }, [blocked]);
  return <div className="mt-3">
    <p>{blocked ? 'Enable Music and turn off Mute to hear the recording.' : 'Full recording · 3:20'}</p>
    <audio ref={audio} src={songUrl} controls={!blocked} hidden={blocked} preload="none"
      aria-label="Garden Essence recording" className="mt-2 w-full"
      onPlay={() => {
        if (blocked || document.hidden) { audio.current?.pause(); return; }
        setFailed(false);
        holdRadioForQuest(true);
      }}
      onPause={() => holdRadioForQuest(false)}
      onEnded={() => holdRadioForQuest(false)}
      onError={() => { setFailed(true); holdRadioForQuest(false); }} />
    {failed && <p role="status">The recording couldn’t be loaded. Reopen the deck to retry.</p>}
  </div>;
}

export function WorldPropPanel({ id, text }: { id: WorldPropId; text: string }) {
  const stage = useG(s => essenceStage(s.essence));
  const step = useG(s => essenceHere(s, id));
  const [reply, setReply] = useState<{ speaker: string; line: string } | null>(null);
  const [showStamp, setShowStamp] = useState(false);
  const prop = worldProp(id);
  const playHere = id === 'stereoDeck' && stage === ESSENCE_DONE;
  function advance(choice?: string) {
    if (!step) return;
    const wrong = step.choices?.find(option => option.id === choice)?.response;
    if (wrong) { setReply({ speaker: 'Field note', line: wrong }); return; }
    if (game.progressEssence(id, choice)) {
      setReply(step);
      if (essenceStage(game.getState().essence) === ESSENCE_DONE) setShowStamp(true);
    }
  }
  return <Sheet title={prop.label} kicker={prop.anchor} accent="bg-jade" test="modal-world-prop">
    <p>{text}</p>
    {(step || reply || playHere) && <section className={panel}>
      <h3 className="font-display text-lg">{playHere ? 'Garden Essence · signed master' : title}</h3>
      {step?.choices ? <div className="mt-2 grid gap-2">
        <p>The reel never played. There are two labels with the same name. Which clue should Jax follow?</p>
        {step.choices.map(choice => <button type="button" key={choice.id} className={button}
          onClick={() => advance(choice.id)}>{choice.label}</button>)}
      </div> : step && <button type="button" className={button + ' mt-2'} onClick={() => advance()}>{step.action}</button>}
      {reply && <p className="mt-2" role="status"><strong>{reply.speaker}</strong> · {reply.line}</p>}
      {showStamp && <figure className="mt-3">
        {window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? <img src={stampPoster} alt="Journal stamp" className="w-full rounded-lg" />
          : <video src={stampFilm} poster={stampPoster} muted playsInline autoPlay
              onEnded={() => setShowStamp(false)} aria-hidden="true" className="w-full rounded-lg" />}
        <button type="button" className="mt-2 min-h-11 underline" onClick={() => setShowStamp(false)}>Dismiss stamp</button>
      </figure>}
      {playHere && <Recording />}
    </section>}
  </Sheet>;
}
