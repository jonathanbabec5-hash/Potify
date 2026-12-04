// Separate from Guild arcs, Tessa's mug, and Jax's tuning-fork errand.
export const STEPS = [
  { id:'deskBell', floor:1, place:'Floor 1 · Night desk bell', title:'The night desk lists a strange turn', action:'Read Tessa’s night log', speaker:'Tessa', line:'Eight past seven. People are sitting down all over the building. Clara says she feels too big for her own body. The lift operator says it happened with the lift parked. The only thing anyone agrees on is the name Garden Essence. Jun heard it too. Try the kettle on four.' },
  { id:'supperKettle', floor:4, place:'Floor 4 · Supper kettle', title:'Check the kitchen’s story', action:'Read the kitchen’s account', speaker:'Jun', line:'I felt like a tomato in a hot bath. One second you’re holding it together, next second you’re soup and your jacket’s on a chair. Clara hadn’t touched the tea either. Somebody said Garden Essence, so I went looking for the record. The sleeve’s still by the stereo deck on twelve.' },
  { id:'stereoDeck', floor:12, place:'Floor 12 · Stereo deck', title:'Follow the doubled note', action:'Read the Garden Essence cue sleeve', speaker:'Jax’s pencil note', line:'The sleeve says Garden Essence in Jax’s handwriting. But next to the mark for seven-oh-eight it says NOT PLAYED. Under the sleeve is a second slip with the same title, a roof stamp and a list of names. Jax will know what that stamp means. Look by his vise on eighteen.' },
  { id:'benchVise', floor:18, place:'Floor 18 · Bench vise', title:'Work out why Garden Essence is written twice', action:'Compare the two Garden Essence labels', speaker:'Jax', line:'Two things, same name. One is the recording. The other is our roof’s new cannabis batch, the one we named after the song. Everyone on this sign-out sheet chose to try it at the roof tasting. But a list of names isn’t proof by itself. Ansel wrote both witness lists down on fifteen.',
    choices:[{id:'tea',label:'Blame the tea',response:'Clara’s cup was still empty. Look at what’s stamped on the second slip.'},{id:'pitch',label:'Blame the recording',response:'The deck log says the reel never played. The second Garden Essence label is the one that matters.'},{id: 'batch',label:'Follow the rooftop batch stamp'}] },
  { id:'hallBarometer', floor:15, place:'Floor 15 · Brass barometer', title:'Check the second witness', action:'Compare Ansel’s witness lists', speaker:'Ansel', line:'I split the pages in two. Everyone who felt dizzy tried our rooftop batch. The neighbors who skipped it felt fine, including the people next to the deck. Nobody heard the reel. Take both pages up to Rowan’s watering rack; he kept the original label in a dry tin there.' },
  { id:'skyChime', floor:24, place:'Floor 24 · Wind chime and watering rack', title:'Match the roof label and set the batch aside', action:'Check the roof tin with Rowan', speaker:'Rowan', line:'Same roof stamp. It was our weed, not the tape. We’re setting the rest of that batch aside. Let’s get everybody back together by the commons thermos. I want to write down what happened, in our words, before the story gets bigger than the building.' },
  { id:'commonsThermos', floor:21, place:'Floor 21 · Commons thermos', title:'Hear how the neighbors remember it', action:'Bring the neighbors together', speaker:'Tessa, Jun & Rowan', line:'Tessa: “Clara says she fits back in her sleeves.” Jun: “I can confirm I’m no longer soup.” Rowan takes the pen last: “Put the batch note in the log. Put the song on the deck. Let both keep their own names.” Take the signed sleeve down to twelve.' },
  { id:'stereoDeck', floor:12, place:'Floor 12 · Stereo deck', title:'Put the clean Garden Essence master on the deck', action:'File the signed Garden Essence sleeve', speaker:'Jax', line:'Here it is, at last: Garden Essence, the recording. Not the rooftop batch. I’ve left the full song in the deck and a signed sleeve for your Household Album in 7B.' },
];
export const ESSENCE_DONE=STEPS.length;
export function essenceStage(value) {
  return Number.isInteger(value) && value>=0 && value<=ESSENCE_DONE ? value : 0;
}
export function essenceHere(s,station) {
  const step=STEPS[essenceStage(s.essence)];
  return step && s.started && s.story?.leaseRead && step.id===station &&
    s.position?.zone==='tower' && s.position.floor===step.floor ? step : null;
}
export function advanceEssence(s,station,choice) {
  const step=essenceHere(s,station);
  return step && (!step.choices || choice=== 'batch') ? essenceStage(s.essence)+1 : null;
}
