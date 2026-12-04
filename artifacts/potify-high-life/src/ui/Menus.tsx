import { doorPlaque } from '@/game/doorPlaques';
import { petMessage } from '@/game/roofCompanion';
import { EssenceGoal, WorldPropPanel } from './GardenEssence';
import { houseWeek } from '@/houseWeek/bridge';
import { readHeadLook } from '@/game/appearance';
import { getPlotStatus, PLOT_STATUS_LABEL } from '@/game/plotStatus';
import { PacketInspection } from '@/ui/PacketInspection';
import { PauseGuideCard } from '@/ui/PauseGuideCard';
import { HairOptions } from '@/ui/HairOptions';
import { RoofWorksConfirmPanel } from '@/ui/RoofWorksConfirmPanel';
import { ResidentView } from '@/scene/ResidentView';
import { lastFrameReport } from '@/game/frameBudget';
import { houseDate } from '@/game/house';
import { HousePanel, NeighborVisit, TowerDirectory } from './House';
import { devlogUrl } from '@/game/routes';
import { useState } from 'react';
import { BookOpen, Droplets, Heart, Leaf, Lock, Moon, Package, Save, Scissors, Sparkles, Sprout } from 'lucide-react';
import { WAREHOUSE, DELIVERY_STOPS, PROJECTS, projectPrice, type RoofProject, ECONOMY, SEEDS, UPGRADES, game, harvestValue, objective, formatTime } from '@/game/store';
import { act, closeModal, fx, openModal, player, toast, ui, useG, useHudVisible, useUI, type NpcId, type ShopId } from '@/game/runtime';
import { FILED_NOTES, SIDE_TASKS, STORY_PAGES, storyChoices, storyLine, storyObjective, type SideTask, type StoryPage } from '@/game/story';
import { BEDS, NPCS, SHOPS, npcSchedule } from '@/game/world';
import { doSleep, resetResident } from '@/game/interact';
import { RECORD_TITLE, sfx, testSoundEffects } from '@/game/audio';
import { CAMERA_ORDER, CAMERA_PRESETS } from '@/scene/GameCanvas';
import { AvatarFigure, Kbd, Meter, SHIRTS, SKINS, Sheet, Sim, Swatches } from '@/ui/common';

const seedName = (id: string | null) => SEEDS.find(s => s.id === id)?.name ?? 'Unknown';
const stageName = (g: number) => (g < 6 ? 'Seed' : g < 25 ? 'Sprout' : g < 60 ? 'Vegetative' : g < 100 ? 'Budding' : 'Ready to harvest');

export function Modals() {
  const modal = useUI(s => s.modal);
  if (!modal) return null;
  switch (modal.type) {
    case 'warehouse-lease': case 'freight': return <WarehouseOffice bench={modal.type === 'freight'} />;
    case 'roof-companion': return <Sheet title="Rooftop companion" kicker="Roof 7B" test="modal-companion">{petMessage}</Sheet>;
    case 'world-prop': return <WorldPropPanel key={modal.id} id={modal.id} text={modal.text} />;
    case 'room-visit': {
      const plaque = doorPlaque(modal.unit);
      return <Sheet title={plaque?.title ?? modal.unit} kicker={modal.unit + ' · Canopy House'} accent="bg-jade" test="modal-room-visit">
        {plaque?.role && <p className="font-bold">{plaque.role}</p>}
        {plaque && <p className="mt-2 border-l-4 border-jade bg-[#f5e8cc] p-3">{plaque.text}</p>}
        <houseWeek.rooms.DoorVisit unit={modal.unit} />
      </Sheet>;
    }
    case 'week-neighbor': return <houseWeek.NeighborRead id={modal.id} />;
    case 'house': return <HousePanel room={modal.room}/>;
    case 'neighbor': return <NeighborVisit key={modal.who} id={modal.who} line={modal.line}/>;
    case 'cart': return <Sheet title="Delivery cart" kicker="Roof 7B freight" accent="bg-jade" test="modal-cart"><Freight /></Sheet>;
    case 'bed': return <BedPanel index={modal.index} />;
    case 'shop': return <ShopPanel shop={modal.shop} />;
    case 'talk': return <Talk npc={modal.npc} line={modal.line} />;
    case 'field-notes': return <FieldNotes />;
    case 'story-page': return <StoryPagePanel page={modal.page} fromNotes={modal.fromNotes} />;
    case 'inventory': return <Inventory />;
    case 'map': return <MapPanel />;
    case 'calendar': return <Calendar />;
    case 'avatar': return <AvatarPanel />;
    case 'settings': return <SettingsPanel />;
    case 'roadmap': return <Roadmap />;
    case 'pause': return <Pause />;
    case 'sleep': return <SleepPanel />;
  }
}

/* ---------------- Grow bed ---------------- */
function BedPanel({ index }: { index: number }) {
  const plot = useG(s => s.plots[index]);
  const seeds = useG(s => s.seeds);
  const supplies = useG(s => s.supplies);
  const b = BEDS[index];
  if (!plot) return null;
  const seed = SEEDS.find(s => s.id === plot.strain);
  const status = getPlotStatus(plot);
  const ready = status === 'ready';
  const run = (fn: () => unknown, ok: () => void) => { if (act(fn)) ok(); };
  return (
    <Sheet title={`Bed ${index + 1}`} kicker={plot.strain ? `${seedName(plot.strain)} · ${stageName(plot.growth)}` : 'Empty grow bed'} accent={ready ? 'bg-butter' : 'bg-jade'} test="modal-bed">
      {!plot.strain ? (
        <>
          <p className="font-bold text-muted-foreground mb-3">Pick a seed packet from your bag to plant here.</p>
          <div className="grid gap-2">
            {SEEDS.map(s => (
              <button key={s.id} disabled={!seeds[s.id]} data-testid={`button-plant-${s.id}`}
                onClick={() => run(() => game.plant(plot.id, s.id), () => { sfx.plant(); fx.emit(b.x, b.z, '#8a5a3b', 12); closeModal(); })}
                className="chunk bg-cream p-3 flex items-center gap-3 text-left">
                <span className="w-10 h-10 rounded-xl border-[2.5px] border-ink" style={{ background: s.color }} />
                <span className="flex-1"><span className="font-display text-lg block leading-tight">{s.name}</span><span className="text-xs font-bold text-muted-foreground">{s.growSeconds}s to grow when hydrated</span></span>
                <span className="font-mono text-sm">x{seeds[s.id] ?? 0}</span>
              </button>
            ))}
          </div>
          {!Object.values(seeds).some(Boolean) && <p className="mt-3 text-sm font-bold text-coral">No seeds. Seed & Signal in town sells packets.</p>}
        </>
      ) : (
        <>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl border-[2.5px] border-ink flex items-center justify-center" style={{ background: seed?.color }}>
              <Leaf className="w-8 h-8" style={{ transform: `scale(${0.6 + plot.growth / 200})` }} />
            </div>
            <div className="flex-1 grid gap-2">
              <Meter label="Growth" value={plot.growth} color="#8fbf4a" testid="meter-growth" />
            </div>
          </div>
          <p className="mt-3 text-sm font-bold" data-testid="plot-status">{PLOT_STATUS_LABEL[status]}</p>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <Meter label="Water" value={plot.water} color="#4fb3e8" testid="meter-water" />
            <Meter label="Health" value={plot.health} color="#ef6f7c" testid="meter-health" />
          </div>
          <p className="text-xs font-bold text-muted-foreground mt-3">
            {plot.fed ? 'Nourished with Rootworks soil: health climbs faster.' : 'Not nourished yet. Adding soil boosts health and harvest quality.'}
            {!ready && plot.water <= 0 && ' The bed is dry: growth slows and health falls until watered.'}
            {!ready && plot.water > 0 && plot.water < 30 && ' Water is running low.'}
          </p>
          <div className="grid grid-cols-3 gap-2 mt-4">
            <button className="chunk bg-aqua py-3 flex flex-col items-center gap-1" disabled={ready} data-testid="button-water"
              onClick={() => run(() => game.water(plot.id), () => { sfx.water(); fx.emit(b.x, b.z, '#4fb3e8', 18); })}>
              <Droplets className="w-5 h-5" /> Water
            </button>
            <button className="chunk bg-[#e6c49a] py-3 flex flex-col items-center gap-1" disabled={plot.fed || ready} data-testid="button-feed"
              onClick={() => run(() => game.feed(plot.id), () => { sfx.feed(); fx.emit(b.x, b.z, '#8a5a3b', 14); })}>
              <Package className="w-5 h-5" /> Soil <span className="text-[10px] font-mono">({supplies} left)</span>
            </button>
            <button className={`chunk py-3 flex flex-col items-center gap-1 ${ready ? 'bg-butter' : 'bg-cream'}`} disabled={!ready} data-testid="button-harvest"
              onClick={() => run(() => game.harvest(plot.id), () => { sfx.harvest(); fx.emit(b.x, b.z, seed?.color ?? '#fbd255', 30, 1.4); closeModal(); })}>
              <Scissors className="w-5 h-5" /> Harvest
            </button>
          </div>
        </>
      )}
    </Sheet>
  );
}

/* ---------------- Shops ---------------- */
const SHOP_COPY: Record<ShopId, { kicker: string; blurb: string; accent: string }> = {
  seed: { kicker: 'Seed packets and a pirate radio upstairs', blurb: 'Mira hand-labels every packet. All cultivars are fictional.', accent: 'bg-jade' },
  rootworks: { kicker: 'Moss’s soil and tool shop', blurb: 'Soil nourishment and equipment upgrades for your roof.', accent: 'bg-coral' },
  exchange: { kicker: 'The neighborhood market', blurb: 'Trade fictional harvest units for simulated simSOL. No real value, no real goods.', accent: 'bg-tangerine' },
  lab: { kicker: 'Canopy Quarter crop lab', blurb: 'The lab grades harvest quality and keeps a city plant catalog.', accent: 'bg-aqua' },
  cafe: { kicker: 'Coffee by day, records by night', blurb: 'Jun spins the house radio here. Sit, listen, breathe.', accent: 'bg-tangerine' },
};

function ShopPanel({ shop }: { shop: ShopId }) {
  const c = SHOP_COPY[shop];
  return (
    <Sheet title={SHOPS[shop].name} kicker={c.kicker} accent={c.accent} wide={shop !== 'cafe'} test={`modal-shop-${shop}`}>
      {shop !== 'seed' && <p className="font-bold text-muted-foreground mb-4">{c.blurb}</p>}
      {shop === 'seed' && <SeedShop />}
      {shop === 'rootworks' && <Rootworks />}
      {shop === 'exchange' && <Exchange />}
      {shop === 'lab' && <Lab />}
      {shop === 'cafe' && <Cafe />}
      {(shop === 'cafe' || shop === 'lab') && <Freight shop={shop} />}
    </Sheet>
  );
}

function Wallet() {
  const money = useG(s => s.money);
  return <div className="chip inline-flex px-3 py-1 mb-3 font-display" data-testid="text-wallet">Wallet: <span className="ml-2"><Sim v={money} /></span></div>;
}

function SeedShop() {
  const seeds = useG(s => s.seeds);
  const money = useG(s => s.money);
  const [inspecting, setInspecting] = useState(false);
  if (inspecting) return <PacketInspection onBack={() => setInspecting(false)} />;
  return (
    <>
      <p className="font-bold text-muted-foreground mb-4">{SHOP_COPY.seed.blurb}</p>
      <button type="button" className="chunk bg-cream px-4 py-3 mb-4 block" data-testid="packet-inspect"
        onClick={() => setInspecting(true)}>Inspect Mira’s seed packet</button>
      <Wallet />
      <div className="grid sm:grid-cols-3 gap-3">
        {SEEDS.map(s => (
          <div key={s.id} className="rounded-2xl border-[2.5px] border-ink bg-white/60 p-3 flex flex-col" data-testid={`card-seed-${s.id}`}>
            <div className="h-16 rounded-xl border-[2.5px] border-ink flex items-center justify-center" style={{ background: s.color }}>
              <Sprout className="w-8 h-8" />
            </div>
            <p className="font-display text-xl mt-2">{s.name}</p>
            <p className="text-xs font-bold text-muted-foreground flex-1">{s.description}</p>
            <p className="text-xs font-bold mt-2">{s.growSeconds}s grow · ~{s.baseYield} units</p>
            <p className="text-xs font-bold">Owned: <span className="font-mono">{seeds[s.id] ?? 0}</span></p>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <button className="chunk bg-butter py-2 text-sm" disabled={money < s.price} data-testid={`button-buy-${s.id}`}
                onClick={() => { if (act(() => game.buySeed(s.id, 1))) sfx.coin(); }}>Buy 1 · {s.price}</button>
              <button className="chunk bg-cream py-2 text-sm" disabled={money < s.price * 3} data-testid={`button-buy3-${s.id}`}
                onClick={() => { if (act(() => game.buySeed(s.id, 3))) sfx.coin(); }}>Buy 3 · {s.price * 3}</button>
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs font-bold text-muted-foreground mt-3">Prices in simSOL, a simulated currency with no real value.</p>
    </>
  );
}

function Rootworks() {
  const supplies = useG(s => s.supplies);
  const owned = useG(s => s.upgrades);
  const money = useG(s => s.money);
  return (
    <>
      <Wallet />
      <div className="rounded-2xl border-[2.5px] border-ink bg-[#e6c49a]/60 p-3 flex items-center gap-3">
        <Package className="w-9 h-9 shrink-0" />
        <div className="flex-1">
          <p className="font-display text-lg leading-tight">Rootworks soil bag</p>
          <p className="text-xs font-bold text-muted-foreground">Nourish one planted bed. You have <span className="font-mono">{supplies}</span>.</p>
        </div>
        <button className="chunk bg-butter px-4 py-2" disabled={money < ECONOMY.supplyPrice} data-testid="button-buy-supply"
          onClick={() => { if (act(() => game.buySupply())) sfx.coin(); }}>Buy · {ECONOMY.supplyPrice}</button>
      </div>
      <p className="font-display text-xl mt-4 mb-2">Upgrades</p>
      <div className="grid sm:grid-cols-3 gap-3">
        {UPGRADES.map(u => {
          const has = owned.includes(u.id);
          return (
            <div key={u.id} className={`rounded-2xl border-[2.5px] border-ink p-3 flex flex-col ${has ? 'bg-jade/20' : 'bg-white/60'}`} data-testid={`card-upgrade-${u.id}`}>
              <Sparkles className="w-6 h-6" />
              <p className="font-display text-lg mt-1 leading-tight">{u.name}</p>
              <p className="text-xs font-bold text-muted-foreground flex-1 mt-1">{u.description}</p>
              <button className={`chunk mt-3 py-2 text-sm ${has ? 'bg-jade text-cream' : 'bg-tangerine text-cream'}`} disabled={has || money < u.price} data-testid={`button-upgrade-${u.id}`}
                onClick={() => { if (act(() => game.buyUpgrade(u.id))) { sfx.upgrade(); fx.emit(player.x, player.z, '#fbd255', 24, 1.5); } }}>
                {has ? 'Installed' : `Buy · ${u.price} simSOL`}
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}

function RoofWorks() {
  const sold = useG(s => s.quest.sold);
  const projects = useG(s => s.projects);
  const balance = useG(s => s.money);
  const [review, setReview] = useState<{ id: RoofProject; projectCount: number } | null>(null);
  const [showSlipPrompt, setShowSlipPrompt] = useState(false);
  const cost = projectPrice(projects.length);
  const firstJob = PROJECTS[projects[0]];
  const confirmJob = () => {
    if (!review) return;
    const current = game.getState();
    if (!current.quest.sold || current.projects.length !== review.projectCount ||
        current.projects.includes(review.id) || current.money < projectPrice(review.projectCount)) {
      setReview(null);
      toast('The work order changed. Please review the available jobs again.');
      return;
    }
    if (act(() => game.buildProject(review.id))) {
      sfx.build();
      sfx.upgrade();
      setReview(null);
      if (review.projectCount === 0) setShowSlipPrompt(true);
    }
  };
  return <section className="mt-5 border-t border-ink/30 pt-4">
    <h3 className="font-display text-xl">Roofworks · Rooftop projects</h3>
    <p className="text-sm text-muted-foreground">Roofworks handles the jobs up here. Rootworks is Moss’s soil and tool shop.</p>
    <p className="text-sm my-2">{projects.length === 0
      ? 'Your first market receipt qualifies one building job for the 4 simSOL neighborhood rate. The other job costs 80.'
      : projects.length === 1 ? 'The crew can take a second job for 80 simSOL. The warehouse east of here also accepts lease applications.' : 'Both jobs are signed off. Follow the east quay to the warehouse.'}</p>
    <div className="grid gap-2 sm:grid-cols-2">{(Object.keys(PROJECTS) as RoofProject[]).map(id => <div key={id} className="rounded-xl border border-ink/30 p-3 flex flex-col">
      <h4 className="font-display text-lg">{PROJECTS[id].name}</h4><p className="text-sm grow my-2">{PROJECTS[id].detail}</p>
      <button className="chunk bg-butter px-2 py-2" disabled={!sold || projects.includes(id) || balance < cost}
        data-testid={`build-${id}`} onClick={() => setReview({ id, projectCount: projects.length })}>
        {projects.includes(id) ? 'Built on your roof' : !sold ? 'Bring a market receipt' : `Review · ${cost} simSOL`}
      </button>
    </div>)}</div>
    {review && <RoofWorksConfirmPanel project={review.id} first={review.projectCount === 0}
      onConfirm={confirmJob} onCancel={() => setReview(null)} />}
    {showSlipPrompt && firstJob && <p className="mt-3 text-sm" role="status">Mira left a note for you. Turn over her work slip below.</p>}
    {projects.includes('glasshouse') && <p className="mt-3 text-sm">Rootworks has soil and tools for your new beds.</p>}
    {firstJob && <details className="mt-4 rounded-lg border border-[#a58e67] bg-[#f6ecd6] text-[#38382e]" data-testid="work-slip">
      <summary className="cursor-pointer px-4 py-3 font-bold">Turn over Mira’s work slip</summary>
      <div className="mx-4 mb-4 border-t border-dashed border-[#a58e67] pt-3">
        <p className="text-xs font-bold tracking-wide">GREEN EXCHANGE · CARBON COPY</p>
        <p className="mt-1 text-sm">First order for 7B · {firstJob.name}</p>
        <blockquote className="my-3 font-serif text-lg italic">{firstJob.pencilNote}</blockquote>
        <p className="text-right text-sm">— {firstJob.signedBy}</p>
        {projects[0] === 'glasshouse' && <p className="mt-3 inline-block rounded-sm border border-[#718067] px-2 py-1 text-xs font-bold tracking-wide text-[#506548]" data-testid="rootworks-work-stamp">
          ROOTWORKS · MOSS<br />ROOFWORKS GLASSHOUSE JOB
        </p>}
      </div>
    </details>}
  </section>;
}

function WarehouseOffice({ bench }: { bench: boolean }) {
  const s = useG(state => ({ ...state.warehouse, day: state.day, money: state.money, batches: state.harvest.length,
    projectCount: state.projects.length, units: state.totalSold }));
  const eligible = s.projectCount > 0 && s.units >= WAREHOUSE.minimumUnits && s.money >= WAREHOUSE.price;
  return <Sheet title={bench ? 'Canal freight bench' : 'Canal warehouse'} kicker="Old Industrial Ward" accent="bg-jade" test="modal-warehouse">
    {bench ? <>
      <p>The barge calls once each day. Put your two oldest batches aboard for their market value and a {WAREHOUSE.dispatchFee} simSOL handling fee.</p>
      <p className="text-sm my-3">{s.batches} unpacked batches in your bag.</p>
      <button className="chunk bg-butter px-4 py-2" data-testid="dispatch-freight" disabled={s.lastDispatchDay === s.day || s.batches < 2}
        onClick={() => { if (act(() => game.dispatchFreight())) sfx.coin(); }}>{s.lastDispatchDay === s.day ? 'Next barge tomorrow' : 'Load two batches'}</button>
    </> : <>
      <p>A worn loading ticket hangs from the shutter. The canal co-op rents this bay to growers who already supply the neighborhood.</p>
      <ul className="my-3 text-sm list-disc pl-5"><li>Finish one rooftop project · {s.projectCount ? 'signed' : 'pending'}</li>
        <li>Trade {WAREHOUSE.minimumUnits} harvest units · {s.units} recorded</li><li>Lease deposit · {WAREHOUSE.price} simSOL</li></ul>
      <button className="chunk bg-butter px-4 py-2" data-testid="lease-warehouse" disabled={s.leased || !eligible}
        onClick={() => { if (act(() => game.leaseWarehouse())) sfx.upgrade(); }}>{s.leased ? 'Leased · use the bench inside' : 'Sign the lease · 90 simSOL'}</button>
    </>}
  </Sheet>;
}

function Freight({ shop }: { shop?: ShopId }) {
  const hasCart = useG(s => s.projects.includes('cart'));
  const crate = useG(s => s.crate);
  const batch = useG(s => s.harvest[0]);
  const deliveries = useG(s => s.deliveries);
  if (!hasCart) return null;
  const stop = DELIVERY_STOPS[deliveries % DELIVERY_STOPS.length];
  if (shop && shop !== stop.shop) return null;
  const ready = shop ? !!crate : !crate && !!batch;
  return <section className="mt-3 rounded-xl border border-ink/30 p-3">
    <h3 className="font-display text-xl">{stop.name} order</h3>
    <p className="my-2 text-sm">{stop.note} {crate ? `Your crate holds ${crate.units} units of ${seedName(crate.strain)}.`
      : 'Pack one harvested batch at the cart beside your roof stairs.'}</p>
    <p className="text-sm mb-3">Market value + 5 simSOL delivery fee · {deliveries} completed</p>
    <button disabled={!ready} className="chunk bg-butter px-4 py-2" data-testid={shop ? 'deliver-crate' : 'pack-crate'}
      onClick={() => { if (act(() => shop ? game.deliverCrate(shop) : game.packCrate())) sfx.coin(); }}>
      {shop ? 'Hand over crate' : crate ? 'Crate in transit' : 'Pack oldest batch'}
    </button>
  </section>;
}

function Exchange() {
  const harvest = useG(s => s.harvest);
  const totalSold = useG(s => s.totalSold);
  const total = harvest.reduce((a, h) => a + harvestValue(h), 0);
  return (
    <>
      <Wallet />
      {harvest.length === 0 ? (
        <div className="rounded-2xl border-[2.5px] border-dashed border-ink/40 p-6 text-center">
          <Leaf className="w-10 h-10 mx-auto text-jade" />
          <p className="font-display text-xl mt-2">Nothing to trade yet</p>
          <p className="text-sm font-bold text-muted-foreground">Harvest a fully grown bed on your rooftop, then come back.</p>
        </div>
      ) : (
        <div className="grid gap-2">
          {harvest.map(h => (
            <div key={h.id} className="flex items-center gap-3 rounded-xl border-[2.5px] border-ink bg-white/60 px-3 py-2" data-testid={`row-harvest-${h.id}`}>
              <span className="w-6 h-6 rounded-full border-2 border-ink" style={{ background: SEEDS.find(s => s.id === h.strain)?.color }} />
              <span className="font-display flex-1">{seedName(h.strain)}</span>
              <span className="text-xs font-bold">Q{h.quality}</span>
              <span className="font-mono text-sm">{h.units} $POTIFY units</span>
              <span className="font-bold text-sm"><Sim v={harvestValue(h)} /></span>
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3 mt-4">
        <button className="chunk bg-butter px-6 py-3 text-lg" disabled={!harvest.length} data-testid="button-sell-all"
          onClick={() => { if (act(() => game.sellAll())) { sfx.coin(); fx.emit(player.x, player.z, '#fbd255', 26, 1.6); } }}>
          Sell all for {total.toFixed(2)} simSOL
        </button>
        <span className="text-xs font-bold text-muted-foreground">Lifetime traded: {totalSold} harvest units</span>
      </div>
      <RoofWorks />
      <p className="text-xs font-bold text-muted-foreground mt-3">$POTIFY units are a fictional inventory measure, not tokens and not a real-world quantity. simSOL has no real value and cannot be withdrawn.</p>
    </>
  );
}

function Lab() {
  const harvest = useG(s => s.harvest);
  return (
    <>
      <p className="font-display text-lg">Quality readout</p>
      {harvest.length ? (
        <div className="grid gap-2 mt-2">
          {harvest.map(h => (
            <div key={h.id} className="rounded-xl border-[2.5px] border-ink bg-white/60 p-2.5">
              <div className="flex justify-between font-bold text-sm"><span>{seedName(h.strain)} batch</span><span>Quality tier {h.quality}</span></div>
              <div className="flex gap-1 mt-1.5">{[1, 2, 3].map(i => <span key={i} className={`h-2 flex-1 rounded-full ${i <= h.quality ? 'bg-jade' : 'bg-ink/15'}`} />)}</div>
            </div>
          ))}
        </div>
      ) : <p className="text-sm font-bold text-muted-foreground mt-1">Bring a harvest by and the lab will grade it. Healthy, nourished beds grade higher.</p>}
      <div className="grid sm:grid-cols-3 gap-2 mt-4">
        {SEEDS.map(s => (
          <div key={s.id} className="rounded-xl border-[2.5px] border-ink p-2.5" style={{ background: `${s.color}55` }}>
            <p className="font-display">{s.name}</p>
            <p className="text-xs font-bold">{s.description}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl border-[2.5px] border-dashed border-ink/50 p-3 flex items-center gap-3">
        <Lock className="w-5 h-5 shrink-0" />
        <p className="text-sm font-bold"><span className="text-coral font-black">FUTURE:</span> genetics and cross-breeding. Not in this build.</p>
      </div>
    </>
  );
}

function Cafe() {
  const music = useG(s => s.settings.music);
  const muted = useG(s => s.settings.muted);
  const onAir = music && !muted;
  return (
    <>
      <div className="rounded-2xl border-[2.5px] border-ink bg-ink text-cream p-4 flex items-center gap-4">
        <div className="flex items-end gap-1 h-10">
          {[0, 1, 2, 3, 4].map(i => <span key={i} className="w-2 bg-butter rounded-sm origin-bottom" style={{ height: '100%', animation: onAir ? `bars ${0.6 + i * 0.13}s ease-in-out infinite` : undefined, transform: onAir ? undefined : 'scaleY(.2)' }} />)}
        </div>
        <div className="flex-1">
          <p className="text-xs font-black uppercase tracking-widest text-butter">{onAir ? 'On the speakers · POTIFY' : 'Radio off · POTIFY'}</p>
          <p className="font-display text-xl">{RECORD_TITLE}</p>
        </div>
      </div>
      <button className="chunk w-full mt-3 bg-butter py-3" data-testid="button-cafe-music" onClick={() => { game.setSettings(onAir ? { music: false } : { music: true, muted: false }); sfx.click(); }}>
        {onAir ? 'Turn the house radio off' : 'Ask Jun to start the radio'}
      </button>
      <p className="text-sm font-bold text-muted-foreground mt-3">Jun is usually behind the counter from 8 AM to 3 PM, then at the fountain until evening.</p>
    </>
  );
}

/* ---------------- Talk ---------------- */
function Talk({ npc, line }: { npc: NpcId; line: string }) {
  const def = NPCS[npc];
  const f = useG(s => s.friendship[npc] ?? 0);
  const obj = useG(s => objective(s));
  const { story, sold } = useG(s => ({ story: s.story, sold: s.quest.sold }));
  const [reply, setReply] = useState<string>();
  const firstJob = useG(s => PROJECTS[s.projects[0]]);
  const choices = storyChoices(story, npc, sold);
  const dialogue = reply ?? storyLine(story, npc, sold) ?? line;
  const hearts = Math.min(5, Math.floor(f / 1));
  return (
    <Sheet title={def.name} kicker={def.role} accent="bg-butter" test="modal-talk">
      <div className="flex gap-4">
        <div className="shrink-0"><AvatarFigure shirt={def.shirt} skin={def.skin} size={76} variant={npc} /></div>
        <div className="flex-1">
          <div className="relative rounded-2xl border-[2.5px] border-ink bg-white/70 p-3 font-bold leading-relaxed" data-testid="text-dialogue" aria-live="polite">
            {dialogue || `${def.name} smiles and waves.`}
          </div>
          <div className="flex items-center gap-1 mt-3" data-testid="text-friendship">
            {Array.from({ length: 5 }).map((_, i) => <Heart key={i} className={`w-5 h-5 ${i < hearts ? 'fill-coral text-ink' : 'text-ink/30'}`} />)}
            <span className="text-xs font-black ml-2 text-muted-foreground">Friendship {f}</span>
          </div>
        </div>
      </div>
      {choices.length > 0 && (
        <div className="mt-4 grid gap-2">
          {choices.map(choice => (
            <button key={choice.id} className="chunk bg-cream px-3 py-2 text-left" data-testid={`story-${choice.id}`}
              onClick={() => {
                const change = game.chooseStoryReply(npc, choice.id);
                if (!change) return;
                setReply(change.reply);
                toast(change.message);
                sfx.talk();
              }}>
              {choice.label}
            </button>
          ))}
        </div>
      )}
      {firstJob?.neighbor === npc && (
        <button className="chunk bg-cream w-full py-2 mt-3" data-testid="ask-first-job"
          onClick={() => setReply(firstJob.followUp)}>Ask about the first work slip</button>
      )}
      {npc === 'mira' && story.filed && (
        <button className="chunk bg-jade text-cream w-full py-2 mt-4" onClick={() => openModal({ type: 'story-page', page: 'filed' })}>
          Read A Missing Season
        </button>
      )}
      <div className="mt-4 rounded-xl bg-muted p-3 text-sm font-bold">
        <span className="text-jade font-black uppercase text-xs tracking-wider">Tip</span>
        <p>{npc === 'mira' ? `Next for you: ${obj.title}. ${obj.description}` : npc === 'moss' ? 'Soil bags cost a little but a nourished bed stays healthy longer.' : 'Green Exchange buys harvests. Higher quality, better simSOL.'}</p>
      </div>
      <p className="text-xs font-bold text-muted-foreground mt-3">Friendship grows once per day when you stop by to chat.</p>
      <button className="chunk w-full bg-tangerine text-cream py-3 mt-3" onClick={() => closeModal()} data-testid="button-bye">See you around</button>
    </Sheet>
  );
}

function FieldNotes() {
  const { story, sold } = useG(s => ({ story: s.story, sold: s.quest.sold }));
  const ids = Object.keys(SIDE_TASKS) as SideTask[];
  const pages: StoryPage[] = [];
  if (story.leaseRead) pages.push('lease');
  pages.push(...ids.filter(id => story.tasks[id] === 'found' || story.tasks[id] === 'complete'));
  if (story.filed) pages.push('filed');
  const jobs = ids.filter(id => story.tasks[id] !== 'available');
  return (
    <Sheet title="Field notes" kicker="Canopy Quarter" accent="bg-jade" test="modal-field-notes">
      <div className="rounded-2xl border-[2.5px] border-ink bg-butter/40 p-4">
        <p className="font-display text-xl">The Lease</p>
        <p className="mt-1 text-sm font-bold">{storyObjective(story, sold)}</p>
      </div>
      {jobs.length > 0 && (
        <>
          <h3 className="font-display text-lg mt-4 mb-2">Neighborhood jobs</h3>
          <ul className="grid gap-2">
            {jobs.map(id => {
              const task = SIDE_TASKS[id];
              const stage = story.tasks[id];
              const detail = stage === 'complete' ? `Complete · ${task.reward}` :
                stage === 'found' ? `Share what you found with ${task.resident}.` : task.objective;
              return <li key={id} className="rounded-xl bg-muted px-3 py-2"><p className="font-black">{task.title}</p><p className="text-sm">{detail}</p></li>;
            })}
          </ul>
        </>
      )}
      {pages.length > 0 && (
        <>
          <h3 className="font-display text-lg mt-4 mb-2">Collected clues</h3>
          <div className="grid gap-2">
            {pages.map(page => (
              <button key={page} className="chunk bg-cream px-3 py-2 text-left flex items-center gap-2"
                onClick={() => openModal({ type: 'story-page', page, fromNotes: true })}>
                <BookOpen className="w-4 h-4 text-jade shrink-0" aria-hidden="true" />{STORY_PAGES[page].title}
              </button>
            ))}
          </div>
        </>
      )}
      <button className="chunk bg-jade text-cream w-full py-2 mt-4" onClick={() => openModal({ type: 'map' })}>Find a neighbor on the map</button>
    </Sheet>
  );
}

function StoryPagePanel({ page, fromNotes }: { page: StoryPage; fromNotes?: boolean }) {
  const entry = STORY_PAGES[page];
  const lead = useG(s => s.story.lead);
  return (
    <Sheet title={entry.title} accent="bg-[#5c6b48]" test={`modal-story-${page}`}>
      <div className="rounded-xl border-[2.5px] border-[#75604c] bg-[#f7eacf] px-4 py-3 text-base leading-relaxed text-[#3b2f25]">
        {entry.text.map(line => <p className="my-2" key={line}>{line}</p>)}
        {page === 'filed' && lead && <p className="my-2 border-t border-[#75604c]/40 pt-2">{FILED_NOTES[lead]}</p>}
      </div>
      <button className="chunk bg-cream w-full py-2 mt-4" onClick={() => openModal({ type: 'field-notes' })}>
        {fromNotes ? 'Back to field notes' : 'Open field notes'}
      </button>
    </Sheet>
  );
}

/* ---------------- Inventory ---------------- */
function Inventory() {
  const s = useG(st => ({ money: st.money, seeds: st.seeds, supplies: st.supplies, harvest: st.harvest, upgrades: st.upgrades, name: st.name, shirt: st.shirt, skin: st.skin }));
  return (
    <Sheet title="Your bag" kicker={s.name} wide test="modal-inventory">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <div className="rounded-2xl border-[2.5px] border-ink bg-butter/50 p-3">
            <p className="text-xs font-black uppercase tracking-wider">Wallet</p>
            <p className="font-display text-3xl"><Sim v={s.money} /></p>
            <p className="text-[11px] font-bold text-muted-foreground">simSOL is simulated money with no real value.</p>
          </div>
          <p className="font-display text-lg mt-4">Seed packets</p>
          <div className="grid grid-cols-3 gap-2 mt-1">
            {SEEDS.map(x => (
              <div key={x.id} className="rounded-xl border-[2.5px] border-ink p-2 text-center" style={{ background: `${x.color}66` }} data-testid={`inv-seed-${x.id}`}>
                <p className="font-display leading-tight">{x.name}</p>
                <p className="font-mono text-xl">x{s.seeds[x.id] ?? 0}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-xl border-[2.5px] border-ink p-2.5 flex items-center gap-2 bg-[#e6c49a]/50">
            <Package className="w-5 h-5" /><span className="font-bold flex-1">Soil bags</span><span className="font-mono text-lg">x{s.supplies}</span>
          </div>
        </div>
        <div>
          <p className="font-display text-lg">Harvest</p>
          {s.harvest.length ? s.harvest.map(h => (
            <div key={h.id} className="flex items-center gap-2 rounded-xl border-[2.5px] border-ink bg-white/60 px-3 py-2 mt-1.5">
              <span className="w-5 h-5 rounded-full border-2 border-ink" style={{ background: SEEDS.find(x => x.id === h.strain)?.color }} />
              <span className="font-bold flex-1">{seedName(h.strain)} · Q{h.quality}</span>
              <span className="font-mono text-sm">{h.units} $POTIFY units</span>
            </div>
          )) : <p className="text-sm font-bold text-muted-foreground mt-1">No harvest yet.</p>}
          <p className="text-[11px] font-bold text-muted-foreground mt-2">$POTIFY units are a fictional inventory measure, not actual tokens and not a real-world quantity.</p>
          <p className="font-display text-lg mt-4">Upgrades installed</p>
          <div className="flex flex-wrap gap-2 mt-1">
            {UPGRADES.map(u => (
              <span key={u.id} className={`chip px-3 py-1 text-xs font-black ${s.upgrades.includes(u.id) ? '!bg-jade text-cream' : 'opacity-50'}`}>{u.name}</span>
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  );
}

/* ---------------- Map & objectives ---------------- */
function MapPanel() {
  const bedCount = useG(s => s.plots.length);
  const area = useUI(s => s.area);
  const quest = useG(s => s.quest);
  const obj = useG(s => objective(s));
  const minute = useG(s => Math.floor(s.minute / 30) * 30);
  const day = useG(s => s.day);
  const projectBuilt = useG(s => s.projects.length > 0);
  const steps: [keyof typeof quest | 'project', string][] = [['met', 'Say hello to Mira'], ['bought', 'Buy seeds at Seed & Signal'], ['planted', 'Plant a rooftop bed'], ['watered', 'Water a bed'], ['harvested', 'Harvest a grown plant'], ['sold', 'Sell at Green Exchange'], ['project', 'Commission a roof project'], ['upgraded', 'Buy a Rootworks upgrade']];
  const px = player.x, pz = player.z;
  return (
    <Sheet title="Map & goals" kicker="Canopy House and the streets below" wide accent="bg-jade" test="modal-map">
      {area==='tower' && <TowerDirectory/>}
      <houseWeek.rooms.Directory />
      <houseWeek.Directory />
      <EssenceGoal />
      <div className="grid md:grid-cols-[1.4fr_1fr] gap-4">
        <div className="grid grid-cols-2 gap-3">
          <MapCard title="Rooftop" here={area === 'roof'}>
            <svg viewBox="-13 -11 26 24" className="w-full">
              <rect x="-12.5" y="-10.5" width="25" height="23" rx="1.5" fill="#f3b38b" stroke="#13293a" strokeWidth=".4" />
              <rect x="-11" y="-9" width="8" height="7" fill="#fbd255" stroke="#13293a" strokeWidth=".3" />
              <text x="-7" y="-5" fontSize="1.4" textAnchor="middle" fontWeight="900">LODGE</text>
              <rect x="3" y="-9" width="8" height="7" fill="#bfeff0" stroke="#13293a" strokeWidth=".3" />
              <text x="7" y="-5" fontSize="1.2" textAnchor="middle" fontWeight="900">GLASS</text>
              {BEDS.slice(0, bedCount).map(b => <rect key={b.index} x={b.x - 1.3} y={b.z - 0.8} width="2.6" height="1.6" fill="#f2703f" stroke="#13293a" strokeWidth=".25" />)}
              <rect x="8.6" y="8.2" width="3.2" height="3.6" fill="#1f9e89" stroke="#13293a" strokeWidth=".3" />
              <text x="10.2" y="10.4" fontSize="1" textAnchor="middle" fill="#fff" fontWeight="900">STAIRS</text>
              {area === 'roof' && <circle cx={px} cy={pz} r=".8" fill="#ef6f7c" stroke="#13293a" strokeWidth=".3" />}
            </svg>
          </MapCard>
          <MapCard title="Canopy Quarter" here={area === 'town'}>
            <svg viewBox="61 -17 56 34" className="w-full">
              <rect x="62" y="-16" width="54" height="30" rx="1.5" fill="#f6d9b2" stroke="#13293a" strokeWidth=".4" />
              {Object.entries(SHOPS).map(([id, s]) => (
                <g key={id}>
                  <rect x={s.x - s.w / 2} y={s.z - s.d / 2} width={s.w} height={s.d} fill={s.color} stroke="#13293a" strokeWidth=".3" />
                  <text x={s.x} y={s.z + 0.5} fontSize="1.25" textAnchor="middle" fontWeight="900">{s.name.split(' ')[0]}</text>
                </g>
              ))}
              <circle cx="80" cy="0" r="2.2" fill="#8fd6e2" stroke="#13293a" strokeWidth=".3" />
              <rect x="76" y="14.4" width="8" height="2" fill="#fff1d6" stroke="#13293a" strokeWidth=".3" />
              <text x="80" y="15.8" fontSize="1.1" textAnchor="middle" fontWeight="900">LODGE</text>
              <rect x="102" y="-11" width="12" height="9" fill="#97664e" stroke="#463d35" strokeWidth=".3" />
              <text x="108" y="-6" fontSize="1.7" textAnchor="middle" fill="white">WAREHOUSE</text>
              {area === 'town' && <circle cx={px} cy={pz} r=".9" fill="#ef6f7c" stroke="#13293a" strokeWidth=".3" />}
            </svg>
          </MapCard>
          <div className="col-span-2 rounded-xl bg-muted p-3 text-xs font-bold">
            <p className="font-black uppercase tracking-wider mb-1">Neighbors right now</p>
            {(Object.keys(NPCS) as NpcId[]).map(id => <p key={id}>{NPCS[id].name}: {npcSchedule(id, minute, day, quest.met).place}</p>)}
          </div>
        </div>
        <div>
          <div className="rounded-2xl border-[2.5px] border-ink bg-butter/50 p-3">
            <p className="text-xs font-black uppercase tracking-wider text-jade">Current goal</p>
            <p className="font-display text-xl">{obj.title}</p>
            <p className="text-sm font-bold">{obj.description}</p>
          </div>
          <ul className="mt-3 grid gap-1.5">
            {steps.map(([k, label]) => (
              <li key={k} className="flex items-center gap-2 font-bold text-sm" data-testid={`goal-${k}`}>
                <span className={`w-5 h-5 rounded-md border-2 border-ink ${(k === 'project' ? projectBuilt : quest[k]) ? 'bg-jade' : 'bg-white/60'}`} />
                <span className={(k === 'project' ? projectBuilt : quest[k]) ? 'line-through text-muted-foreground' : ''}>{label}</span>
              </li>
            ))}
          </ul>
          <button className="chunk bg-cream w-full px-3 py-2 mt-4 flex items-center justify-center gap-2" onClick={() => openModal({ type: 'field-notes' })}>
            <BookOpen className="w-4 h-4 text-jade" aria-hidden="true" />Field notes
          </button>
        </div>
      </div>
    </Sheet>
  );
}
function MapCard({ title, here, children }: { title: string; here: boolean; children: React.ReactNode }) {
  return (
    <div className={`rounded-2xl border-[2.5px] border-ink p-2 ${here ? 'bg-butter/40' : 'bg-white/50'}`}>
      <p className="font-display text-sm flex justify-between">{title}{here && <span className="text-coral text-xs">YOU</span>}</p>
      {children}
    </div>
  );
}

/* ---------------- Calendar ---------------- */
function Calendar() {
  const s = useG(st => ({ day: st.day, minute: Math.floor(st.minute / 10) * 10, plots: st.plots, harvest: st.harvest.length, friendship: st.friendship, lastTalkDay: st.lastTalkDay, met: st.quest.met }));
  const planted = s.plots.filter(p => p.strain);
  const watered = planted.filter(p => p.water >= 45).length;
  const fed = planted.filter(p => p.fed).length;
  const ready = planted.filter(p => p.growth >= 100).length;
  const date = houseDate(s.day);
  const weekStart = Math.floor((s.day - 1) / 7) * 7 + 1;
  const names = ['Sprout', 'Mist', 'Root', 'Bloom', 'Market', 'Signal', 'Hush'];
  const routine = [
    { done: planted.length === s.plots.length, text: `Fill your beds (${planted.length}/${s.plots.length} planted)` },
    { done: planted.length > 0 && watered === planted.length, text: `Keep soil damp (${watered}/${planted.length} hydrated)` },
    { done: planted.length > 0 && fed === planted.length, text: `Nourish with soil (${fed}/${planted.length})` },
    { done: ready === 0, text: ready ? `${ready} bed(s) ready to harvest` : 'Nothing waiting to harvest' },
    { done: s.harvest === 0, text: s.harvest ? `Sell ${s.harvest} batch(es) at Green Exchange` : 'Market run: nothing to sell' },
    ...(Object.keys(NPCS) as NpcId[]).map(id => ({ done: s.lastTalkDay[id] === s.day, text: `Chat with ${NPCS[id].name}` })),
  ];
  return (
    <Sheet title={`Day ${s.day}`} kicker={`${formatTime(s.minute)} · 8-minute days`} accent="bg-aqua" test="modal-calendar">
      <p className="mb-3 font-display text-xl">{date.season} {date.date} · Year {date.year}</p>
      <p className="mb-3">{date.festival.title} · {date.season} 4–6 · Level {date.festival.floor}{date.active ? " · Happening today" : ""}. Neighbors gather {date.index===1?"6–10 AM":"10 AM–2 PM"}.</p>
      <div className="grid grid-cols-7 gap-1.5">
        {names.map((n, i) => {
          const d = weekStart + i;
          const cur = d === s.day;
          return (
            <div key={n} className={`rounded-xl border-[2.5px] border-ink text-center py-2 ${cur ? 'bg-tangerine text-cream' : d < s.day ? 'bg-ink/10' : 'bg-white/60'}`}>
              <p className="text-[9px] font-black uppercase">{n}</p>
              <p className="font-display text-xl">{d}</p>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-sm">Outdoor beds grow fastest in summer and slow down in winter. The glasshouse extension keeps a steady pace all year.</p>
      <p className="font-display text-lg mt-4">Today’s routine</p>
      <ul className="grid gap-1.5 mt-1">
        {routine.map((r, i) => (
          <li key={i} className="flex items-center gap-2 text-sm font-bold">
            <span className={`w-5 h-5 rounded-md border-2 border-ink ${r.done ? 'bg-jade' : 'bg-white/60'}`} />{r.text}
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-xl bg-muted p-3 text-sm font-bold flex items-center gap-3">
        <Moon className="w-5 h-5 shrink-0" />
        Sleep in your apartment bed to skip to a fresh morning. Plants keep growing overnight.
      </div>
    </Sheet>
  );
}

/* ---------------- Avatar ---------------- */
function AvatarPanel() {
  const cur = useG(s => ({ name: s.name, shirt: s.shirt, skin: s.skin, hairStyle: s.hairStyle, wearsCap: s.wearsCap }));
  const [name, setName] = useState(cur.name);
  const [look, setLook] = useState(() => readHeadLook(cur));
  const [shirt, setShirt] = useState(cur.shirt);
  const [skin, setSkin] = useState(cur.skin);
  return (
    <Sheet title="Wardrobe" kicker="Change your look anytime" accent="bg-coral" test="modal-avatar">
      <ResidentView look={look} shirt={shirt} skin={skin} />
      <HairOptions look={look} onChange={setLook} />
      <div className="flex gap-4 items-center mt-3">
        <div className="flex-1">
          <label className="font-display" htmlFor="avatar-name">Name</label>
          <input id="avatar-name" value={name} maxLength={20} onChange={e => setName(e.target.value)} data-testid="input-avatar-name"
            className="w-full mt-1 rounded-xl border-[2.5px] border-ink bg-white/70 px-3 py-2 font-bold outline-none focus:ring-4 ring-butter" />
        </div>
      </div>
      <p className="font-display mt-4">Shirt</p>
      <Swatches colors={SHIRTS} value={shirt} onChange={setShirt} test="av-shirt" />
      <p className="font-display mt-3">Skin tone</p>
      <Swatches colors={SKINS} value={skin} onChange={setSkin} test="av-skin" />
      <button className="chunk w-full bg-tangerine text-cream py-3 mt-5" data-testid="button-save-avatar"
        onClick={() => { if (act(() => game.customize({ name: name.trim() || cur.name, shirt, skin, ...look }))) { sfx.upgrade(); closeModal(); } }}>Save look</button>
    </Sheet>
  );
}

/* ---------------- Settings ---------------- */
function Toggle({ on, onClick, label, test }: { on: boolean; onClick: () => void; label: string; test: string }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => { sfx.click(); onClick(); }}
      className="flex items-center justify-between w-full min-h-11 py-2" data-testid={test}>
      <span className="font-bold">{label}</span>
      <span className={`w-14 h-8 rounded-full border-[2.5px] border-ink p-0.5 transition-colors ${on ? 'bg-jade' : 'bg-ink/15'}`}>
        <span className={`block w-6 h-6 rounded-full bg-cream border-2 border-ink transition-transform ${on ? 'translate-x-6' : ''}`} />
      </span>
    </button>
  );
}

function SettingsPanel() {
  const frames = lastFrameReport();
  const st = useG(s => s.settings);
  const saveError = useG(s => s.saveError);
  const savedAt = useG(s => s.savedAt);
  const [confirm, setConfirm] = useState(false);
  const [resetError, setResetError] = useState('');
  const [soundCheck, setSoundCheck] = useState('');
  return (
    <Sheet title="Settings" kicker="Sound, camera, graphics, save" accent="bg-jade" test="modal-settings">
      <Toggle on={!st.muted} onClick={() => game.setSettings({ muted: !st.muted })} label="Sound effects and audio" test="toggle-sound" />
      <button type="button" className="chunk bg-cream my-2 min-h-11 px-4 disabled:opacity-50" disabled={st.muted}
        onClick={() => {
          setSoundCheck('Starting the workbench clip…');
          void testSoundEffects().then(ok => setSoundCheck(ok ? 'The workbench clip started.' : 'Tap again to retry the workbench clip.'));
        }}>Test sound effects</button>
      {soundCheck && <p className="text-sm" role="status">{soundCheck}</p>}
      <Toggle on={st.music} onClick={() => game.setSettings({ music: !st.music })} label={'POTIFY radio · ' + RECORD_TITLE} test="toggle-music" />
      <p className="mt-3 text-sm">Drag the scene to look around. Movement follows the direction you face.</p>
      <p className="font-bold mt-3">Camera <span className="text-xs text-muted-foreground">(<Kbd>Q</Kbd> closer, <Kbd>R</Kbd> higher)</span></p>
      <div className="grid grid-cols-4 gap-2 mt-1.5">
        {CAMERA_ORDER.map(i => (
          <button key={i} onClick={() => { game.setSettings({ camera: i }); sfx.click(); }} data-testid={`button-camera-${i}`}
            className={`chunk py-2 text-sm ${Math.round(st.camera) === i ? 'bg-butter' : 'bg-cream'}`}>{CAMERA_PRESETS[i].name}</button>
        ))}
      </div>
      <p className="font-bold mt-4">Graphics</p>
      <div className="grid grid-cols-2 gap-2 mt-1.5">
        {(['low', 'high'] as const).map(q => (
          <button key={q} onClick={() => { game.setSettings({ quality: q }); sfx.click(); }} data-testid={`button-quality-${q}`}
            className={`chunk py-2 text-sm ${st.quality === q ? 'bg-butter' : 'bg-cream'}`}>{q === 'low' ? 'Light (battery saver)' : 'Full detail'}</button>
        ))}
      </div>
      <p data-testid="play-performance" className="mt-2 text-xs text-muted-foreground">
        {frames ? `Last play sample · ${frames.place} · ${frames.fps.toFixed(1)} FPS · 95% of frames within ${Math.ceil(frames.p95)} ms`
          : 'Walk for a few seconds to measure gameplay performance here.'}
      </p>
      <div className="mt-5 rounded-xl bg-muted p-3">
        <p className="text-sm font-bold">{saveError ? <span role="alert" className="text-coral">{saveError}</span> : savedAt ? `Last saved ${new Date(savedAt).toLocaleTimeString()}` : 'Not saved yet.'}</p>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <button className="chunk bg-cream py-2 flex items-center justify-center gap-2" data-testid="button-save" onClick={() => act(() => game.save())}><Save className="w-4 h-4" /> Save now</button>
          {!confirm ? (
            <button className="chunk bg-coral text-cream py-2" onClick={() => setConfirm(true)} data-testid="button-reset">Reset save</button>
          ) : (
            <button className="chunk bg-destructive text-cream py-2" data-testid="button-confirm-reset-settings"
              onClick={() => { const result = resetResident(); if (!result.ok) setResetError(result.message); }}>Really erase?</button>
          )}
        </div>
        {resetError && <p role="alert" className="mt-3 font-bold">{resetError}</p>}
      </div>
    </Sheet>
  );
}

/* ---------------- Roadmap ---------------- */
const FUTURE = [
  ['Seasons', 'Weather and seasonal cultivars changing the rooftop rhythm.'],
  ['Genetics', 'Cross-breeding fictional cultivars at Petri & Pistil Lab.'],
  ['Routines', 'Automations and daily schedules for your beds.'],
  ['Decorating', 'Furnish Home 7B and dress up the roof.'],
  ['Community', 'More gatherings, shared gardens and neighbor quests.'],
  ['More districts', 'New neighborhoods beyond the Canopy Quarter and the canal warehouse.'],
  ['Read-only wallet profiles', 'Optional, display-only profile badges. No transfers, no on-chain actions.'],
];
function Roadmap() {
  return (
    <Sheet title="Roadmap" kicker="What might come later" accent="bg-butter" test="modal-roadmap">
      <p className="font-bold text-muted-foreground mb-3">These are ideas for future updates. Canopy House is a single-player game with fictional simSOL.</p>
      <div className="grid gap-2">
        {FUTURE.map(([t, d]) => (
          <div key={t} className="rounded-xl border-[2.5px] border-dashed border-ink/60 p-3 flex gap-3 items-start opacity-90">
            <span className="text-[10px] font-black bg-ink text-butter px-2 py-1 rounded-md shrink-0">FUTURE</span>
            <div><p className="font-display text-lg leading-tight">{t}</p><p className="text-sm font-bold text-muted-foreground">{d}</p></div>
          </div>
        ))}
      </div>
    </Sheet>
  );
}

/* ---------------- Pause & sleep ---------------- */
function Pause() {
  const visible = useHudVisible();
  const items: [string, () => void, string][] = [
    ['Resume', () => closeModal(), 'Esc'],
    [visible ? 'Hide overlays' : 'Show overlays', () => { game.setSettings({ showHud: !visible }); closeModal(); }, ''],
    ['Field notes', () => openModal({ type: 'field-notes' }), ''],
    ['Bag', () => openModal({ type: 'inventory' }), 'I'],
    ['Map & goals', () => openModal({ type: 'map' }), 'M'],
    ['Daily calendar', () => openModal({ type: 'calendar' }), 'L'],
    ['Wardrobe', () => openModal({ type: 'avatar' }), 'C'],
    ['Settings', () => openModal({ type: 'settings' }), 'O'],
    ['Roadmap', () => openModal({ type: 'roadmap' }), ''],
    ['Save game', () => act(() => game.save()), ''],
    ['City Devlog', () => { game.save(); window.location.assign(devlogUrl); }, ''],
    ['Title screen', () => { game.save(); ui.set({ modal: null, inGame: false }); }, ''],
  ];
  return (
    <Sheet title="Paused" kicker="The clock stops while menus are open" test="modal-pause">
      <PauseGuideCard />
      <div className="grid gap-2">
        {items.map(([l, fn, k], i) => (
          <button key={l} onClick={fn} className={`chunk py-3 px-4 flex items-center justify-between ${i === 0 ? 'bg-tangerine text-cream' : 'bg-cream'}`} data-testid={`button-pause-${l.toLowerCase().replace(/\W+/g, '-')}`}>
            <span className="font-display text-lg">{l}</span>{k && <Kbd>{k}</Kbd>}
          </button>
        ))}
      </div>
      <p className="text-xs font-bold text-muted-foreground mt-4">Controls: WASD or arrows to walk, Shift to jog, E / Enter / Space to interact, Q / R camera, N mute.</p>
    </Sheet>
  );
}

function SleepPanel() {
  const minute = useG(s => s.minute);
  return (
    <Sheet title="Turn in for the night?" kicker={`It is ${formatTime(minute)}`} accent="bg-[#21406a]" test="modal-sleep">
      <p className="font-bold">You will wake at a fresh morning. Planted beds keep growing overnight, so water them before bed.</p>
      <div className="grid grid-cols-2 gap-3 mt-5">
        <button className="chunk bg-cream py-3" onClick={() => closeModal()}>Stay up</button>
        <button className="chunk bg-[#21406a] text-cream py-3 flex items-center justify-center gap-2" onClick={doSleep} data-testid="button-sleep"><Moon className="w-4 h-4" /> Sleep</button>
      </div>
    </Sheet>
  );
}
