// Everything on the home page that is not a project. Edit here, then run:  node scripts/build.mjs
export const site = {
  url: 'https://mickordaz.github.io/Portfolio/',
  name: 'Mick Ordaz',
  legalName: 'Juan Miguel Cerda Ordaz',
  email: 'mickordaz@gmail.com',
  linkedin: 'https://www.linkedin.com/in/juan-miguel-cerda-ordaz',
  github: 'https://github.com/mickordaz',
  instagram: 'https://www.instagram.com/critical.slash/',
  studio: 'https://criticalslash.com/',
  cv: 'docs/Miguel_Ordaz_CV_2026_GameEngineer.pdf',
  title: 'Mick Ordaz — Game Development Engineer & Technical Lead',
  description: 'Portfolio of Mick Ordaz (Juan Miguel Cerda Ordaz): game development engineer, technical lead and software engineer. Creator of Heaven Crawler, Grand Prize winner of the Supernova Devs Challenge 2025.',
};

export const hero = {
  open: 'Open to work · Game development & software engineering',
  name: 'Juan Miguel “Mick” Ordaz',
  role: 'Game Development Engineer & Designer',
  photo: 'images/Mick/mick_04.png',
  lineOne: 'I engineer and design the systems',
  lineTwo: 'that make games feel alive.',
  lead: 'Seven years making games, solo and with teams. Heaven Crawler, the roguelite I lead programming on, won Mexico’s national Supernova Devs Challenge 2025 over roughly 300 games. This year I shipped Release the Slimes, Bird Slasher and Downbound, and built Web Plaza’s online multiplayer.',
  awards: [['trophy', 'Grand Prize', 'Supernova Devs Challenge 2025'], ['cpu', 'Featured developer', 'NVIDIA GTC 2021']],
  // Looping reel shown in the hero deck: videos play, images hold for a few seconds.
  reel: [
    { src: 'images/LAGS2026_Intro_02.mp4', title: 'Heaven Crawler', note: 'The opening, in engine' },
    { src: 'assets/media/new/web-plaza/cover.webp', title: 'Web Plaza', note: 'Online multiplayer on sky islands' },
    { src: 'assets/media/new/web-plaza/clips/skate.mp4', title: 'Web Plaza', note: 'Skating across the sky islands' },
    { src: 'assets/media/new/web-plaza/clips/entrance.mp4', title: 'Web Plaza', note: 'Into the tower dungeon' },
    { src: 'assets/media/new/release-the-slimes/shot_08.webp', title: 'Release the Slimes', note: 'Released on Google Play and the web' },
    { src: 'assets/media/new/bird-slasher/cover-burger-thief.webp', title: 'Bird Slasher', note: 'Swipe combos across a whole flock' },
    { src: 'images/BossCinematic_04.mp4', title: 'Heaven Crawler', note: 'Boss cinematics on state machines' },
    { src: 'assets/media/new/web-plaza/clips/kill.mp4', title: 'Web Plaza', note: 'Sword fights inside the tower' },
    { src: 'assets/media/new/downbound/cover-1152.webp', title: 'Downbound', note: 'A dig-down roguelite in Godot' },
    { src: 'images/LAGS2026_GorillaCrawlers_01.mp4', title: 'Heaven Crawler', note: 'Enemy AI on behavior trees' },
    { src: 'assets/media/new/web-plaza/clips/boss.mp4', title: 'Web Plaza', note: 'Climbing to the boss door' },
    { src: 'images/Chrimp/chricken_09.mp4', title: 'Chrimp Desktop Pet', note: 'Pets that live on your desktop' },
    { src: 'images/RamenAbyss/ramen_06.mp4', title: 'Ramen Abyss', note: 'Co-op roguelike' },
  ],
  // The pixel avatar's speech balloon cycles through these when clicked.
  says: [
    'Hi! I’m Mick. I built that boss.',
    'Behavior trees, state machines, and a lot of hit-stop.',
    'Grand Prize at Supernova 2025. Still sinking in!',
    'Looking for a gameplay engineer? Say hi below!',
  ],
};

export const proof = ['Grand Prize · Supernova 2025', 'Gamescom 2025', 'NVIDIA GTC 2021', 'Most Anticipated Nominee', 'Talent Land 2023 speaker', 'Mexican Entertainment System selection'];

export const flagship = {
  slug: 'heaven-crawler',
  eyebrow: 'Action roguelite · Steam',
  title: ['Heaven', 'Crawler.'],
  award: 'Grand Prize · Supernova Devs Challenge 2025',
  text: 'A third-person action roguelite in a tower built to reach the heavens. I built it alone for six years; today I lead its programming and co-direct it with the team at Carbon Machina Studio. It won Mexico’s national Supernova Devs Challenge, chosen over roughly 300 games.',
  built: ['Enemy AI & bosses', 'Procedural animation', 'Combat & gamefeel', 'FMOD audio', 'Procedural generation'],
  // Photo strip under the spotlight.
  photos: [
    { src: 'assets/media/supernova.webp', caption: 'Grand Prize, Supernova 2025' },
    { video: 'images/Mick/mick_03.mp4', caption: 'Telling the story behind it' },
    { video: 'images/Mick/mick_02.mp4', caption: 'Presenting Heaven Crawler' },
  ],
};

// Carousel order. Every slug must exist in data/projects.mjs.
export const carousel = ['web-plaza', 'bird-slasher', 'release-the-slimes', 'downbound', 'chrimp', 'ramen-abyss', 'mecha-ko', 'cyberdogz', 'heaven-crawler'];

// "What I can do": each card links to the project that shows it.
export const can = [
  { title: 'Gameplay', text: 'Core loops, controls, combat and the systems that hold a run together.', slugs: 'games', media: 'assets/media/new/web-plaza/clips/skate.mp4' },
  { title: 'Gamefeel', text: 'Hit-stop, screenshake, juice. The part that makes a hit land.', slugs: 'games', media: 'images/MechaKO/mechako_03.mp4' },
  { title: 'Enemy AI', text: 'Behavior trees, state machines and multi-phase bosses that react.', slugs: 'games', media: 'images/RamenAbyss/ramen_11.mp4' },
  { title: 'Game design', text: 'Mechanics, progression and the first-minute hook, from first idea to store page.', slugs: 'games', media: 'assets/media/new/web-plaza/shot_05.thumb.webp' },
  { title: 'Procedural animation', text: 'Full-body IK and physics-driven limbs instead of canned clips.', slugs: ['heaven-crawler', 'ramen-abyss'], media: 'images/IK_hc.mp4' },
  { title: 'Simulations', text: 'Cell and cancer-progression biosimulations and live biomedical data models.', slugs: ['doppelbio', 'biogame', 'minicule'], media: 'images/Doppelbio/doppel_04.png' },
  { title: 'Online multiplayer', text: 'Online games with synced players, plus local co-op. Web Plaza and Cyberdogz play online.', slugs: ['web-plaza', 'cyberdogz', 'ramen-abyss'], media: 'assets/media/new/web-plaza/clips/fut.mp4' },
  { title: 'Audio with FMOD', text: 'Sound wired into gameplay with FMOD in a production game.', slugs: ['heaven-crawler'], media: 'images/HeavenScreenshot_2026-06-02_20-24-06.png' },
  { title: 'Full-stack & backend', text: 'Databases, APIs, backends and front-end websites, shipped and live.', slugs: ['biogame', 'docs-slayer', 'propermax', 'minicule'], media: 'images/Propermax/proper_01.png' },
]
export const tech = {
  engines: ['Unity', 'Godot', 'Unreal Engine', 'Three.js', 'FMOD', 'Custom engines (DirectX / OpenGL)'],
  languages: ['C#', 'C++', 'GDScript', 'Python', 'TypeScript', 'GLSL / HLSL'],
  also: ['React', 'Node.js', 'FastAPI', 'Firebase', 'Photon', 'LangGraph', 'Claude API', 'Docker'],
};

// Groups of compact tiles under the carousel.
export const shelves = [
  { id: 'games', title: 'Games', slugs: ['heaven-crawler', 'web-plaza', 'bird-slasher', 'release-the-slimes', 'downbound', 'chrimp', 'ramen-abyss', 'mecha-ko', 'cyberdogz'] },
  { id: 'jams', title: 'Game jams & quick prototypes', slugs: ['american-trail', 'skate-slash', 'sprinter-slayer', 'slug-slayer'] },
  { id: 'tools', title: 'Engines & dev tools', slugs: ['vivarium-engine', 'docs-slayer'] },
  { id: 'ai', title: 'AI & research platforms', slugs: ['doppelbio', 'exact-agent', 'biogame', 'minicule'] },
  { id: 'apps', title: 'Apps, web & Web3', slugs: ['propermax', 'solbag', 'mental-chat-ai', 'bowhead-health'] },
]

export const recognition = [
  ['Grand Prize, Supernova Devs Challenge (about 300 entries)', '2025'],
  ['Gamescom showcase, Heaven Crawler', '2025'],
  ['Most Anticipated Game nominee, Game Effect Awards', '2025'],
  ['Mexican Entertainment System, indie showcase', '2025–2026'],
  ['Technical speaker, Jalisco Talent Land', '2023'],
  ['Featured developer, NVIDIA GTC', '2021'],
];

export const capabilities = [
  { title: 'Enemy AI & bosses', text: 'Encounters that think: reactive enemies and multi-phase bosses on behavior trees and cinematic state machines.', slug: 'heaven-crawler', media: 'images/BossCinematic_04.mp4' },
  { title: 'Procedural animation', text: 'Limbs, spines and creatures that move procedurally with full-body IK. Wobbly, alive, and reactive to physics.', slug: 'heaven-crawler', media: 'images/IK_hc.mp4' },
  { title: 'Gameplay & gamefeel', text: 'Responsive controls, weighty hit-stops, screenshake and juice. I obsess over how every interaction feels.', slug: 'mecha-ko', media: 'images/MechaKO/mechako_03.mp4' },
  { title: 'Custom engines & graphics', text: 'A 3D engine from scratch in C++: deferred PBR, PhysX, VR and live NVIDIA Omniverse scene sync.', slug: 'vivarium-engine', media: 'images/Vivarium/vivarium_06.mp4' },
  { title: 'Multiplayer & networking', text: 'Synced movement, combat and projectiles across clients, from local co-op to online battles.', slug: 'ramen-abyss', media: 'images/RamenAbyss/ramen_11.mp4' },
  { title: 'Rapid prototyping', text: 'Playable prototypes in under 24 hours: core loop, mechanics and feel, validated before they get expensive.', slug: 'skate-slash', media: 'images/Skate&Slash/skate_01.mp4' },
  { title: 'Tools & AI agents', text: 'An engine that reads your codebase and writes living docs, plus multi-agent research swarms and enterprise agents.', slug: 'docs-slayer', media: 'images/DocsSlayer/docs-slayer_01.png' },
  { title: 'Full-stack & simulation', text: 'Platforms for cancer and biomedical research: cell biosimulation, real-time 3D visualization, live data pipelines.', slug: 'doppelbio', media: 'images/Doppelbio/doppel_04.png' },
];
export const alsoTags = ['Core gameplay', 'Systems architecture', 'Complex in-game UI', 'Procedural generation', 'VFX & shaders', 'Editor tools', 'Performance & mobile optimization', 'Godot & GDScript', 'XR / Apple Vision Pro', 'Full-stack web', 'AI agent swarms'];

export const awards = {
  hero: { src: 'assets/media/supernova.webp', caption: 'Grand Prize · Supernova Devs Challenge 2025', badge: '$500,000 MXN' },
  clips: [
    { src: 'images/Mick/mick_03.mp4', caption: 'Sharing the story behind it' },
    { src: 'images/Mick/mick_02.mp4', caption: 'Presenting Heaven Crawler' },
  ],
  list: [
    { icon: 'trophy', title: 'Grand Prize, Supernova Devs Challenge 2025', text: 'Heaven Crawler won $500,000 MXN, which went straight back into hiring more engineers.' },
    { icon: 'flag', title: 'Gamescom showcase 2025', text: 'Heaven Crawler selected for an international showcase.' },
    { icon: 'star', title: 'Most Anticipated Game nominee', text: 'Game Effect Awards 2025.' },
    { icon: 'cpu', title: 'Featured developer, NVIDIA GTC 2021', text: 'Vivarium Engine and its Omniverse connector, on NVIDIA’s developer blog.' },
    { icon: 'mic', title: 'Technical speaker, Talent Land 2023', text: 'A game-dev talk for thousands of students in Jalisco.' },
    { icon: 'gamepad', title: 'Mexican Entertainment System', text: 'Official indie showcase selection, 2025–2026.' },
  ],
};

export const about = {
  photo: 'images/Mick/mick_04.png',
  title: ['Hi, I’m Miguel.', 'Most people call me Mick.'],
  paragraphs: [
    'I love the part of games you can’t screenshot: the way a hit lands, how a boss thinks, why a wobbly little egg is fun to push around.',
    'I started as a solo indie developer, taught game prototyping at university, then led engineering on Heaven Crawler. Along the way I built AI agent platforms and biosimulations for cancer research. Same curiosity, different sandbox.',
  ],
  values: [
    ['Feel first', 'I prototype fast, then spend the time that makes input, hit-stops and screenshake feel right.'],
    ['Own the whole stack', 'Shader to server to store page. I can pick up any layer and carry it to a shipped, optimized product.'],
    ['Lead by building', 'Agile sprints, code reviews and clean architecture, with my hands in the code while the team scales.'],
  ],
};

export const experience = [
  {
    when: '2019 – 2026', role: 'Founder, developer & tech lead', org: 'Critical Slash', where: 'Independent studio, Mexico',
    text: 'Solo-developed Heaven Crawler for six years, then scaled it with a team. Released Release the Slimes and Bird Slasher on Android and the web, with ads and 10 languages, and built Web Plaza’s online multiplayer.',
  },
  {
    when: '2021 – 2026', role: 'Lead programmer & co-director', org: 'Carbon Machina Studio', where: 'Mexico',
    text: 'Lead an engineering team on gameplay, enemy AI, gamefeel, UI and editor tools in Unity and Unreal, with sprints, code reviews and clean architecture.',
  },
  {
    when: '2022 – 2026', role: 'Software engineer, AI, full-stack & medical systems', org: 'Bowhead Health & Good Place Games OÜ', where: 'Remote',
    text: 'Built Biogame’s 3D lab in Three.js, multi-agent research platforms and biosimulations, plus a Unity avatar app on iOS, Android and Apple Vision Pro.',
  },
  {
    when: '2022 – 2023', role: 'Professor of video game prototyping', org: 'Universidad de Artes Digitales', where: 'Guadalajara, Mexico',
    text: 'Taught rapid prototyping, core gameplay loops and clean C# architecture in Unity.',
  },
];
export const education = { degree: 'B.S. in Game Development Engineering', school: 'Universidad de Artes Digitales, Guadalajara', when: '2018 – 2021', note: 'Final project: Vivarium Engine, a custom C++ 3D engine with a live NVIDIA Omniverse connector, featured at NVIDIA GTC 2021.' };

export const skills = [
  ['Languages', ['C#', 'C++', 'GDScript', 'Python', 'JavaScript', 'TypeScript', 'GLSL / HLSL']],
  ['Engines & graphics', ['Unity', 'Unreal Engine', 'Godot', 'Custom C++ / OpenGL engines', 'PhysX', 'Shader Graph']],
  ['Gameplay & systems', ['Core gameplay', 'Gamefeel & polish', 'Behavior trees', 'Procedural animation & IK', 'Procedural generation', 'Multiplayer (Photon)', 'XR / Vision Pro']],
  ['Web, backend & AI', ['React', 'Three.js', 'Node.js', 'FastAPI', 'Firebase', 'Docker', 'LangGraph', 'Claude API', 'Gemini', 'Neo4j', 'ChromaDB', 'RAG']],
];

export const beyond = {
  title: ['Sharing what I learn.', 'On stage and online.'],
  text: 'I post game development tips, engineering notes, prototypes and experiments for the dev community on Instagram. A few recent reels:',
  reels: ['DTFBA02k7Y0', 'DTNUCdWk44P', 'DTRLiJmE7Hp'],
};

export const studio = {
  title: 'Critical Slash',
  text: 'My indie studio. Play Bird Slasher in your browser, grab Release the Slimes on Google Play, or wishlist Heaven Crawler.',
};

export const contact = {
  title: ['Let’s build', 'something great.'],
  text: 'I’m open to game development roles, software engineering roles and interesting projects. The fastest way to reach me is LinkedIn.',
};
