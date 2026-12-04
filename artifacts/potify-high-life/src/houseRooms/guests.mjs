// These people already live on the house-week and Quarter clocks.
// The keys below are the actual stops reported by those selectors.
const conversation = (question, answer) => ({ question, answer });

export const guestProfiles = [
  {
    id: 'oona', name: 'Oona', role: 'Visiting locksmith', base: 'Lock shop across the canal',
    ...conversation('Why do you stop at the Okafors’?', 'Bram lets me use his hook. There’s good light on that landing, and he’ll tell me straight away if two keys feel the same.'),
    stops: {
      landing: conversation('Which one is Bram’s garden key?', 'Close your eyes. There’s a little notch beside the hole. Bram can find that one with his thumb while he’s carrying the watering can.'),
      archive: conversation('Why is there leather in Jax’s vise?', 'Old belt. Look where the buckle was. Brass is softer than those jaws. With the leather in there, I can file a key and hand it back without teeth marks.'),
    },
  },
  {
    id: 'mira', name: 'Mira', role: 'Keeper of Seed & Signal', base: 'Seed & Signal, Quarter',
    ...conversation('What goes back to the shop?', 'Empty packets, if there’s still a name on them. A seedling can leave my counter in a dozen different hands. That scrap of paper usually makes it back.'),
    stops: {
      'Seed & Signal': conversation('Why keep an empty sleeve by the till?', 'People come in with a leaf in one hand and try to remember a name. I keep a few empties where they can see the writing. Funny how often they know the packet on sight.'),
      'The square': conversation('What are you waiting for out here?', 'A crate on the way upstairs. From here I can see the ferry unload and the lift door open. If I stay by the counter I miss both.'),
      'Low Tide Cafe': conversation('What does Jun save for you?', 'The pencils too short for the order pad. They fit flat in a folded packet. Here, see? Doesn’t poke through my coat.'),
    },
  },
  {
    id: 'moss', name: 'Moss', role: 'Soil mixer at Rootworks', base: 'Rootworks, Quarter',
    ...conversation('How can you tell which tools go upstairs?', 'See the green thread on that handle? Tessa started tying it on the house tools after I walked off with her good brush twice.'),
    stops: {
      Rootworks: conversation('Why is that watering can so long?', 'Lay it across the counter and look at where the spout ends. I measured it against the last bed. Somebody up there used to finish a row with wet boots every morning.'),
      'Petri & Pistil Lab': conversation('Why bring two jars?', 'Same scoop, two halves. One stays here. One goes back on my shelf. If we disagree about a batch, we can both point to the dirt we meant.'),
      'Square bench': conversation('What are you brushing off your cuffs?', 'Last bit of the roof mix. Jun says if I leave enough here, he’ll plant the bench. I’d like somewhere left to sit.'),
    },
  },
  {
    id: 'jun', name: 'Jun', role: 'Barista and radio host', base: 'Low Tide Listening Cafe, Quarter',
    ...conversation('How do you keep the house records straight?', 'Look inside the sleeve. I pencil in where I picked it up. Otherwise a record does three laps of the building and everyone thinks they lent it to me.'),
    stops: {
      'Low Tide Cafe': conversation('Which side do you play for the early shift?', 'The one with the long lead-in. Gives me time to put the first cup down. Hear that little tick before the bass? That’s when I lift my hand off the pot.'),
      'The fountain': conversation('Can you hear the café from here?', 'Only when the door swings open. Last summer I stood here with my coffee and heard the same chorus in six little pieces.'),
      'Green Exchange': conversation('What rides back in the empty crates?', 'Cups from the late shift. Put one upside down and it knocks against the slats all the way home. Put a folded cloth under it and you can hear yourself think.'),
    },
  },
];

const byId = new Map(guestProfiles.map(person => [person.id, person]));

export function guestFor(nameOrId) {
  return typeof nameOrId === 'string' ? byId.get(nameOrId.toLowerCase()) : undefined;
}

export function guestQuestion(nameOrId, currentStop) {
  const guest = guestFor(nameOrId);
  if (!guest) return;
  return Object.hasOwn(guest.stops, currentStop) ? guest.stops[currentStop] : guest;
}
