import { useEffect, useRef } from 'react';
import { closeModal, ui } from '@/game/runtime';
import { STORY_PAGES } from '@/game/story';
import './deskLease.css';

export function DeskLease(){
  const lease=STORY_PAGES.lease;
  const dialog=useRef<HTMLDialogElement>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    const paper=dialog.current;
    if(!paper)return;
    if(typeof paper.showModal==='function')paper.showModal();
    else paper.setAttribute('open','');
    heading.current?.focus({preventScroll:true});
    return ()=>{
      if(paper.open&&typeof paper.close==='function')paper.close();
      requestAnimationFrame(()=>{
        if(ui.get().modal || !ui.get().inGame)return;
        const next=document.querySelector<HTMLElement>('[data-testid="button-prompt"], [data-testid="button-action"]:enabled')
          ??document.querySelector<HTMLElement>('[data-testid="button-pause"]');
        next?.focus({preventScroll:true});
      });
    };
  },[]);
  return <dialog ref={dialog} className="desk-lease" aria-labelledby="desk-lease-title"
    data-testid="desk-lease" onCancel={e=>{e.preventDefault();closeModal();}}>
    <div className="desk-lease__paper">
      <p className="desk-lease__letterhead">Canopy House <span>·</span> Night desk copy</p>
      <h1 id="desk-lease-title" ref={heading} tabIndex={-1}>{lease.title}</h1>
      <div className="desk-lease__rule" aria-hidden="true"/>
      <p>{lease.text[0]}</p>
      <p className="desk-lease__margin">{lease.text[1]}</p>
      <button type="button" data-testid="set-lease-down" onClick={closeModal}>Set it back on the desk</button>
    </div>
  </dialog>;
}
