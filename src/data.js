/* Sample data. Every place, score and review here is made up for the prototype. */

const APP_NAME = 'OpenSpace';

const TYPES = {
  cafe:     { label: 'Cafés',          one: 'Café',            hue: 'c1' },
  library:  { label: 'Libraries',      one: 'Library',         hue: 'c2' },
  park:     { label: 'Parks & plazas', one: 'Park',            hue: 'c3' },
  games:    { label: 'Game spots',     one: 'Game café',       hue: 'c4' },
  maker:    { label: 'Studios',        one: 'Studio',          hue: 'c5' },
  community:{ label: 'Community',      one: 'Community space', hue: 'c6' },
  books:    { label: 'Bookstores',     one: 'Bookstore',       hue: 'c2' },
  market:   { label: 'Markets',        one: 'Market hall',     hue: 'c4' },
};

const LABELS = ['Good alone', 'Good with friends', 'Easy to talk to people', 'Quiet', 'Stay all day', 'Outlets', 'Phone-free friendly', 'Open late'];

/* x,y are positions on the sketch map (0-100). h is [opens, closes] in 24h time; closes can pass 24. */
const PLACES = [
  { id: 'fig', name: 'Fig Corner Coffee', type: 'cafe', hood: 'University Park', walk: 6, cost: '$', stay: 'One drink, stay all day',
    tags: ['Stay all day', 'Outlets', 'Good alone'], h: [7, 22], avg: 8.4, n: 467, been: 1240, here: 23, x: 38, y: 36, peak: 15,
    blurb: 'Big shared tables, ceramic mugs, and nobody rushing you out.' },
  { id: 'hoover', name: 'Hoover Street Reading Room', type: 'library', hood: 'University Park', walk: 9, cost: 'Free', stay: 'No purchase needed',
    tags: ['Quiet', 'Stay all day', 'Good alone'], h: [9, 21], avg: 8.9, n: 312, been: 980, here: 31, x: 30, y: 52, peak: 14,
    blurb: 'A public reading room with long oak tables and a porch people actually talk on.' },
  { id: 'rose', name: 'Exposition Rose Lawn', type: 'park', hood: 'Exposition Park', walk: 12, cost: 'Free', stay: 'No purchase needed',
    tags: ['Good with friends', 'Phone-free friendly', 'Easy to talk to people'], h: [6, 22], avg: 8.1, n: 529, been: 2105, here: 48, x: 52, y: 74, peak: 17,
    blurb: 'Open lawn with movable chairs. Bring a blanket, stay till the lights come on.' },
  { id: 'longtable', name: 'The Long Table', type: 'games', hood: 'West Adams', walk: 18, cost: '$$', stay: '$6 cover, no time limit',
    tags: ['Good with friends', 'Easy to talk to people', 'Open late'], h: [12, 25], avg: 9.1, n: 201, been: 640, here: 17, x: 14, y: 30, peak: 20,
    blurb: 'Four hundred board games and a host who will seat you with strangers if you ask.' },
  { id: 'jeff', name: 'Jefferson Community Garden', type: 'community', hood: 'Jefferson Park', walk: 15, cost: 'Free', stay: 'No purchase needed',
    tags: ['Phone-free friendly', 'Easy to talk to people', 'Quiet'], h: [8, 18], avg: 7.8, n: 96, been: 310, here: 6, x: 18, y: 62, peak: 11,
    blurb: 'Shared plots, a shaded picnic table, and regulars who hand you tomatoes.' },
  { id: 'vermont', name: 'Vermont Rec Center', type: 'community', hood: 'Vermont Square', walk: 20, cost: 'Free', stay: 'No purchase needed',
    tags: ['Good with friends', 'Easy to talk to people'], h: [9, 21], avg: 7.2, n: 148, been: 720, here: 26, x: 20, y: 86, peak: 18,
    blurb: 'Pickup basketball, open gym nights, and a lobby with a chess corner.' },
  { id: 'nightowl', name: 'Night Owl Tea House', type: 'cafe', hood: 'Koreatown', walk: 28, cost: '$', stay: 'One drink, stay all day',
    tags: ['Open late', 'Good alone', 'Quiet'], h: [14, 26], avg: 8.6, n: 254, been: 815, here: 12, x: 26, y: 10, peak: 22,
    blurb: 'Floor cushions, pots of tea, open until 2am for people who are not ready to go home.' },
  { id: 'steps', name: 'Trojan Steps Plaza', type: 'park', hood: 'University Park', walk: 3, cost: 'Free', stay: 'No purchase needed',
    tags: ['Good with friends', 'Easy to talk to people'], h: [0, 24], avg: 6.9, n: 388, been: 3020, here: 54, x: 52, y: 54, peak: 13,
    blurb: 'Wide steps in the sun. Everyone passes through; plenty stay.' },
  { id: 'kiln', name: 'Kiln & Clay Open Studio', type: 'maker', hood: 'Arts District', walk: 34, cost: '$$', stay: '$12 drop-in, 3 hours',
    tags: ['Phone-free friendly', 'Easy to talk to people', 'Good alone'], h: [11, 21], avg: 8.8, n: 132, been: 290, here: 9, x: 88, y: 22, peak: 19,
    blurb: 'Drop-in wheel time. Hard to hold a phone with clay on your hands.' },
  { id: 'second', name: 'Second Story Books', type: 'books', hood: 'Downtown', walk: 25, cost: 'Free', stay: 'Browse as long as you like',
    tags: ['Quiet', 'Good alone', 'Stay all day'], h: [10, 22], avg: 8.3, n: 276, been: 905, here: 14, x: 78, y: 12, peak: 16,
    blurb: 'Used bookstore with armchairs upstairs and a Thursday reading circle.' },
  { id: 'budlong', name: 'Budlong Barbershop', type: 'community', hood: 'Adams-Normandie', walk: 11, cost: '$$', stay: 'Hang out, haircut optional',
    tags: ['Easy to talk to people', 'Good with friends'], h: [9, 19], avg: 8.7, n: 88, been: 240, here: 7, x: 30, y: 22, peak: 16,
    blurb: 'Half the room is waiting on a cut. The other half just came to talk.' },
  { id: 'mercado', name: 'Mercado Courtyard', type: 'market', hood: 'Historic South Central', walk: 16, cost: '$', stay: 'No purchase needed to sit',
    tags: ['Good with friends', 'Open late', 'Easy to talk to people'], h: [10, 23], avg: 8.0, n: 341, been: 1410, here: 37, x: 72, y: 56, peak: 19,
    blurb: 'Food stalls around a courtyard of shared tables, with live music on weekends.' },
  { id: 'annex', name: 'The Annex Study Hall', type: 'library', hood: 'University Park', walk: 5, cost: 'Free', stay: '90-minute tables at peak',
    tags: ['Outlets', 'Quiet'], h: [8, 24], avg: 5.8, n: 420, been: 2650, here: 41, x: 62, y: 38, peak: 21,
    blurb: 'Plenty of outlets, not much talking, and a timer on the good tables.' },
  { id: 'climb', name: 'West Adams Climbing Co-op', type: 'games', hood: 'West Adams', walk: 22, cost: '$$', stay: '$10 day pass',
    tags: ['Good with friends', 'Easy to talk to people', 'Phone-free friendly'], h: [10, 22], avg: 8.5, n: 167, been: 480, here: 19, x: 6, y: 46, peak: 19,
    blurb: 'Member-run bouldering gym. Strangers will cheer for you on the wall.' },
];

/* Reviews are anonymous. "who" is the only thing shown about the writer. */
const REVIEWS = {
  fig: [
    { who: 'A regular', visits: 14, score: 9.2, when: '2 days ago', text: 'Came alone with a book, ended up in a conversation about it with the table next to me.' },
    { who: 'First visit', visits: 1, score: 8.0, when: 'this week', text: 'One latte and nobody asked me to leave for four hours. Loud around 3pm.' },
    { who: 'A regular', visits: 6, score: 8.5, when: 'last week', text: 'Shared tables make it easy. Outlets along the back wall only.' },
  ],
  hoover: [
    { who: 'A regular', visits: 22, score: 9.5, when: 'yesterday', text: 'Free, calm, and the porch is where people talk. I know half the faces now.' },
    { who: 'Been a few times', visits: 3, score: 8.6, when: 'this week', text: 'Inside is silent, so go to the porch if you want company.' },
  ],
  rose: [
    { who: 'A regular', visits: 9, score: 8.4, when: 'today', text: 'Sunset here with friends costs nothing. Chairs go fast on weekends.' },
    { who: 'First visit', visits: 1, score: 7.6, when: '3 days ago', text: 'Lovely, but not much shade at noon.' },
  ],
  longtable: [
    { who: 'A regular', visits: 11, score: 9.6, when: 'last night', text: 'Showed up alone, got seated at a table of five. Left with a group chat.' },
    { who: 'Been a few times', visits: 4, score: 8.9, when: 'this week', text: 'The cover is worth it. No one is on their phone.' },
  ],
  annex: [
    { who: 'A regular', visits: 30, score: 5.5, when: 'today', text: 'Good for getting work done. Not a place you meet anyone.' },
    { who: 'First visit', visits: 1, score: 6.2, when: 'this week', text: 'The 90-minute timer makes it hard to settle in.' },
  ],
};
const GENERIC_REVIEWS = [
  { who: 'A regular', visits: 8, score: null, when: 'this week', text: 'I keep coming back. You start recognizing people after the third visit.' },
  { who: 'First visit', visits: 1, score: null, when: 'last week', text: 'Easy to walk in alone. Nobody made it weird.' },
];

/* Anonymous activity from other people. No names, no profiles. */
const FEED = [
  { kind: 'here',   place: 'steps',     text: '54 people are here right now', when: 'now' },
  { kind: 'rank',   place: 'longtable', who: 'Someone in West Adams', score: 9.4, note: 'Best night out I have had this semester and I came alone.', when: '12 min ago' },
  { kind: 'want',   place: 'kiln',      text: '18 people saved this today', when: '40 min ago' },
  { kind: 'rank',   place: 'hoover',    who: 'A regular', score: 9.1, note: '', when: '1 hr ago' },
  { kind: 'trend',  place: 'mercado',   text: 'Busier than usual for a weeknight', when: '1 hr ago' },
  { kind: 'rank',   place: 'annex',     who: 'Someone in University Park', score: 5.2, note: 'Fine for studying. Not somewhere to hang out.', when: '2 hr ago' },
  { kind: 'rank',   place: 'nightowl',  who: 'A regular', score: 8.8, note: 'Still the only place open when I can\'t sleep.', when: '3 hr ago' },
  { kind: 'want',   place: 'climb',     text: '9 people saved this today', when: '5 hr ago' },
  { kind: 'rank',   place: 'budlong',   who: 'Someone in Adams-Normandie', score: 9.0, note: 'Went for a fade, stayed for two hours.', when: 'yesterday' },
];

export { APP_NAME, TYPES, LABELS, PLACES, REVIEWS, GENERIC_REVIEWS, FEED };
