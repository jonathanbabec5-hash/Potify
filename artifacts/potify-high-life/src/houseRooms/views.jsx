import { roomDirectory, specialFloors, doorVisit, personQuestion } from './room-engine.mjs';
import { guestProfiles, guestFor, guestQuestion } from './guests.mjs';
import { createHouseInterior } from './Interior.jsx';

const card = 'rounded-xl border-2 border-ink bg-cream p-3 mb-3';
const action = 'chunk bg-butter px-4 py-3 text-left';
const secondary = 'chunk bg-cream px-4 py-3 text-left';
const textAction = 'underline font-bold py-3 text-left';
const labels = { household: 'Home', native: 'Home', service: 'Building service', closed: 'Unoccupied', player: 'Your apartment' };
const floorOf = room => parseInt(room.unit, 10);
const clean = text => String(text ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘“”]/g, '').toLowerCase().trim();

const guestVisit = id => id === 'oona' ? 'Tuesday and Friday · Okafors’ hook, 2A at 09:10. Repair archive, Floor 18 at 10:00.' : '';

function matches(query, values, floor) {
  if (!query) return true;
  const floorQuery = /^(?:floor\s+|level\s+)(\d+|r)$/i.exec(query);
  if (floorQuery) return String(floor).toLowerCase() === floorQuery[1].toLowerCase();
  const content = values.map(clean).join(' ');
  const address = /^(?:(?:room|door|unit|apartment|apt\.?)\s+)?(\d{1,2}\s*[abc])$/.exec(query);
  if (address) return (content.match(/\b\d{1,2}[abc]\b/g) || []).includes(address[1].replace(/\s/g, ''));
  return query.split(/\s+/).every(part => content.includes(part));
}

export function createRoomViews({ React, game, useG, currentWeek, regulars, nativeLocation }) {
  const HouseInterior = createHouseInterior(React);
  const { useRef, useState, useEffect } = React;

  function useHouseState() {
    useG(s => s.day);
    useG(s => Math.floor(s.minute));
    useG(s => s.life.partner);
    useG(s => s.quest.met);
    return game.getState();
  }

  function Now({ name, state, rows }) {
    const scheduled = rows.find(row => row.person.name === name);
    if (scheduled) return <span>{scheduled.place}</span>;
    const regular = regulars.find(person => person.name === name);
    return regular ? <span>{nativeLocation(regular, state)}</span> : null;
  }

  function Directory() {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [scope, setScope] = useState('all');
    return <details className={card} onToggle={event => setOpen(event.currentTarget.open)} data-testid="house-rooms-directory">
      <summary className="cursor-pointer font-bold py-2">Canopy House · Rooms &amp; visitors</summary>
      {open && <div className="mt-2 space-y-3">
        <label className="block font-bold">Find a door, person or room
          <input type="search" value={search} onChange={event => setSearch(event.target.value)}
            className="mt-1 w-full rounded border border-ink bg-white p-2" placeholder="Room 2A, Owen, repair archive…" data-testid="find-house-room" />
        </label>
        <label className="block text-sm">Show
          <select value={scope} onChange={event => setScope(event.target.value)} className="ml-2 rounded border border-ink bg-white p-2">
            <option value="all">All rooms and visitors</option><option value="homes">Homes</option>
            <option value="building">Shared and service rooms</option><option value="visitors">Quarter contacts and visitors</option>
          </select>
        </label>
        <DirectoryResults query={clean(search)} scope={scope} />
      </div>}
    </details>;
  }

  function DirectoryResults({ query, scope }) {
    const state = useHouseState();
    const rows = currentWeek(state);
    const floorGroups = new Map();
    const add = (floor, entry) => {
      if (!floorGroups.has(floor)) floorGroups.set(floor, []);
      floorGroups.get(floor).push(entry);
    };
    for (const room of roomDirectory) {
      const home = ['household', 'native', 'player'].includes(room.kind);
      if (scope === 'visitors' || (scope === 'homes' && !home) || (scope === 'building' && room.kind !== 'service')) continue;
      const floor = floorOf(room);
      const names = room.names || [];
      const works = names.map(name => rows.find(row => row.person.name === name)?.person.work);
      if (matches(query, ['room', room.unit, room.title, room.detail, labels[room.kind], ...names, ...works], floor)) {
        add(floor, { room });
      }
    }
    if (scope === 'all' || scope === 'building') {
      for (const place of specialFloors) {
        if (place.floor === 7) continue; // 7B already represents the player’s landing.
        if (matches(query, [place.title, place.detail, place.floor], place.floor)) add(place.floor, { place });
      }
    }
    const groups = [...floorGroups].sort(([a], [b]) => (a === 'R' ? 25 : Number(a)) - (b === 'R' ? 25 : Number(b)));
    const guests = scope === 'all' || scope === 'visitors'
      ? guestProfiles.filter(person => matches(query, [person.name, person.role, person.base, guestVisit(person.id), 'visitor', 'Quarter contact'], undefined)) : [];
    if (!groups.length && !guests.length) return <p role="status">No matching rooms or people.</p>;

    function entries(group) {
      return <ul className="space-y-3 pb-3">
        {group.map(({ room, place }) => {
          if (place) return <li key={'floor-' + place.floor}><strong>{place.title}</strong><p className="text-sm">{place.detail}</p></li>;
          return <li key={room.unit} data-room={room.unit}>
            <strong>{room.unit} · {room.title}</strong>
            {room.detail && <p className="text-sm">{room.detail}</p>}
            {room.names.map(name => <p key={name} className="text-sm">{name} · <Now name={name} state={state} rows={rows}/></p>)}
          </li>;
        })}
      </ul>;
    }

    return <div className="space-y-2" data-testid="house-directory-results">
      {groups.map(([floor, group]) => {
        const shared = group.find(entry => entry.place)?.place;
        const number = floor === 'R' ? 'Rooftop' : 'Floor ' + floor;
        const label = shared && !query && floor !== 'R' ? number + ' · ' + shared.title : number;
        return query ? <section key={floor}><h3 className="font-bold py-2">{label}</h3>{entries(group)}</section> :
          <details key={floor} className="border-b border-ink/25">
            <summary className="cursor-pointer font-bold py-3">{label}</summary>{entries(group)}
          </details>;
      })}
      {guests.length > 0 && <section>
        <h3 className="font-bold py-2">Quarter contacts and visitors</h3>
        <ul className="space-y-3">{guests.map(person => <li key={person.id} data-guest={person.id}>
          <strong>{person.name} · {person.role}</strong>
          <p className="text-sm">{person.base}</p>
          {guestVisit(person.id) && <p className="text-sm">{guestVisit(person.id)}</p>}
          <p className="text-sm">Now · <Now name={person.name} state={state} rows={rows}/></p>
        </li>)}</ul>
      </section>}
    </div>;
  }

  function Question({ name, question, reply }) {
    const [answered, setAnswered] = useState(false);
    if (!question || !reply) return null;
    return <div className="mt-3">
      <button type="button" className={secondary} aria-expanded={answered} onClick={() => setAnswered(!answered)}>
        {question}
      </button>
      {answered && <p className="mt-2 leading-relaxed" role="status"><strong>{name}</strong> · {reply.startsWith('“') ? reply : '“' + reply + '”'}</p>}
    </div>;
  }

  function GuestConversation({ name, currentStop }) {
    const guest = guestFor(name);
    if (!guest) {
      const resident = regulars.find(person => person.id === name)?.name || name;
      const topic = personQuestion(resident);
      return topic ? <Question key={resident} {...topic}/> : null;
    }
    return <VisitorTopic guest={guest} currentStop={currentStop}/>;
  }

  function VisitorTopic({ guest, currentStop }) {
    const state = useHouseState();
    const contact = regulars.find(person => person.id === guest.id);
    const stop = currentStop ?? (contact ? nativeLocation(contact, state) : undefined);
    const line = guestQuestion(guest.id, stop);
    return line && <Question key={guest.id + line.question} name={guest.name} question={line.question} reply={line.answer}/>;
  }

  function NeighborConversation({ name, currentStop }) {
    return <GuestConversation name={name} currentStop={currentStop}/>;
  }

  function DoorVisit({ unit }) {
    return <Visit key={unit} unit={unit}/>;
  }

  function Visit({ unit }) {
    const state = useHouseState();
    const visit = doorVisit(unit, currentWeek(state), state.minute);
    const [inside, setInside] = useState(false);
    const [knocked, setKnocked] = useState(false);
    const [looked, setLooked] = useState(false);
    const [helped, setHelped] = useState(false);
    const entrance = useRef(null);
    const heading = useRef(null);
    const returnFocus = useRef(false);
    useEffect(() => {
      if (inside) heading.current?.focus();
      else if (returnFocus.current) entrance.current?.focus();
    }, [inside]);
    if (!visit) return null;
    if (!['household', 'service'].includes(visit.room.kind)) {
      return <p className="mt-2">{visit.room.detail}</p>;
    }
    const service = visit.room.kind === 'service';
    const available = service || visit.hosts.length > 0;
    const joinNames = names => names.join(' and ');

    function leave() {
      returnFocus.current = true;
      setInside(false);
      setKnocked(false);
      setLooked(false);
      setHelped(false);
    }

    if (!inside || !available) return <section className="mt-4" data-testid="house-door-visit">
      <button ref={entrance} type="button" className={action} data-testid="house-door-knock" onClick={() => {
        setKnocked(true);
        if (available) setInside(true);
      }}>{service ? 'Take a closer look' : 'Knock at ' + unit}</button>
      {!service && <p className="mt-2 text-sm">Visiting hours · 07:00–22:00</p>}
      {knocked && !available && <div role="status" className="mt-3">
        <p>{visit.sleeping.length ? 'The apartment is quiet. Let ' + joinNames(visit.sleeping) + ' rest.' : 'No one answers the door.'}</p>
        {visit.householdRows.filter(row => !visit.sleeping.includes(row.person.name)).map(row => <p key={row.person.name} className="mt-1 text-sm">
          {row.person.name} · {row.place}
        </p>)}
      </div>}
    </section>;

    return <section className="mt-4 space-y-3" data-testid="house-room-inside">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 tabIndex={-1} ref={heading} className="font-display text-2xl">{service ? visit.room.title : 'At home in ' + unit}</h3>
        <button type="button" className={textAction} onClick={leave}>Back to the door</button>
      </div>
      {!service && <p className="text-sm font-bold">Visiting {joinNames(visit.hosts.map(person => person.name))}</p>}
      {visit.scene && <p className="leading-relaxed">{visit.scene}</p>}
      {visit.prop && (service ? <button type="button" className={secondary} onClick={() => setLooked(true)}>Inspect {visit.prop}</button> :
        <HouseInterior unit={unit} propLabel={visit.prop} onInspect={() => setLooked(true)}/>)}
      {looked && <p role="status" className="leading-relaxed" data-testid="house-room-inspect">{visit.inspect}</p>}
      {service && visit.action && <div>
        <button type="button" className={action} disabled={helped} onClick={() => setHelped(true)}>{visit.action}</button>
        {helped && <p role="status" className="mt-2 leading-relaxed">{visit.result}</p>}
      </div>}
      {visit.hosts.map(person => <div key={person.name}>
        {visit.hosts.length > 1 && <span className="text-sm font-bold">{person.name}</span>}
        <Question {...person}/>
      </div>)}
    </section>;
  }

  return { Directory, DoorVisit, NeighborConversation, GuestConversation };
}
