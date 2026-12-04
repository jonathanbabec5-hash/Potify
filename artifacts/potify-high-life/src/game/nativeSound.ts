/** One native media element reused across cues. Safari grants autoplay
 * permission to elements, not to a freshly constructed player per footfall. */
export class NativeSound {
  private media:HTMLAudioElement;
  private chosen='';
  private cursor=new Map<string,number>();
  private generation=0;
  private urls:Readonly<Record<string,string>>;
  constructor(urls:Readonly<Record<string,string>>, make=()=>new Audio()){
    this.urls=urls;this.media=make();this.media.preload='auto';
  }
  stop(){this.generation++;this.media.pause();}
  play(paths:readonly string[],cue:string,rate=1,fallback?:()=>void):Promise<boolean>{
    if(!paths.length)return Promise.resolve(false);
    const i=this.cursor.get(cue)??0;
    this.cursor.set(cue,(i+1)%paths.length);
    const url=this.urls[paths[i%paths.length]];
    if(!url)return Promise.resolve(false);
    const request=++this.generation;
    try {
      if(this.chosen!==url){this.media.src=url;this.chosen=url;}
      else this.media.currentTime=0;
      this.media.playbackRate=rate;
      return this.media.play().then(()=>request===this.generation).catch(()=>{
        if(request===this.generation)fallback?.();
        return false;
      });
    }catch{
      if(request===this.generation)fallback?.();return Promise.resolve(false);
    }
  }
}
export function prefersNativeAudio(navigatorLike:Pick<Navigator,'userAgent'|'platform'|'maxTouchPoints'>){
  return /iPhone|iPad|iPod/i.test(navigatorLike.userAgent)||
    (navigatorLike.platform==='MacIntel'&&navigatorLike.maxTouchPoints>1);
}
