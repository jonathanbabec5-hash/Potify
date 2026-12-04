export function LandingNoticePaper({note}:{note:{title:string;signed:string;body:string;format:'handwritten'|'printed'}}){
  const typed=note.format==='printed';
  return <article data-testid="landing-notice-paper"
    className={typed
      ? 'rounded-sm border border-[#bbba99] border-t-4 border-t-[#55725c] bg-[#eef0da] px-4 py-3 text-[#342f25] shadow-sm'
      : 'relative rounded-sm border border-[#d1b98b] border-l-4 border-l-[#ad9063] bg-[#f6ebd1] px-4 py-3 text-[#342f25] shadow-sm'}>
    <h3 className="font-display text-xl leading-tight">{note.title}</h3>
    <p className="my-2 leading-relaxed">{note.body}</p>
    <p className={typed?'text-sm font-bold text-[#49563b]':'text-sm font-semibold italic text-[#685331]'}>— {note.signed}</p>
  </article>;
}
