// Times are departure times in the house clock. Home and offsite hide the actor
// only after the trip finishes. Each housemate has a separate row.
const entry = (name, unit, work, day, options = {}) => ({ name, unit, work, day, ...options });
export const residents = [
  entry('Bram Okafor','2A','Retired ferryman',[
    ['05:05','pier','Counting the first ferries'],['07:45','kitchen','Breakfast with Pippa'],['09:10','home','Mending a folding chair'],['15:35','lobby','Waiting for Pippa'],['17:05','home','Putting the kettle on']],{weekend:[['05:05','pier','Counting the first ferry alone'],['08:30','sky','Watching Pippa draw the boats'],['11:20','kitchen','Comparing the week’s tally with Pippa'],['15:15','home','Mending the folding chairs']]}),
  entry('Pippa Okafor','2A','Student and ferry counter',[
    ['05:05','pier','Keeping the ferry tally with Grandad'],['07:45','kitchen','Breakfast before class'],['08:15','off','At school across the canal'],['15:32','lobby','Meeting Grandad'],['16:15','home','Copying boats into the tally book']],{weekend:[['08:35','sky','Sketching boats from above'],['11:25','kitchen','Bringing Grandad her tally'],['14:10','home','Folding paper ferries']]}),
  entry('Clara Vance','5B','Green Exchange bookkeeper',[
    ['06:40','office','Sorting carbon copies'],['08:25','market','Checking the Exchange ledger'],['15:40','office','Filing the day’s receipts'],['18:05','home','Closing her account book']],{rush:0}),
  entry('Solberg “Solly” Lindqvist','8C','Radio and antenna tinkerer',[
    ['00:16','home','Putting the headphones away'],['08:55','home','Winding a copper loop'],['11:25','listening','Listening for station drift'],['14:15','landing','Testing the north sill'],['17:45','quiet','Listening to Canal FM with a hand-roll']]),
  entry('Maren Solis','14A','Canal baker and seed dryer',[
    ['03:55','off','Baking the morning loaves'],['11:35','kitchen','Leaving bread ends for soup'],['13:10','landing','Turning the seed bundles'],['15:20','home','Sleeping before the early bake']]),
  entry('Kaito Mori','17B','Clock and gauge repairer',[
    ['05:50','landing','Listening to the east hinge'],['07:15','archive','Cleaning a gauge'],['12:10','kitchen','Taking his lunch tin downstairs'],['13:05','archive','Testing the escapement'],['17:40','home','Wiping oil from the case']]),
  entry('Dottie Bell','20A','Sky garden tea regular',[
    ['07:50','commons','Choosing two cups'],['09:00','sky','Her first pot by the rail'],['12:20','home','Making sandwiches'],['15:10','sky','Tea with Herb'],['17:50','home','Drying the good cups']]),
  entry('Herb Bell','20A','Sky garden tea regular',[
    ['06:30','kitchen','Warming the stoneware pot'],['08:50','sky','Saving Dottie a place'],['10:25','commons','Putting the spare mugs out'],['14:55','sky','Watching the canal boats with Dottie'],['18:10','home','Bringing the flask home']]),
  entry('Nadia Chen','3B','Night-shift nurse',[
    ['07:10','kitchen','Tea after handover'],['07:48','home','Sleeping after nights'],['17:30','lobby','Waiting for the ward bus'],['18:10','off','On the night ward across town']],{overnight:'On the night ward across town'}),
  entry('Tomasz Kowalski','6B','Bookbinder',[
    ['07:20','off','Sewing signatures at the bindery'],['16:10','landing','Setting a cover out to dry'],['18:25','home','Pressing the spine overnight']],{rush:1}),
  entry('Bea Morales','9A','Window-box grower',[
    ['06:20','sky','Checking the overnight rain'],['08:10','home','Watering the boxes'],['13:20','market','Looking for cracked saucers'],['16:05','home','Potting cuttings with Leo']]),
  entry('Leo Morales','9A','Window-box grower',[
    ['07:30','off','Opening the canal nursery'],['15:15','commons','Dropping off terracotta saucers'],['16:12','home','Potting cuttings with Bea']],{rush:2}),
  entry('Samira Haddad','9B','Canal archivist',[
    ['06:55','pier','Sketching the lock gates'],['08:40','off','Cataloguing canal records'],['16:35','archive','Comparing the day’s drawings'],['19:05','home','Dating the sketches']],{rush:3}),
  entry('Owen Pritchard','9C','Retired boilermaker',[
    ['06:10','chair','In his own chair with tea and the morning paper'],['20:15','home','Folding his paper for tomorrow']]),
  entry('Mei-Ling Zhou','10A','Calligrapher',[
    ['06:45','lobby','Collecting paper parcels'],['08:00','home','Lettering place cards'],['14:10','commons','Laying out labels'],['17:15','home','Washing her brushes']]),
  entry('Gideon Brooks','10B','Locksmith',[
    ['06:12','home','Sleeping after the late call rota'],['13:35','off','Cutting keys at the lock shop'],['21:10','home','Closing the tool roll'],['23:45','quiet','Taking the late call book and a joint outside']],{start:'quiet',tuesday:[['12:30','landing','Sorting Tuesday’s key blanks']]}),
  entry('Harriet Patel','10C','Tailor',[
    ['06:50','off','Opening the alterations counter'],['15:55','home','Pressing hems'],['18:25','kitchen','Sharing the last of the stew'],['19:05','home','Putting away the iron']],{rush:4}),
  entry('June Patel','10C','Tailor',[
    ['08:15','home','Hand-sewing linings'],['12:25','commons','Taking measurements'],['16:15','home','Finishing cuffs']],{friday:[['16:50','lobby','Collecting the Friday mending baskets'],['18:15','home','Pairing slips with the mending']]}),
  entry('Declan Byrne','11A','Ferry deckhand',[
    ['04:40','off','Working the early ferry and the late crossing'],['20:45','home','Leaving his boots on the mat']]),
  entry('Sora Takahashi','13A','Botanical illustrator',[
    ['05:45','quiet','Packing a sketchbook and a little flower for the morning'],['12:12','home','Pressing the morning’s ferns'],['15:45','sky','Drawing the shadows under the leaves'],['18:20','home','Cleaning the nibs']]),
  entry('Mireille Laurent','13B','Violinist',[
    ['08:45','off','Rehearsing with the canal players'],['15:35','home','Rosining her bow for four o’clock scales'],['18:25','listening','Listening to the evening broadcast'],['20:35','home','Putting the violin away']],{rush:5}),
  entry('Caleb Mercer','13C','Apiary hand',[
    ['05:35','off','Checking frames at the canal apiary'],['14:10','market','Collecting the empty honey jars'],['17:35','home','Cleaning the frames']],{rush:6}),
  entry('Ruth Mercer','13C','Honey trader',[
    ['07:40','home','Labelling the honey jars'],['10:10','market','Trading jars at the stall'],['15:30','kitchen','Setting aside honey for the tea'],['18:15','home','Counting the empties']],{rush:7}),
  entry('Yusuf Al-Mansoor','15A','Weather observer',[
    ['05:25','sky','Reading first light on the canal'],['08:15','landing','Chalking the barometer reading'],['12:10','home','Comparing the paper trace'],['19:25','sky','Taking the evening pressure'],['20:20','home','Hanging up the coat']]),
  entry('Freya Lindholm','16A','Weaver',[
    ['06:50','home','Setting the dye pots'],['10:30','commons','Stretching the dyed wool'],['11:45','quiet','Taking a hand-roll and waiting for the wool to dry'],['18:12','home','Winding the cooled skeins']]),
  entry('Dante Moretti','16B','Cobbler',[
    ['06:15','off','Opening the canal shoe shop'],['15:50','home','Finishing the left soles'],['18:45','landing','Setting out repaired shoes after supper'],['19:40','home','Putting the lasts away']],{rush:8}),
  entry('Amina Diallo','16C','Botanist',[
    ['06:35','sky','Sampling gutter water'],['08:20','off','Testing the water at the field lab'],['16:15','commons','Comparing the samples'],['18:40','home','Washing the sample jars']],{rush:9}),
  entry('Walter Finch','19A','Birdwatcher',[
    ['05:15','sky','Counting kestrels on the coping stone'],['07:50','kitchen','Breakfast with his field guide'],['09:30','home','Mending the binocular strap'],['16:30','sky','Counting the evening flight'],['18:35','home','Updating the list']]),
  entry('Joan Finch','19A','Birdwatcher',[
    ['06:05','sky','Joining Walter for the dawn count'],['09:20','off','Walking the towpath transect'],['14:10','home','Labelling birdsong notes'],['17:10','commons','Sharing sightings'],['18:50','home','Putting the kettle on']]),
  entry('Priya Nair','19B','Mapmaker',[
    ['07:05','landing','Measuring the landing'],['09:25','off','Surveying the canal lanes'],['16:20','commons','Spreading out the house atlas'],['18:30','home','Inking the new measurements']],{rush:10}),
  entry('Henrik Solberg','19C','Carpenter',[
    ['06:10','off','Working at the timber yard'],['15:50','home','Planing a replacement rail'],['17:00','landing','Sweeping the shavings'],['18:15','home','Wrapping the plane iron']],{rush:11}),
  entry('Camille Moreau','20B','Perfumer',[
    ['07:35','sky','Checking the lavender'],['09:25','off','Blending at the scent counter'],['16:45','landing','Filling the sachet basket'],['18:05','home','Resting the lavender oil']],{rush:12}),
  entry('Arthur Pendelton','22A','Retired stationmaster',[
    ['06:15','lobby','Setting his watch to the first ferry'],['08:30','chairside','Reading the timetable near Owen'],['11:35','home','Filing old tickets'],['16:25','lobby','Watching the returning shifts'],['18:30','home','Winding the pocket watch']]),
  entry('Zara Osei','22B','Ceramicist',[
    ['05:55','home','Checking the cooled kiln'],['08:35','off','Throwing clay at the pottery'],['15:45','market','Collecting glaze orders'],['18:55','home','Stacking tomorrow’s firing']],{rush:13}),
  entry('Linnea Berg','22C','Seed saver',[
    ['06:40','sky','Checking the drying trays'],['09:45','home','Labelling bean packets'],['14:30','sky','Trading heirloom beans at the bench'],['17:20','commons','Returning the empty envelopes'],['18:45','home','Folding seed paper']]),
  entry('Mateo Silva','23A','Lantern keeper',[
    ['05:40','landing','Checking the last lamps before sunrise'],['08:25','home','Sleeping after the early round'],['15:05','archive','Picking up replacement bulbs'],['17:20','landing','Lighting the odd-floor landings'],['21:15','home','Counting the spare bulbs']]),
  entry('Oona','Visitor','Visiting locksmith',[
    ['09:10','landing','Checking the filed key at the Okafors’ hook'],['10:00','archive','Comparing the old riser lock with Jax’s stock'],['11:40','off','Back at the locksmith’s shop']],{start:'off',visitDays:[1,4],host:'2A'}),
];
export const namesOfDays = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
// These characters already have their own meshes, prompts and quest selectors.
export const regulars = [
  {id:'tessa',name:'Tessa Bloom',unit:'3A',day:'07:00–18:00 night desk on 1; after hours, supper on 4.'},
  {id:'inez',name:'Inez Vale',unit:'6A',day:'06:30–19:30 prints and sets proofs on 6; outside those hours she is home at 6A.'},
  {id:'jax',name:'Jax Quarry',unit:'11B',day:'07:00–18:00 repair archive on 18; after hours, listening room on 12.'},
  {id:'ansel',name:'Ansel Reed',unit:'15C',day:'05:30–20:00 observes weather on 15; outside those hours he is home at 15C.'},
  {id:'rowan',name:'Rowan Pike',unit:'23C',day:'07:00–18:00 sky garden on 24; after hours, kitchen on 4.'},
  {id:'mira',name:'Mira',unit:'Quarter',day:'First meeting on R. Then 06:00–12:00 Seed & Signal, 12:00–18:00 the square, after hours Low Tide.'},
  {id:'moss',name:'Moss',unit:'Quarter',day:'06:00–13:00 Rootworks, 13:00–19:00 Petri & Pistil Lab, after hours the square bench.'},
  {id:'jun',name:'Jun',unit:'Quarter',day:'08:00–15:00 Low Tide, 15:00–20:00 the fountain, after hours Green Exchange.'},
];
export function guestAtCounter(id, minute) {
  return id === 'inez' ? minute >= 390 && minute < 1170 : minute >= 330 && minute < 1200;
}

// Long shifts have relief days. These replace the work itinerary with that
// person's own day off. Midweek collections still have their rostered crew.
export const relief = {
  'Declan Byrne': {days:[1,3,6],rows:[['08:50','kitchen','A slow breakfast on a shore day'],['11:30','pier','Mending the spare deck bag'],['15:05','home','Making tea before dark']]},
  'Nadia Chen': {days:[2,3],rows:[['07:10','home','Sleeping in after night shifts'],['16:40','sky','Stretching her legs before supper'],['19:15','home','A night away from the ward']]},
  'Maren Solis': {days:[0],rows:[['08:05','kitchen','Breakfast on the bakery’s dark day'],['10:30','sky','Turning bundles of lemon balm'],['14:00','home','Writing next week’s bread list']]},
  'Clara Vance': {days:[6],rows:[['09:25','kitchen','Late breakfast after the market'],['11:15','pier','Watching barges without a ledger'],['15:30','home','Pressing her work apron']]},
  'Samira Haddad': {days:[0,6],rows:[['09:45','pier','Drawing the lock gates for herself'],['12:20','home','Washing the charcoal from her cuffs']]},
  'Leo Morales': {days:[1,6],rows:[['08:40','sky','Taking the window boxes out with Bea'],['12:30','home','Fixing the deeper terracotta trays']]},
  'Tomasz Kowalski': {days:[5,6],rows:[['09:20','commons','Reading a book he bound years ago'],['13:20','home','Leaving the glue pot cold']]},
  'Harriet Patel': {days:[0,6],rows:[['09:30','market','Picking up button cards for June'],['13:40','home','Mending her own coat for once']]},
  'Dante Moretti': {days:[6],rows:[['10:00','pier','Taking his good shoes on a long walk'],['13:30','home','Cooking the Sunday sauce']]},
  'Amina Diallo': {days:[5,6],rows:[['08:45','sky','Looking for dew before it lifts'],['11:15','commons','Dating the samples in pencil'],['14:15','home','Rinsing the empty jars']]},
  'Henrik Solberg': {days:[5,6],rows:[['09:10','kitchen','Sharpening a bread knife for Owen'],['12:00','home','Taking the plane apart for cleaning']]},
  'Zara Osei': {days:[0,6],rows:[['08:35','landing','Checking the temperature beside the kiln'],['11:00','commons','Setting finished cups on the shelf'],['16:10','home','Wrapping the next batch']]},
  'Priya Nair': {days:[3,6],rows:[['09:20','sky','Checking the old sight line'],['12:25','home','Folding the atlas plates']]},
  'Caleb Mercer': {days:[1,6],rows:[['08:35','kitchen','Toast with the last jar of clover honey'],['12:35','home','Wiring frames for the apiary']]},
  'Camille Moreau': {days:[1,6],rows:[['10:15','sky','Choosing stems for the hall basket'],['13:30','home','Stitching fresh sachets']]},
  'Mireille Laurent': {days:[0,6],rows:[['09:15','listening','Listening to the first side all the way through'],['13:00','home','Four o’clock scales at her own window']]},
};
export const festivalGuests=[
  {place:'sky',names:['Bea Morales','Linnea Berg','Walter Finch'],line:'Visiting the Spring Bloom Fest'},
  {place:'listening',names:['Mireille Laurent','Herb Bell','Arthur Pendelton'],line:'Listening to the Summer Sunrise Jam'},
  {place:'kitchen',names:['June Patel','Ruth Mercer','Dottie Bell'],line:'Helping set the Autumn Harvest Fest table'},
  {place:'archive',names:['Kaito Mori','Henrik Solberg','Mateo Silva'],line:'Lending a hand at the Winter Repair Fair'},
];

export const owenAtTheKitchenTable = {
  scene: 'Owen folds the ferry page and makes room at his table.',
  line: '“I told Clara the frost had done for our roof basil. A week later she leaned over my bowl and tore three leaves into my soup. Didn’t say a word. Didn’t have to.”',
};
