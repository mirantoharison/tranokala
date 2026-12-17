// Version anglaise du contenu de data.js. Seuls les textes sont ici : identifiants, stacks,
// fichiers des captures et liens restent dans data.js (une seule source à tenir à jour).
// Une clé absente ici retombe sur le texte français (voir content.js).

export const PROFILE_EN = {
  role: 'Full-stack & automation developer — web, desktop and mobile',
  pitch: 'I automate repetitive work and build web, desktop and mobile apps from A to Z.',
  about: [
    'Hi, I’m Miranto 👋 Full-stack developer in Antsirabe, up in the Highlands of Madagascar.',
    'My favourite thing: spotting a repetitive task and turning it into a workflow that runs on its own. Power Automate, n8n, APIs and webhooks, so humans can focus on the rest.',
    'I also love building apps from A to Z: React and TypeScript up front, Node.js or Go behind, Tauri for desktop, Capacitor for mobile.',
    'At Eufonie since 2024, I’ve had AI voice agents answer the phone, got Teams and Slack talking to each other, and taught robots to read Google Maps.',
    'In the evening I code for fun: a parental control app that doesn’t spy, a Malagasy music player, a pixel-art castaway game…',
    'Away from the keyboard: a sudoku grid, online games with my university friends, and basketball to stretch my legs.',
    'The little lemur up there? That’s Koto, my coworker. He reads a lot, and sleeps even more.',
    'Got a process to automate or an idea to launch? Drop me a line, I reply fast ☕',
  ],
  location: 'Antsirabe, Madagascar',
  availability: 'remote only',
  languages: 'Malagasy (native), French (B2), English (B1)',
  hobbies: '',
  responseTime: 'reply within 24 h',
  services: [
    'Automate a repetitive task: Power Automate or n8n workflows, scripts, connecting your tools together.',
    'Build a custom web app: internal tool, CRM, dashboard.',
    'Develop a desktop (Tauri) or mobile (Capacitor) app.',
    'Plug AI into your tools: voice agents, ChatGPT API.',
  ],
};

// Groupes de TOOLS (data.js) : seuls les noms des groupes se traduisent.
export const TOOL_GROUPS_EN = {
  'low-code & intégration': 'low-code & integration',
  'autres technos': 'other tech',
  'design & gestion': 'design & project management',
};

export const EXPERIENCE_EN = {
  'voice-ai': {
    period: 'Mar 2026 – now',
    title: 'AI voice agent developer',
    stack: ['Prompts', 'AI tools', 'REST APIs', 'Email & SMS'],
    points: [
      'AI voice agents on a specialised French platform: configuration, prompt design and tuning, AI tools, external API integration, voice testing.',
      'Automated overflow calls and greeting messages: requests are qualified, then forwarded by email or SMS according to each company’s CRM.',
      'Results: 95% compliance of agents in production, +30 to 45% pick-up rate.',
    ],
  },
  n8n: {
    period: 'Dec 2025 – now',
    title: 'n8n developer',
    points: [
      'n8n integration relaying messages between Microsoft Teams and Slack: bots, scopes, permissions and sync workflows.',
      'First n8n project after Power Automate: APIs, webhooks, authentication, cross-application flows.',
    ],
  },
  'power-platform': {
    period: 'Sep 2024 – now',
    title: 'Web developer — Power Platform',
    points: [
      'React CRM interfaces for call and lead management, on Dynamics 365 (Model-Driven Apps) and Dataverse.',
      'Power Automate workflows (CSV ingestion, normalisation, orchestration) and API enrichment: Sirene, Google Places, Pages Jaunes, LinkedIn.',
      'ChatGPT API to write call summaries and analyse performance, in real time and in batch.',
    ],
  },
  scraping: {
    period: 'Sep 2024 – now',
    company: 'Eufonie, client EFFILOCAL · Antsirabe',
    title: 'Web developer — scraping',
    points: [
      'Scalable scraping applications (Google My Business data), React and Refine front end.',
      'TypeScript / Express services orchestrating Puppeteer and BullMQ queues: scraping → queue → processing → API → UI, with retries and volume handling.',
    ],
  },
  qa: {
    period: 'Feb 2024 – Sep 2024',
    company: 'Eufonie, client Zen Garden Apps · remote',
    title: 'QA tester',
    stack: ['Mobile games', 'Jira', 'AppLovin'],
    points: [
      'Mobile game testing against detailed specs, bug tracking in Jira, moderation via AppLovin, competitive benchmarks.',
    ],
  },
};

// Méthode de travail (data.js, METHOD), par id.
export const METHOD_EN = {
  understand: {
    title: 'Understand before coding',
    text: 'It all starts with a conversation, in writing or on a call, to pin down the real need: which task is wasting your time, who will use the tool every day, and how we will know it works. I ask a lot of questions, including the simple ones, because a misunderstanding costs far more once the code is written. I then sum it all up in one clear page: the problem, what will be done, and what won’t. You approve it, and we start from common ground.',
  },
  simplest: {
    title: 'Offer the simplest solution',
    text: 'An n8n or Power Automate workflow sometimes solves in two days what an app would take two months to do. I compare the options and suggest the lightest one that truly meets the need, explaining what it involves: estimated timeline, tools, maintenance cost, limits. When a custom app is the right call, I pick proven technologies that other developers can take over. No technology chosen just to look good.',
  },
  iterate: {
    title: 'Ship in small steps',
    text: 'Instead of a long tunnel of several weeks, I deliver an early usable version, even a modest one, then improve it in short steps. At each step you test it on your real cases, with your real data, and tell me what is missing or in the way. We adjust course while it is still easy, and priorities can change along the way. You watch the project move forward instead of discovering it all at once at the end.',
  },
  reachable: {
    title: 'Stay reachable and transparent',
    text: 'When working remotely, communication is part of the job. I reply within 24 hours, share regular updates on what is done, what is next and what is blocked, and flag any obstacle as soon as it shows up rather than at the last minute. The code is versioned with a readable history: you always know where the project stands. If I get something wrong, I say so and suggest a fix.',
  },
  handover: {
    title: 'Deliver something you own',
    text: 'A project isn’t done when the code runs on my machine. I hand over the source code, clear documentation (setup, usage, things to watch) and a walkthrough so that you, or another developer, can take over without depending on me. Accounts and access stay in your name. After delivery, I remain available for tweaks and new features.',
  },
};

export const EDUCATION_EN = {
  master: { period: 'Dec 2023', school: 'ASJA University, Antsirabe', title: 'Master’s degree in software engineering', note: 'with honours' },
  iot: { period: 'Apr 2023', school: 'Internet Society, Madagascar chapter', title: 'Internet of Things (IoT) training' },
  licence: { period: 'Dec 2021', school: 'ASJA University, Antsirabe', title: 'Bachelor’s degree in application development', note: 'with honours' },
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
  baridi: {
    title: 'Baridi — fan control for ASUS laptops',
    description: 'Baridi drives the fans of an ASUS laptop on Windows, where the vendor tool had stopped working. A Go controller, installable as a Windows service, exposes a local API; a React interface in a Tauri shell shows the temperature and fan status.',
    goal: 'Take back control of the fans when the vendor tool fails.',
    features: 'CPU temperature, two fans, CPU and GPU, Windows service.',
    tech: 'Go controller (local API, Windows service), React + shadcn/ui interface in Tauri.',
    captions: ['Info page: temperatures and fans'],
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
    description: 'Sea Quest is a pixel-art management game: castaways rebuild a town, then raise a fleet and an army. Land and naval battles, a 35-chapter story in 8 acts, all in a single HTML file that plays offline.',
    goal: 'An idle game: castaways rebuild a town, a fleet and an army.',
    features: 'Building, production chains, land and naval battles, chapter-based story.',
    tech: 'A single framework-free HTML/JavaScript file, packaged for Android with Capacitor.',
    captions: ['town', 'battle', 'world map', 'story', 'war list', 'army'],
  },
  kingrail: {
    title: 'Kingrail — railway board game',
    description: 'Kingrail is a railway board game for 2 to 4 players, on a map generated for every game. Take control of stations, build toll tracks and manage your money through events, delivery contracts and a ghost train, against the AI or online with friends.',
    goal: 'A complete board game, playable solo against the AI or with friends online.',
    features: 'Generated map, AI players, peer-to-peer multiplayer with a room code, guided tutorial, synthesized music, Android app.',
    tech: 'Framework-free JavaScript, separate rules engine, PeerJS (WebRTC), Web Audio, Capacitor for Android.',
    captions: ['home screen', 'game setup', 'player card on the map', 'on the way to the destination'],
  },
  tranokala: {
    title: 'Tranokala — this portfolio',
    description: 'The site you are browsing: a terminal-style portfolio with buttons for those who don’t type commands, generated ASCII-art baobabs, a pixel-art lemur called Koto and a contact form.',
    goal: 'Show my work simply for everyone, and playfully for the curious.',
    features: 'Commands and buttons, project screenshots, themes and fonts, French and English, contact form, chat with Koto.',
    tech: 'React 19 and Vite, procedural ASCII art, Cloudflare Worker for the chat, GitHub Pages deployment.',
    captions: ['home screen', 'project page', 'skills', 'contact and form', 'light theme'],
  },
};
