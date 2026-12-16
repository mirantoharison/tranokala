// Version anglaise du contenu de data.js. Seuls les textes sont ici : identifiants, stacks,
// fichiers des captures et liens restent dans data.js (une seule source à tenir à jour).
// Une clé absente ici retombe sur le texte français (voir content.js).

export const PROFILE_EN = {
  role: 'Full-stack developer — web, desktop and mobile',
  about: [
    'I build complete applications, from the interface down to the database.',
    'Web with React and TypeScript, desktop with Tauri, mobile with Capacitor.',
    'Server side: Node.js, Go, SQLite and PostgreSQL.',
    'End-to-end projects: AI voice agents, CRM, automation, carpooling, a game.',
    'What I enjoy most: automating repetitive work with tools that are simple to run.',
  ],
  location: '',
  availability: '',
};

export const PROJECTS_EN = {
  nemo: {
    title: 'Nemo — AI voice agent platform',
    description: 'Nemo lets you build AI voice agents that hold a real phone conversation. Each agent has its own language model, tools and knowledge; around them, the platform handles call campaigns, recordings and credit-based billing.',
    goal: 'Let AI voice agents hold phone conversations.',
    features: 'Agents, tools, knowledge bases, call campaigns, recordings, Stripe credits.',
    tech: 'Node.js/Express API, SQLite and PostgreSQL, ElevenLabs voice, React client, Tauri app.',
    captions: ['workspace home', 'creating a voice agent', 'tool library', 'language model settings', 'text-to-speech settings', 'public API documentation'],
  },
  haika: {
    title: 'Haika — phone prospecting CRM',
    description: 'Haika is a CRM for phone prospecting teams. Each agent works from a call queue and callbacks, from first contact to booked meeting, with Excel imports, roles, an audit log and two-factor authentication.',
    goal: 'Organise a team’s phone prospecting.',
    features: 'Call queue, callbacks, leads, opportunities, campaigns, calendar, Excel imports.',
    tech: 'React + TanStack Query, Express and SQLite; passkeys, two-factor auth, OAuth.',
    captions: ['call sheet', 'open opportunities', 'opportunity details', 'imported leads', 'training simulator', 'agent calendar', 'company accounts', 'agent home'],
  },
  kalamita: {
    title: 'Kalamita — automation platform',
    description: 'Kalamita drives a web browser on the user’s behalf. Selectors, actions and links are assembled into campaigns, run through a job queue, and the collected data is exported to Excel or CSV.',
    goal: 'Automate repetitive tasks in the browser.',
    features: 'Campaigns, selectors, job queues, Excel and CSV exports.',
    tech: 'TypeScript Express API, Puppeteer and Playwright, BullMQ, React front end, Electron app.',
    captions: ['dashboard', 'links to scrape', 'selectors', 'creating an action', 'creating a selector', 'saved actions', 'job queue', 'project settings'],
  },
  kinga: {
    title: 'Kinga — carpooling app',
    description: 'Kinga is a mobile carpooling app: drivers publish their trip, passengers find it on a map and book a seat. Payments, reviews and real-time messaging complete the experience.',
    goal: 'Offer and book rides between individuals.',
    features: 'Trips on a map, bookings, payments, reviews, real-time messaging.',
    tech: 'React app packaged for Android (Capacitor); Bun/Express API, Prisma, PostgreSQL, Socket.io, Docker.',
    captions: ['home', 'searching for a ride', 'ride details', 'publishing a ride', 'messages', 'notifications', 'reviews', 'profile'],
  },
  seuranta: {
    title: 'Seuranta — transparent parental control for Windows',
    description: 'Seuranta limits a child’s screen time on Windows without spying: only the foreground app is measured, never the screen or keystrokes. Parents set quotas and schedules, and the child sees exactly what they see.',
    goal: 'Limit a child’s screen time without spying on them.',
    features: 'Time per app, limits set by parents, the child sees what the parents see.',
    tech: 'Go server and agent, cgo-free SQLite, Tauri + React app, WebAuthn.',
    captions: ['parent overview', 'usage limits', 'child home', 'mobile version'],
  },
  zarao: {
    title: 'Zarao — Malagasy media player',
    description: 'Zarao is an audio and video player designed for a Malagasy audience. It plays almost every format, converts the rest on the fly, and offers a library, playlists, an equaliser, synced lyrics and subtitles.',
    goal: 'Play and organise Malagasy audio and video on desktop.',
    features: 'Library, transcoding, customisable shortcuts, translated interface.',
    tech: 'Tauri 2 + React, embedded Express and SQLite backend, slimmed-down LGPL ffmpeg.',
    captions: ['player', 'transcoding', 'keyboard shortcuts'],
  },
  scrapers: {
    title: 'Google Maps and data.gouv scrapers',
    description: 'Three command-line tools to build company databases: Google Maps reviews, the French “Recherche d’entreprises” API, and a final Excel workbook. SQLite and streaming exports let them handle large volumes.',
    goal: 'Collect reviews and company data at scale.',
    features: 'Google Maps reviews, company search API, two-sheet Excel export.',
    tech: 'Single-file Node.js tools, Puppeteer, SQLite (better-sqlite3), streaming NDJSON export.',
    captions: [],
  },
  seaquest: {
    title: 'Sea Quest — pixel-art management game',
    description: 'Sea Quest is a pixel-art management game: castaways rebuild a town, then raise a fleet and an army. Land and naval battles, a 22-chapter story, all in a single HTML file that plays offline.',
    goal: 'An idle game: castaways rebuild a town, a fleet and an army.',
    features: 'Building, production chains, land and naval battles, chapter-based story.',
    tech: 'A single framework-free HTML/JavaScript file, packaged for Android with Capacitor.',
    captions: ['town', 'battle', 'world map', 'story', 'war list', 'army'],
  },
};
