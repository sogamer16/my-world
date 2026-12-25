// All content on the site lives here. Edit this file to update the chronicle.

export const hero = {
  name: 'Sohaib Qutub',
  nameAr: 'صهيب قطب',
  title: 'Artificer of Flow & Circuit',
  klass: 'Mechanical Engineering Systems',
  guild: 'University of Melbourne',
  realm: 'Melbourne, VIC',
  // two lines for employers: the top of the Character panel and of the CV
  summary: 'Mechanical Engineering Systems student at the University of Melbourne who likes to wire, code and build things. I built a platform where students teach a real robot arm by hand, commissioned an HVAC unit at an energy startup, led the backend of a 60-hour hackathon app, and trained a model that spots fake commands to a power substation.',
  // the part before the colon is what the Say hello tab says
  seeking: 'Seeking internships and part-time engineering work: summer (Nov – Feb) and mid-year (Jun – Jul) internships, part-time roles during term, and volunteer research or student-team roles. Based in Melbourne.',
  rights: 'Student visa: up to 48 hours per fortnight during term, full-time during university breaks.',
  updated: 'December 2026', // shown on the CV view; change it when you update this file
  // Counts visits without cookies (GoatCounter). Put your site code here, for example 'sohaib' for sohaib.goatcounter.com. Empty: nothing is counted or sent.
  counter: '',
  year: 1,
  years: 3,
  lore:
    'I grew up between Makkah and Swansea, and now I build things in Melbourne. I study ' +
    'mechanical engineering because I still want to answer the question every kid asks — how ' +
    'does this actually work? — and then wire it, code it and ship it. Six hackathons in, ' +
    'across mechanical engineering, embedded systems, ML and software. Off the bench: compound ' +
    'archery, karate, game jams, and a robotics program that teaches teenagers in Arabic and English.',
  journey: [
    { place: 'Makkah', ar: 'مكة', land: 'hejaz', note: 'Roots' },
    { place: 'Swansea', ar: 'سوانزي', land: 'gower', note: 'School · 9 GCSEs, 2023' },
    { place: 'Melbourne', ar: 'ملبورن', land: 'melbourne', note: 'Trinity 2025 · UniMelb 2026 →' },
  ],
  // used: the projects or pursuits that prove each strength; the Character panel links to them
  attributes: [
    { key: 'INT', label: 'Intellect', value: 16, note: 'A* Maths & Physics · CFD · ML', used: ['The Flow Trials', 'Sentinel'] },
    { key: 'DEX', label: 'Craft', value: 17, note: 'Wiring, sensors, Arduino, Raspberry Pi', used: ['Totex Energy'] },
    { key: 'CHA', label: 'Voice', value: 15, note: 'Debating · pitches · 200+ person events', used: ['Debating', 'Sentinel'] },
    { key: 'STR', label: 'Discipline', value: 14, note: 'Karate medals · Duke of Edinburgh', used: ['Karate'] },
    { key: 'WIS', label: 'Systems Sense', value: 15, note: 'Sees how the whole thing fits together', used: ['ABAAD Robotics'] },
    { key: 'PER', label: 'Focus', value: 15, note: 'Compound archery · draw, anchor, release, repeat', used: ['Compound archery'] },
  ],
  tongues: [
    { name: 'Arabic', rank: 'Native', hello: 'أهلاً' },
    { name: 'English', rank: 'IELTS 8.0', hello: 'Hello' },
    { name: 'Welsh', rank: 'Beginner', hello: 'Shwmae' },
  ],
};

export const quests = [
  {
    name: 'Totex Energy',
    proof: 'Took an HVAC unit from wiring to running',
    colour: '#2b3d51',
    picture: 'art/totex-energy.webp', // an illustration, not a photo of the work
    experience: true, // paid work: listed under Experience, apart from the projects
    kind: 'Main Quest',
    plain: 'Internship',
    role: 'Engineering Intern · energy startup · Canberra',
    when: 'Jul – Sep 2026',
    status: 'Complete',
    summary: 'My job was installing an HVAC system in Canberra, working hands-on with live HVAC and electrical systems.',
    objectives: [
      'Commissioned an HVAC outdoor unit, from wiring to running',
      'Checked live wiring against the documentation and traced faults step by step',
      'Installed a Raspberry Pi, set up Linux and worked on the Modbus wiring',
      'Fitted 3D-printed mounting brackets',
    ],
    loot: ['HVAC', 'Modbus', 'Raspberry Pi', 'Linux', 'Fault-finding'],
  },
  {
    name: 'ABAAD Robotics',
    proof: 'Students teach a real robot arm by hand', main: true,
    colour: '#284144',
    picture: 'art/abaad-robotics.webp', // drawn from the arm's real 3D model, not a photo of the work
    areas: ['hardware', 'software'], // a robot and its software: shown under both
    flow: ['Teach the arm by hand', 'Link its moves on screen', 'Record examples', 'A teacher checks them', 'Train the AI'],
    kind: 'Epic Quest',
    plain: 'Ongoing project',
    role: 'Co-founder, product and engineering · for ages 13–18',
    when: '2026 – Present',
    status: 'Active',
    summary: 'An Arabic-first website where students teach a real robot arm by hand, link its moves into a program and record examples to train its AI. No code to write.',
    objectives: [
      'Designed and built the platform: the website, the robot arm driver, the teacher tools and the accounts',
      'Tested on a real SO-101 arm. It plugs into the browser by USB and repeats the moves it was taught',
      'Live online with nothing to install. Every move stays inside safe joint, speed and heat limits',
      'Next: run an AI model trained on students\' examples on the real arm',
    ],
    loot: ['Robotics', 'JavaScript', 'Python', 'FastAPI', 'PostgreSQL', 'Web Serial', 'LeRobot'],
    media: [
      { src: 'work/abaad-arm.webp', alt: 'A white 3D-printed robot arm on a desk between a laptop and a tablet, both showing the ABAAD website', caption: 'Photo of the real arm' },
      { src: 'work/abaad-teach.webp', alt: 'The robot arm behind a tablet that shows the same arm as a 3D drawing', caption: 'Photo with the app' },
      { src: 'work/abaad-lab.webp', alt: 'The ABAAD lab in Arabic: a 3D robot arm reaching for a cube, with a graph of how its joints moved', caption: 'Simulator screenshot' },
    ],
    links: [{ label: 'Open the site', href: 'https://abaad.duckdns.org' }],
  },
  {
    name: 'Sentinel',
    proof: 'A working detector you can try', main: true,
    colour: '#393344',
    picture: 'art/sentinel.webp', // an illustration, not a photo of the work
    areas: ['software'],
    flow: ['A command arrives', 'Compare it with heat, vibration and humidity', 'Isolation Forest scores it', 'Run it or hold it'],
    kind: 'Raid',
    plain: 'Competition build',
    role: 'Security for high-voltage substations · ICA Engineering IT Innovation Pitch',
    when: '2026',
    status: 'Complete',
    summary: 'Spots fake commands to a high-voltage substation by checking them against what the machine is physically doing.',
    media: [{ src: 'work/sentinel.webp', alt: 'The demo holding back a command with a faked temperature reading', caption: 'The demo catching a faked reading' }],
    objectives: [
      'Trained an Isolation Forest (an anomaly-detection model) on heat, vibration and humidity',
      'Commands that look wrong are quarantined instead of run',
      'Prototyped in two weeks on synthetic sensor data',
      'Pitched the full design to a judging panel',
    ],
    loot: ['Python', 'Isolation Forest', 'OT security', 'Pitching'],
  },
  {
    name: 'Sirius',
    proof: 'Built in 60 hours. I led the backend',
    colour: '#1c2533',
    picture: 'art/sirius.webp', // an illustration, not a photo of the work
    areas: ['software'],
    flow: ['A date in history', 'How far its light has travelled', 'Stars at that distance', '3D star map'],
    kind: 'Raid',
    plain: 'Competition build',
    role: 'Astronomy web app · CISSA Codebrew hackathon',
    when: '2026 · 60-hour build',
    status: 'Complete',
    summary: 'Pick a moment in history and find the real stars its light is only now reaching.',
    objectives: [
      'Led the backend in a team of three',
      'Deployed it live and presented it as a finished product',
      '3D star map you can move around, with real-time sky directions',
      'Makes personalised constellations',
    ],
    loot: ['Full-stack', 'Backend', '3D', 'Team lead'],
    media: [{ src: 'work/sirius-search.webp', alt: 'The Sirius search page: pick an event such as the Big Bang, or type a year', caption: 'Screenshot of the search page' }, { src: 'work/sirius.webp', alt: 'Stars in 3D, with a panel saying the star Castor witnessed the Moon landing 6.5 years ago', caption: 'Screenshot of the star map' }],
    links: [{ label: 'View code', href: 'https://github.com/sogamer16/codebrew2026' }],
  },
  {
    name: 'The Flow Trials',
    proof: 'Guided CFD project in SimScale',
    colour: '#374049',
    picture: 'art/the-flow-trials.webp', // an illustration, not a photo of the work
    areas: ['hardware'],
    kind: 'Side Quest',
    plain: 'Side project',
    role: 'CFD guided project · SimScale / Coursera',
    when: '2025',
    status: 'Complete',
    summary: 'Guided simulations of how fluid moves through ducts and pipes.',
    objectives: [
      'Generated the meshes and set the boundary conditions',
      'Interpreted the velocity and pressure fields',
    ],
    loot: ['CFD', 'SimScale', 'Fluid mechanics'],
  },
  // Games: each one is its own entry under the Games tab. `play` is itch.io's direct game address
  // (on the game's itch.io page, right-click the game → open frame in new tab); it opens the game straight
  // to its menu. It changes when a new build is uploaded, so update `play` after re-uploading a game.
  {
    name: 'Chimera Ants',
    proof: "People's Choice, GMC Game Jam 2026", main: true,
    colour: '#4f2e2f',
    picture: 'art/chimera-ants.webp', // an illustration, not a photo of the work
    areas: ['games'],
    award: "People's Choice",
    itch: { ratings: 9, comments: 5 }, // from the itch.io creator dashboard, Dec 2026: update when you check again
    tagline: 'Eat what you kill, wear its power, lose the man you used to be.', // the line on its itch.io page
    kind: 'Raid',
    plain: 'Game jam',
    role: 'First-person action game · University of Melbourne GMC Game Jam 2026',
    when: '2026',
    status: 'Complete',
    summary: 'You wake up inside the ant that ate a scientist, with his memories behind your eyes. A fast shooter inspired by Doom.',
    objectives: [
      'Won People\'s Choice at the University of Melbourne GMC Game Jam 2026',
      'Whatever you defeat becomes your ability',
      'Plays in the browser',
    ],
    loot: ['Game design', 'Action', 'Game jams'],
    play: 'https://html-classic.itch.zone/html/18668009/index.html',
    media: [{ src: 'work/chimera-ants.webp', alt: 'First-person view inside Vale Station: two hands raised in a stone corridor, with the line "Vale Station, day two hundred and eleven. Voss, recording."', caption: 'Screenshot from the opening of the game' }, { src: 'work/chimera-ants-title.webp', alt: 'The Chimera Ants title screen: you are what you eat, and you have eaten a man', caption: 'Screenshot of the title screen' }],
    links: [{ label: 'itch.io page', href: 'https://sogamer16.itch.io/chimera-ants' }],
  },
  {
    name: 'Creep Crawlers',
    colour: '#3d3e32',
    picture: 'art/creep-crawlers.webp', // an illustration, not a photo of the work
    areas: ['games'],
    kind: 'Side Quest',
    plain: 'Game',
    role: 'Action game · C#',
    when: '2026',
    status: 'Complete',
    summary: 'A Doom-style shooter in an ant nest. Hunt the ants and take their power-ups.',
    objectives: [
      'Beat an ant to take its power-up',
      'Built in C#',
    ],
    loot: ['C#', 'Game design', 'Action'],
  },
  {
    name: 'Riyma',
    proof: 'I hosted the jam: 8 joined, 7 games made',
    colour: '#503930',
    picture: 'art/riyma.webp', // an illustration, not a photo of the work
    areas: ['games'],
    kind: 'Side Quest',
    plain: 'Game jam · host',
    role: "Strategy game · SSAM's Saudi-Linked AI Game Jam, which I hosted",
    when: '2026',
    status: 'Complete',
    summary: 'A strategy game set in pre-Islamic Arabia, where figures such as Antarah ibn Shaddad and Hatim al-Ta\'i shape how the game unfolds.',
    objectives: [
      'My entry to the SSAM Game Jam, which I hosted with a game-making workshop',
      '8 people joined and 7 games were submitted, three of them built with my help',
      'The historical figures are not playable, but they steer the story',
    ],
    loot: ['Game design', 'Strategy', 'Workshop host'],
    play: 'https://html-classic.itch.zone/html/19296473/index.html',
    media: [{ src: 'work/riyma.webp', alt: 'The Riyma title screen, Fire of Hospitality, in Arabic and English, with Easy, Normal and Hard and a Play button', caption: 'Screenshot of the title screen' }],
    links: [{ label: 'itch.io page', href: 'https://sogamer16.itch.io/riyma' }],
  },
  {
    name: 'JarBound',
    proof: 'Made with Abdullah for Click & Claw 2026',
    colour: '#493437',
    picture: 'art/jarbound.webp', // an illustration, not a photo of the work
    itch: { ratings: 10, comments: 0 },
    areas: ['games'],
    kind: 'Side Quest',
    plain: 'Game jam',
    role: 'Card strategy game · Click & Claw Game Jam 2026 · with Abdullah',
    when: '2026',
    status: 'Complete',
    summary: 'Keep a tiny world in a glass jar alive. The cards you play change its fish, snails, algae, light and nitrates.',
    media: [{ src: 'games/jarbound.webp', alt: 'The JarBound cover: a cork jar with fish, a snail and a die', caption: 'The game\'s own cover' }],
    objectives: [
      'You hold three cards, play one a day and draw a replacement',
      'The creatures breed and starve, algae blooms, and the jar can collapse',
      'A 3D glass jar with water, gravel, plants and bubbles',
    ],
    loot: ['Unity', 'C#', 'Simulation', 'Game design'],
    play: 'https://html-classic.itch.zone/html/16823019/game6/index.html',
    links: [
      { label: 'View code', href: 'https://github.com/sogamer16/gamejam-2026-ecosystem' },
      { label: 'itch.io page', href: 'https://sogamer16.itch.io/jarbound' },
    ],
  },
  {
    name: 'Nuclear Robot',
    proof: 'Made by four programmers in one jam',
    colour: '#45392a',
    picture: 'art/nuclear-robot.webp', // an illustration, not a photo of the work
    itch: { ratings: 8, comments: 3 },
    areas: ['games'],
    kind: 'Side Quest',
    plain: 'Game jam',
    role: 'Team of four programmers · CISSA × UMGMC Game Jam 2025',
    when: '2025',
    status: 'Complete',
    summary: 'Keep a reactor from overheating by charging batteries, sending them off and working the coolant.',
    media: [{ src: 'games/nuclear-robot.webp', alt: 'The Nuclear Robot cover: two cooling towers at dusk', caption: 'The game\'s own cover' }],
    objectives: [
      'Built in a jam with three other programmers',
      'Made in Unity',
    ],
    loot: ['Unity', 'Teamwork', 'Game jams'],
    play: 'https://html-classic.itch.zone/html/13048570/index.html',
    links: [{ label: 'itch.io page', href: 'https://sogamer16.itch.io/nuclear-robot-four-programmers-in-a-jam' }],
  },
  {
    name: 'Much Ado About Nothing',
    proof: 'How well you hide changes the ending',
    colour: '#402b35',
    picture: 'art/much-ado-about-nothing.webp', // an illustration, not a photo of the work
    areas: ['games'],
    kind: 'Side Quest',
    plain: 'Game',
    role: "A Benedick's Tale · narrative stealth game · Unity",
    when: '2025',
    status: 'Complete',
    summary: 'You are Benedick, creeping through a garden of patrolling friends to overhear a conversation. Shakespeare\'s eavesdropping scene as a stealth game.',
    objectives: [
      'Don Pedro, Claudio and Leonato each patrol and spot you differently',
      'How well you stay hidden decides Beatrice\'s reaction, so there are several endings',
      'You choose what to say when you confront Beatrice',
    ],
    loot: ['Unity', 'C#', 'Narrative design'],
    play: 'https://html-classic.itch.zone/html/15430996/New%20folder%20(2)/index.html',
    media: [{ src: 'work/much-ado.webp', alt: 'A pixel-art room with a fireplace, where a servant tells Benedick that Don Pedro wants him in the eastern garden', caption: 'Screenshot from the game' }],
    links: [
      { label: 'View code', href: 'https://github.com/sogamer16/game-2d-lit' },
      { label: 'itch.io page', href: 'https://sogamer16.itch.io/proof-much-ado-about-nothing' },
    ],
  },
  {
    name: 'Saudi National Day VR Museum',
    proof: 'Built in three days',
    colour: '#2b3f37',
    picture: 'art/saudi-national-day-vr-museum.webp', // an illustration, not a photo of the work
    areas: ['games'],
    kind: 'Side Quest',
    plain: 'VR project',
    role: 'Virtual-reality museum · Saudi National Day',
    when: '',
    status: 'Complete',
    summary: 'A virtual-reality museum for Saudi National Day.',
    objectives: [
      'Built in three days',
      'Coming to itch.io',
    ],
    loot: ['VR', '3D', 'Rapid prototyping'],
  },
];

// The Projects realm splits into three islets; each project lists the ones it belongs to in `areas`.
export const areas = [
  { id: 'hardware', name: 'Hardware', fx: 'The Workshop', sub: 'Sensors, robots, HVAC and fluids', color: '#f4b860' },
  { id: 'software', name: 'Software', fx: 'The Observatory', sub: 'Machine learning, web and security', color: '#7cc4ff' },
  { id: 'games', name: 'Games', fx: 'The Arcade', sub: 'Game jams and games you can play', color: '#ff7ad9' },
];

// rank: 1 Novice · 2 Adept · 3 Seasoned (Novice skills show as "Familiar with" on the CV)
// used: where the skill was put to work — names of quests or pursuits; the Skills panel links to them
export const skillTree = [
  {
    branch: 'Spellcraft',
    sub: 'Programming & tools',
    color: '#7cc4ff',
    skills: [
      { name: 'Python', rank: 3, used: ['ABAAD Robotics', 'Sentinel'] },
      { name: 'C / C++', rank: 3 },
      { name: 'JavaScript', rank: 2, used: ['ABAAD Robotics'] },
      { name: 'C#', rank: 2, used: ['JarBound', 'Creep Crawlers'] },
      { name: 'Bash', rank: 2 },
      { name: 'Linux / WSL', rank: 2, used: ['Totex Energy'] },
      { name: 'Git / GitHub', rank: 2 },
      { name: 'Full-stack web', rank: 2, used: ['ABAAD Robotics', 'Sirius'] },
      { name: 'Machine learning (Isolation Forest)', rank: 2, used: ['Sentinel'] },
    ],
  },
  {
    branch: 'Forgecraft',
    sub: 'Engineering & CAD',
    color: '#ffb454',
    skills: [
      { name: 'Fluid mechanics', rank: 2, used: ['The Flow Trials'] },
      { name: 'CFD (SimScale)', rank: 2, used: ['The Flow Trials'] },
      { name: 'MATLAB', rank: 2 },
      { name: 'Blender', rank: 2, used: ['Design & 3D'] },
      { name: 'SolidWorks', rank: 1 },
      { name: 'AutoCAD', rank: 1 },
    ],
  },
  {
    branch: 'Runecraft',
    sub: 'Hardware & IoT',
    color: '#8dffb0',
    skills: [
      { name: 'Arduino', rank: 3 },
      { name: 'Sensor systems', rank: 3, used: ['Sentinel'] },
      { name: 'Raspberry Pi', rank: 2, used: ['Totex Energy'] },
      { name: 'Modbus', rank: 2, used: ['Totex Energy'] },
      { name: 'GPIO', rank: 2 },
      { name: 'HVAC wiring', rank: 2, used: ['Totex Energy'] },
      { name: 'Robot platforms', rank: 2, used: ['ABAAD Robotics'] },
      { name: 'Gesture recognition', rank: 1, used: ['ABAAD Robotics'] },
    ],
  },
];

export const rankNames = ['', 'Novice', 'Adept', 'Seasoned'];

export const trophies = [
  { name: 'McKinsey Forward', detail: 'McKinsey & Company professional development program', when: '2025', tier: 'gold' },
  { name: 'Silver Tongue', plain: 'Debating', detail: '2nd place, Trinity College debating', when: '2025', tier: 'silver' },
  { name: 'Crowd Favourite', plain: "People's Choice", detail: "University of Melbourne GMC Game Jam 2026, for Chimera Ants", when: '2026', tier: 'gold' },
  { name: 'Six Hackathons', plain: 'Hackathons', detail: 'Took part in six', when: '2025–26', tier: 'gold' },
  { name: 'Sohaib the Great', plain: 'Leavers hoodie', cv: false, detail: 'Olchfa School leavers hoodie — number 23', when: '2023', tier: 'silver' },
  // medalLogo: put the official logo file in assets/logos and name it here (e.g. 'dofe.png') to show it on the 3D medal
  { name: 'Duke of Edinburgh', detail: 'Bronze Award', when: '2023', tier: 'bronze', medalLogo: 'dofe.webp' },
  { name: 'Way of the Empty Hand', plain: 'Karate', detail: 'Multiple regional karate medals', when: '', tier: 'gold' },
  { name: 'Twin Stars', plain: 'GCSEs', detail: 'A* in GCSE Mathematics and Physics', when: '2023', tier: 'gold' },
];

export const scrolls = [
  'Fundamentals of Fluid Power (NCFP)',
  'Natural Gas (Coursera)',
  'Introduction to Materials Science (ASU)',
  'Crystal Structures & Properties of Metals (ASU)',
  'Introduction to Cybersecurity Fundamentals',
];

// Arab folklore and poetry woven through the world.
// Lines the world is built on, in my own words.
export const mottos = {
  quests: {
    ar: ['السببُ والنتيجةُ عادةٌ حتى تختبرها'],
    en: 'Cause and effect are only a habit until you test them. Every move here was planned a few turns ahead.',
  },
  guilds: {
    ar: ['كلُّ نهوضٍ يبنيه تفكيرٌ جماعي', 'وكلُّ سقوطٍ يبدأ باستهتارٍ فردي'],
    en: 'Every rise is built by people thinking together; every fall begins with one person\'s carelessness. A group holds by its solidarity before its plans.',
  },
};

export const folklore = {
  antarah: {
    ar: ['لا يَحمِلُ الحِقدَ مَن تَعلو بِهِ الرُتَبُ', 'وَلا يَنالُ العُلا مَن طَبعُهُ الغَضَبُ'],
    en: 'No one raised high carries a grudge, and no one ruled by anger reaches the heights.',
    by: 'Antarah ibn Shaddad', byAr: 'عنترة بن شداد',
    note: 'The warrior-poet of pre-Islamic Arabia. The line is attributed to him; the translation is mine.',
  },
  // Wadi Abqar: the valley of the jinn in old Arab lore. A poet too gifted to be merely human was said
  // to have a companion from Abqar, and the word for genius, ʿabqarī, comes from the valley's name.
  abqar: {
    ar: ['وادي عبقر', 'ومنه قيل للنابغ: عبقري'],
    en: 'The old Arabs told of Wadi Abqar, a valley of jinn. A poet too good to be merely human was said to have a companion from Abqar — and the word for genius, ʿabqarī, comes from its name. No jinn here: just practice, in three schools.',
  },
};

export const pursuits = [
  {
    name: 'Compound archery',
    glyph: '➶',
    detail:
      'Cams, let-off, a release aid and a sight to tune. It is the same loop as engineering: change one variable, watch where it lands, go again.',
  },
  {
    name: 'Karate',
    glyph: '拳',
    detail: 'Multiple regional competition medals. Where the discipline comes from.',
  },
  {
    name: 'Making games',
    glyph: '♞',
    flag: 'For Indianapolis, where I lived when I was very small',
    detail: 'Game jams and small Unity and C# games, five of them playable on itch.io — the fastest way to learn what "finished" means.',
  },
  {
    name: 'Debating',
    glyph: '❝',
    detail: 'Second place at Trinity College. Arguing a side I was handed five minutes ago.',
  },
  {
    name: 'Design & 3D',
    glyph: '✎',
    detail: 'Blender modelling and animation, and pattern work — including a camouflage built from Arabic-inspired geometry.',
  },
];

export const guilds = [
  {
    name: 'Saudi Students Association in Melbourne (SSAM)',
    nameAr: 'نادي الطلبة السعوديين في ملبورن',
    logo: 'ssam.webp',
    role: 'Event Coordinator',
    place: 'Melbourne',
    when: '2025',
    detail:
      'Planned and ran events for more than 200 people, including the volunteers and logistics, and co-organised a student hackathon. Hosted the SSAM Game Jam with a game-making workshop, made my own entry (Riyma) and helped three students build and submit theirs.',
  },
  {
    name: 'CISSA',
    logo: 'cissa.svg',
    role: 'Codebrew hackathon',
    cv: false, // the same event as the Sirius project, so the CV lists it once
    place: 'University of Melbourne',
    when: '2026',
    detail: 'Built Sirius — a live 3D star map — in 60 hours at CISSA\'s Codebrew, leading the backend in a team of three.',
  },
  {
    name: 'Olchfa School',
    logo: 'olchfa.svg',
    role: 'Form Leader',
    place: 'Swansea, Wales',
    when: '2021 – 2023',
    detail: 'Elected by other students to represent the year group.',
  },
];

export const academies = [
  { name: 'University of Melbourne', logo: 'unimelb.svg', what: 'Bachelor of Design, Mechanical Engineering Systems', when: '2026 – 2029' },
  { name: 'Trinity College', logo: 'trinity.png', what: 'Foundation Studies in Physics, Maths and Chemistry · 78% overall', when: '2025' },
  { name: 'Olchfa School', logo: 'olchfa.svg', what: '9 GCSEs, including A* in Maths and Physics', when: '2023' },
];

// Places I belong to, shown as a wall of logos. Logos belong to their organisations.
export const badges = [
  { name: 'University of Melbourne', logo: 'unimelb.svg', note: 'Studying', href: 'https://www.unimelb.edu.au' },
  { name: 'Trinity College', logo: 'trinity.png', note: 'Foundation Studies', href: 'https://www.trinity.unimelb.edu.au' },
  { name: 'CISSA', logo: 'cissa.svg', note: 'Codebrew', href: 'https://www.cissa.org.au' },
  { name: 'Saudi Students Association in Melbourne', logo: 'ssam.webp', ar: 'نادي الطلبة السعوديين في ملبورن', note: 'Event Coordinator', href: 'https://www.instagram.com/ssamelbourne/' },
  { name: 'Olchfa School', logo: 'olchfa.svg', note: 'Class of 2023', href: 'https://www.olchfa.org.uk' },
];

// email is stored in two parts and joined in the browser, so simple scrapers do not pick it up
export const email = ['sogamer16', 'gmail.com'];

export const portals = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/sohaibqutub', hint: 'Message me here' },
  { name: 'GitHub', href: 'https://github.com/sogamer16', hint: 'See the code' },
  { name: 'itch.io', href: 'https://sogamer16.itch.io/', hint: 'Play my games' },
];

// The three places that shaped me; each island belongs to one of them.
export const lands = {
  // sky: [horizon, middle, zenith, haze] in linear RGB. sun: [colour, strength, elevation°, side].
  // clouds: [colour, cover 0–1]. stars: 0 day … 1 night. below: what lies under the islands.
  hejaz: { // late golden afternoon
    short: 'Makkah',
    sky: [[0.95, 0.52, 0.26], [0.42, 0.36, 0.42], [0.10, 0.17, 0.36], [1.0, 0.62, 0.30]],
    sun: ['#ffc78e', 3.4, 18, -0.8], hemi: ['#ffd9b8', '#6b4a35', 1.0], fog: ['#c99a72', 0.0045],
    clouds: ['#ffd2a6', 0.3], disc: 1, stars: 0.05, exposure: 0.95,
    ground: '#c9a06a', rock: '#9a6a44', below: 0,
  },
  gower: { // soft overcast sea light
    short: 'Swansea',
    sky: [[0.50, 0.56, 0.58], [0.40, 0.47, 0.53], [0.24, 0.32, 0.42], [0.62, 0.66, 0.66]],
    sun: ['#e9f0f4', 1.6, 52, -0.4], hemi: ['#d6e4ec', '#3c4a3c', 1.7], fog: ['#7f9198', 0.0075],
    clouds: ['#dfe6ea', 0.92], disc: 0, stars: 0, exposure: 1.0,
    ground: '#5d8a4c', rock: '#6b6e72', below: 1,
  },
  melbourne: { // blue hour, city lights coming on
    short: 'Melbourne',
    sky: [[0.70, 0.28, 0.26], [0.13, 0.12, 0.40], [0.02, 0.04, 0.17], [0.98, 0.46, 0.26]],
    sun: ['#a6b6ff', 1.7, 26, -0.7], hemi: ['#7f8fd8', '#2a2230', 0.95], fog: ['#262650', 0.005],
    clouds: ['#6f5f92', 0.3], disc: 0, stars: 0.6, exposure: 1.1,
    ground: '#55703f', rock: '#6b5a50', below: 2,
  },
  neutral: { // night at the edge of the world
    short: '',
    sky: [[0.13, 0.06, 0.24], [0.05, 0.035, 0.13], [0.012, 0.01, 0.04], [0.32, 0.10, 0.30]],
    sun: ['#c8d0ff', 1.7, 38, -0.6], hemi: ['#9f8dff', '#2a1f3e', 1.15], fog: ['#120a24', 0.006],
    clouds: ['#6a4fc4', 0.18], disc: 0, stars: 1, exposure: 1.1,
    ground: '#3f6650', rock: '#4f4866', below: 3,
  },
};

// Ordered as the journey runs: Makkah, then Swansea, then Melbourne.
// name is the fantasy name (on the island); short is the plain hotbar label; heading tops the panel.
export const realms = [
  { id: 'hero', land: 'hejaz', glyph: '✦', name: 'Character', short: 'About', heading: 'About me', place: 'The Hejaz Courtyard', placeAr: 'ساحة الحجاز', color: '#f4b860' },
  { id: 'trophies', land: 'gower', glyph: '♛', name: 'Trophies', short: 'Awards', heading: 'Awards & certifications', place: 'The Gower Headland', placeAr: 'رأس غاور', color: '#e8474f' },
  { id: 'quests', land: 'melbourne', glyph: '⚔', name: 'Quests', short: 'Projects', heading: 'Experience & projects', place: 'The Pillars of Iram', placeAr: 'إرم ذات العماد', color: '#c79bff' },
  { id: 'skills', land: 'melbourne', glyph: '❖', name: 'Skills', short: 'Skills', heading: 'Skills', place: 'Wadi Abqar', placeAr: 'وادي عبقر', color: '#7cc4ff' },
  { id: 'guilds', land: 'melbourne', glyph: '⚑', name: 'Guilds', short: 'Clubs', heading: 'Clubs, leadership & education', place: 'The Kashta Camp', placeAr: 'الكشتة', color: '#8dffb0' },
  { id: 'pursuits', land: 'neutral', glyph: '➶', name: 'Pursuits', short: 'Interests', heading: 'Interests', place: 'The Archery Range', placeAr: 'ميدان الرماية', color: '#5ee6d6' },
  { id: 'portal', land: 'neutral', glyph: '◈', name: 'Portal', short: 'Contact', heading: 'Contact', place: 'The Waygate', placeAr: 'البوابة', color: '#ff7ad9' },
];

// The cards under "About": their pictures, colours (sampled from the picture's backdrop) and the line on the front
// Job wallets: the same site with other cards on top, each at its own address, for example /for/engineering/.
// `cards` run from the top of the stack to the front; the rest go under More. `tour` are the cards the 30-second tour shows.
export const wallets = {
  engineering: { title: 'Engineering', line: 'Wiring, robots and fluids', cards: ['The Flow Trials', 'Sentinel', 'Totex Energy', 'ABAAD Robotics'], tour: ['ABAAD Robotics', 'Totex Energy', 'Sentinel'] },
  software: { title: 'Software', line: 'Machine learning and web apps', cards: ['Totex Energy', 'ABAAD Robotics', 'Sirius', 'Sentinel'], tour: ['Sentinel', 'Sirius', 'ABAAD Robotics'] },
  games: { title: 'Games', line: 'Games you can play in the browser', cards: ['Nuclear Robot', 'Much Ado About Nothing', 'Riyma', 'JarBound', 'Chimera Ants'], tour: ['Chimera Ants', 'JarBound', 'Riyma'] },
};
// The tour when nobody asked for a job wallet, and what it says about each card
export const tour = ['ABAAD Robotics', 'Totex Energy', 'Sentinel'];
// The card at the front of the wallet, unless a job wallet says otherwise. On the printed CV the projects keep the order above
export const front = 'ABAAD Robotics';
export const tourLines = {
  'Totex Energy': 'My internship in Canberra. I took an HVAC unit from wiring to running, and traced faults along the way.',
  'ABAAD Robotics': 'I co-founded it and built the platform. Students teach a real robot arm by hand, in Arabic, and record examples to train its AI.',
  Sentinel: 'It spots fake commands sent to a power substation. There\'s a small version on the back of the card that you can try.',
  Sirius: 'Pick a moment in history and see the stars its light is only now reaching. We built it in 60 hours, and I led the backend.',
  'Chimera Ants': 'My game that won People\'s Choice at the University of Melbourne GMC Game Jam. You can play it from the back of the card.',
  JarBound: 'Keep a tiny world in a glass jar alive. I made it with Abdullah for a game jam.',
  Riyma: 'A strategy game set in pre-Islamic Arabia. I made it for a game jam that I hosted.',
};

export const aboutCards = {
  skills: { title: 'Skills', line: 'Wiring, code and CAD', picture: 'art/skills.webp', colour: '#353d42' },
  education: { title: 'Education', line: 'University of Melbourne', picture: 'art/education.webp', colour: '#402a2c' },
  leadership: { title: 'Leadership and clubs', line: 'Events for more than 200 people', picture: 'art/leadership.webp', colour: '#48362b' },
  awards: { title: 'Achievements and certificates', line: "People's Choice, debating and more", picture: 'art/awards.webp', colour: '#333747' },
  more: { title: 'Languages and interests', line: 'Three languages, archery and games', picture: 'art/interests.webp', colour: '#36423a' },
};
