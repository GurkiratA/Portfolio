/**
 * Every project on the site. Facts here come from the project repositories, the
 * résumé, or from running the code; see docs/CONTENT.md for the source of each.
 */

export type Shot = { src: string; width: number; height: number; alt: string; caption: string }

export type Project = {
  slug: string
  name: string
  year: string
  /** One line, used on the home page and in metadata. */
  summary: string
  award?: string
  /** Who built it. Always shown next to the contributions. */
  credit: string
  /** The same in one line, for the home page. */
  role: string
  contributions: string[]
  features: { title: string; body: string }[]
  stack: string[]
  links: { label: string; href: string }[]
  /** Shirt number, and what the project does for the team. Its place on the pitch is in lib/stage.ts. */
  shirt: { no: number; does: string }
  cover?: Shot
  study: {
    overview: string
    problem: string
    motivation: string
    solution: string
    architecture: { text: string; steps: { name: string; detail: string }[] }
    challenges: { title: string; body: string }[]
    results: string[]
    shots: Shot[]
    /** Real program output, for projects that live in a terminal. */
    terminal?: { title: string; text: string }
  }
}

const shot = (path: string, width: number, height: number, alt: string, caption: string): Shot => ({
  src: `/images/projects/${path}.webp`,
  width,
  height,
  alt,
  caption,
})

const vela = {
  three: shot('vela/three-views', 2000, 1250, 'Vela’s three linked screens: Maya’s phone marked done for today, Sam’s phone showing a text, and Nurse Priya’s queue with Maya’s history open.', 'The mother, her circle and her nurse, side by side. A change on one screen reaches the others.'),
  nurse: shot('vela/nurse-queue', 2000, 1250, 'The nurse’s screen. Maya is at the top under “Needs you now” because of an egg-sized clot, with buttons to call her, send her in or book a visit.', 'The nurse’s list is sorted by urgency and ends in one clear next step.'),
  photo: shot('vela/photo-measured', 1056, 1906, 'Vela’s phone screen showing a photo of the printed card beside a simulated clot, with the result “Clot: bigger than an egg”.', 'A sample photo, measured on the device against the printed card.'),
  checkin: shot('vela/daily-check-in', 1056, 1906, 'The daily check-in asking “How are you feeling today?” with three large answers.', 'The daily check-in is one tap per question.'),
  circle: shot('vela/support-circle', 1056, 1906, 'Sam’s phone with a message asking him to look in on Maya, and a button reading “I’ve checked on her”.', 'After two quiet days, her partner gets a nudge with no health details.'),
  card: shot('vela/reference-card', 1280, 840, 'Vela’s printed card with real-size outlines of a pea, a grape, a loonie and an egg, a millimetre ruler and a scan mark in each corner.', 'The printed card. Its corner marks give the camera a known scale.'),
}

const mediq = {
  chart: shot('mediq/patient-chart', 2000, 1250, 'A fictional patient’s chart in M.E.D.I.Q. with three warfarin interaction warnings above the record.', 'A chart opens with its drug interactions first. All patients are fictional.'),
  review: shot('mediq/clinician-review', 2000, 1250, 'The Review tab holding a drafted SOAP note for a fictional patient, with Reject and Confirm and save buttons.', 'A dictated note, structured and waiting. Nothing is saved until a clinician confirms.'),
  dashboard: shot('mediq/dashboard', 2000, 1250, 'M.E.D.I.Q.’s dashboard with patient counts, bed occupancy, urgent alerts and a list of inpatients.', 'The hospital dashboard, running on its built-in fictional data.'),
  hud: shot('mediq/voice-interface', 2000, 1250, 'The voice interface: a glowing ring in a field of particles, with the time and system status at the edges.', 'The voice interface waiting for “Hey MEDIQ”.'),
  rooms: shot('mediq/room-board', 2000, 1250, 'A board of hospital rooms grouped by unit, showing which are occupied, available or being cleaned.', 'The room board by unit.'),
  meds: shot('mediq/medication-reference', 2000, 1250, 'A searchable table of medications with class, indication and monitoring notes.', 'The medication reference that interaction checks run against.'),
}

const holo = {
  hand: shot('holohand/exploded-by-hand', 1280, 720, 'An open hand in front of the camera with a Formula 1 car exploded into labelled parts floating over it.', 'Opening a hand pulls the model apart. This is the app running on a photo of a hand.'),
  f1: shot('holohand/formula-one-exploded', 2000, 1250, 'A Formula 1 car as a coloured point cloud, separated into 17 labelled parts.', 'The bundled Formula 1 car at full separation.'),
  engine: shot('holohand/radial-engine-exploded', 2000, 1250, 'A radial aircraft engine exploded outward, with cylinders, pistons and crankcase labelled.', 'A radial engine, exploded outward from the crankcase.'),
  brain: shot('holohand/brain-exploded', 2000, 1250, 'A human brain separated into labelled lobes and inner structures.', 'The brain model, split into lobes and inner structures.'),
  detected: shot('holohand/object-detected', 1280, 720, 'An “Object detected” card reading Sandwich, medium confidence, 60 percent, with the choice to show the hologram or say it is wrong.', 'When it is only fairly sure, it says so and asks.'),
}

const jarvis = {
  ui: shot('jarvis/interface', 2000, 902, 'The J.A.R.V.I.S. interface: a bright ring among green particles, connected systems on the left, and the exchange “start screen recording”, “Recording now, sir.”', 'Asked aloud to record the screen. The recording badge is at the top.'),
  reactor: shot('jarvis/boot-reactor', 2000, 1250, 'The start-up sequence: a progress bar above a reactor with a glowing triangle.', 'The start-up sequence.'),
  reticle: shot('jarvis/boot-reticle', 2000, 1250, 'Concentric dashed rings resolving into the name J.A.R.V.I.S.', 'Rings resolving into the name during start-up.'),
}

const vital = {
  chart: shot('vital/patient-chart', 2000, 1250, 'VITAL OS with a fictional patient’s chart open: allergies, medications, problems and vitals.', '“Pull up Robert Chen chart”, typed or spoken, opens the record. The patient is fictional.'),
  answer: shot('vital/command-answer', 2000, 1250, 'VITAL OS answering a question about medications and allergies, with only the requested data expanded.', 'Asking for medications and allergies opens just those sections.'),
  roster: shot('vital/patient-roster', 2000, 1250, 'A table of fictional emergency patients with room, chief concern and triage level.', 'The patient roster with triage levels.'),
  analytics: shot('vital/analytics', 2000, 1250, 'Charts of triage levels, patients by unit and age groups.', 'Triage mix and unit load.'),
}

export const projects: Project[] = [
  {
    slug: 'vela',
    name: 'Vela',
    year: '2026',
    award: 'Winner, Experience Ventures Hackathon. Qualified for nationals in Calgary.',
    summary: 'A check-in app and a printed card that help new mothers measure warning signs instead of guessing at them.',
    credit: 'Built by a team of four: Krish Shah, Gurkirat Singh Ater, Nonit Gupta and Kaden Najarali.',
    role: 'Co-built the web app, with its linked views for mother, nurse and support circle.',
    contributions: [
      'Co-built the web app with its linked mother, nurse and support-circle views.',
      'Worked with the team to route each concern using Ontario’s published postpartum warning signs.',
      'Shipped it with on-device photo measuring, an urgency-sorted nurse queue, and tests on every pull request.',
    ],
    features: [
      { title: 'Measure from a photo', body: 'She photographs a clot or pad beside the printed card. The phone works out its real size without uploading anything to measure it.' },
      { title: 'A queue sorted by urgency', body: 'The nurse sees who needs her first, why, and the next step.' },
      { title: 'A circle that respects privacy', body: 'Family get a short nudge when check-ins stop. They never see health details she hasn’t shared.' },
      { title: 'Published rules only', body: 'Thresholds come from Ontario’s PCMCH warning-sign sheet. Software measures and routes, and a nurse decides.' },
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Vitest', 'Playwright', 'GitHub Actions'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/GurkiratA/Experience-Ventures-Hackathon-Project' }],
    shirt: { no: 9, does: 'Measures' },
    cover: vela.nurse,
    study: {
      overview: 'Vela supports mothers through the first six weeks after they leave hospital. It pairs a short daily check-in with a printed card, and links three people: the mother, her nurse, and the family or friends she picks.',
      problem: 'After discharge, a new mother is asked to watch for warning signs that are hard to judge. “A clot larger than an egg” is a measurement, but she is usually left to estimate it, tired and alone at home.',
      motivation: 'The hackathon challenge was to help mothers recognize a concern, communicate it and reach the right support. The team’s answer was to give each person in that chain one clear job.',
      solution: 'She answers one tap per question. For bleeding, she places the printed card beside what she sees and takes a photo. Vela measures it, compares it with the published threshold, and tells her what to do. Her nurse gets the result in a list sorted by urgency, and her circle is nudged if she goes quiet.',
      architecture: {
        text: 'Everything runs in the browser, so the demo works without a network. Screens read and write through one store, and the rules are pure functions kept beside the source they quote.',
        steps: [
          { name: 'Photo', detail: 'Card and subject in one frame' },
          { name: 'Find the card', detail: 'Four corner marks' },
          { name: 'Map to millimetres', detail: 'Homography, solved per photo' },
          { name: 'Apply the rule', detail: 'Published thresholds' },
          { name: 'Route', detail: 'Nurse queue or 911 screen' },
        ],
      },
      challenges: [
        { title: 'Measuring from a casual phone photo', body: 'The four marks on the card give the app a known shape to look for. It solves the perspective from them, maps the table onto the card’s millimetres, and corrects colour using the card’s own white paper.' },
        { title: 'Knowing when not to answer', body: 'If the card isn’t clearly visible, or the outline doesn’t close, the app says so and she answers by hand against the card. It never fills in a guess.' },
        { title: 'Staying on the right side of medicine', body: 'No AI talks to the mother or triages her. The project’s own notes say that photo measuring would probably need a medical-device licence before real use.' },
      ],
      results: [
        'Won the Experience Ventures Hackathon at Conestoga College in November 2026, and qualified for the national event in Calgary.',
        'On the project’s generated test photos, clot width is off by 0.22 mm on average and 0.49 mm at worst. The app declined to measure 2 of 16 photos rather than guess.',
        'A working prototype on fictional data. It is not for clinical use.',
      ],
      shots: [vela.three, vela.photo, vela.checkin, vela.circle, vela.card],
    },
  },
  {
    slug: 'mediq',
    name: 'M.E.D.I.Q.',
    year: '2026',
    award: 'Second place, Hacktoberfest Hack Day, Hacktoberfest Guelph and GDG on Campus Guelph.',
    summary: 'A voice-first hospital assistant that can draft a clinical note but can’t save one without a clinician.',
    credit: 'Built by a team of four: Krish Shah, Soumya Patel, Gurkirat Singh Ater and Agamjyot Singh. The voice and interface engine started from the open-source J.A.R.V.I.S. by Aditya Dewaskar.',
    role: 'Designed the safeguards that keep a clinician in charge, and wrote the voice authentication.',
    contributions: [
      'Designed the human-in-the-loop safeguards: the permission gate, role-based access, clinician review before saving, and the audit trail.',
      'Wrote the on-device voice authentication for my J.A.R.V.I.S. build a month earlier. M.E.D.I.Q. carries it over.',
      'Co-built the voice-first clinical assistant with the team.',
    ],
    features: [
      { title: 'Hands-free control', body: 'A wake word, voice replies you can interrupt, and two-hand camera gestures for moving windows around.' },
      { title: 'Dictated SOAP notes', body: 'Speech becomes a structured note, staged for review.' },
      { title: 'Interaction and allergy screening', body: 'Medications are checked against each other and against recorded allergies.' },
      { title: 'Roles that mean something', body: 'A nurse can propose a note but not a prescription. The server enforces it.' },
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'Three.js', 'GLSL', 'Claude Agent SDK', 'Model Context Protocol', 'MediaPipe'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/GurkiratA/MEDIQ' }],
    shirt: { no: 1, does: 'Waits for a clinician' },
    cover: mediq.chart,
    study: {
      overview: 'M.E.D.I.Q. is a clinical assistant you talk to. It opens charts, checks drug interactions, reports bed occupancy and drafts SOAP notes, with a full dashboard behind the voice interface.',
      problem: 'Charting takes clinicians away from patients, and gloves make a keyboard awkward. An assistant can help, but a language model with write access to a medical record is a risk of its own.',
      motivation: 'The team wanted hands-free help without handing the record to a model. That made the permission design as important as the voice interface.',
      solution: 'The assistant can read freely and propose changes. A proposal is staged with its warnings and shown on a Review tab. Only a signed-in clinician pressing Confirm writes it to the record.',
      architecture: {
        text: 'The browser handles voice, gestures and the 3D interface. A Node.js bridge runs the agent and owns the data. The confirm step arrives over the socket as a button press, so there is no tool the model could call to approve itself.',
        steps: [
          { name: 'Listen', detail: 'Wake word and local voice detection' },
          { name: 'Reason', detail: 'Agent SDK, or a built-in local engine' },
          { name: 'Propose', detail: 'Change staged with warnings' },
          { name: 'Confirm', detail: 'Clinician, checked by role' },
          { name: 'Record', detail: 'Saved and added to the audit log' },
        ],
      },
      challenges: [
        { title: 'A model that can’t approve itself', body: 'The agent has a tool to propose a change and none to commit one. Confirming is a separate message that only the dashboard sends.' },
        { title: 'Working without a cloud model', body: 'If the agent isn’t available, a local engine answers from the same patient database, so the demo doesn’t depend on a network or a key.' },
        { title: 'Knowing who is speaking', body: 'Once a voice is enrolled, speech is compared with it on the device, and voices that don’t match are dropped before they reach the model.' },
      ],
      results: [
        'Second place at Hacktoberfest Hack Day in Guelph, October 2026.',
        'Runs from a fresh clone with two commands and no API key.',
        'A prototype on fictional patients. It is not a medical device.',
      ],
      shots: [mediq.review, mediq.dashboard, mediq.hud, mediq.rooms, mediq.meds],
    },
  },
  {
    slug: 'holohand',
    name: 'HoloHand',
    year: '2026',
    summary: 'Hold an object up to a webcam, and open your hand to pull its hologram apart.',
    credit: 'A solo project.',
    role: 'All of it. This is a solo project.',
    contributions: [
      'Built the webcam app that recognizes a held object on the device and overlays a 3D model of it.',
      'Designed the gesture engine, with debouncing and per-user calibration.',
      'Wrote the point-cloud and fresnel shaders, and the Express API that validates what vision models return.',
    ],
    features: [
      { title: 'Open your hand to explode it', body: 'How far your hand opens sets how far the parts separate.' },
      { title: 'Ten hand gestures', body: 'Point to select, pinch to pull a part out, swipe to spin, two hands to zoom.' },
      { title: 'Recognition on the device', body: 'MediaPipe and EfficientNet run in the browser. A cloud model is optional.' },
      { title: 'Bring your own model', body: 'Upload any GLB file and it separates by mesh, with labels.' },
    ],
    stack: ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'GLSL', 'MediaPipe', 'Express', 'Zod'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/GurkiratA/HoloHand-Hologram' }],
    shirt: { no: 10, does: 'Sees' },
    cover: holo.hand,
    study: {
      overview: 'HoloHand turns a webcam into a viewer for the inside of things. It recognizes what you’re holding, shows a matching 3D model over the camera feed, and lets you take it apart with your hands.',
      problem: 'Exploded diagrams are a good way to understand a machine, but they’re flat and fixed. 3D viewers exist, and most still ask you to learn a mouse-driven interface first.',
      motivation: 'Opening your hand is already how you’d show someone what’s inside something. The project starts from that gesture and builds the interface around it.',
      solution: 'The app tracks 21 points on each hand, reads how open it is, and maps that to the distance between parts. Pointing holds a part in place, and pinching drags it out for a closer look.',
      architecture: {
        text: 'Hand tracking runs on every frame. Recognition runs on its own timer, so it never blocks rendering. Any vision provider’s answer has to pass a schema before the app uses it.',
        steps: [
          { name: 'Camera', detail: 'Live webcam frames' },
          { name: 'Hands', detail: 'MediaPipe landmarks' },
          { name: 'Object', detail: 'EfficientDet, then EfficientNet' },
          { name: 'Model', detail: 'Catalogue, template or label only' },
          { name: 'Hologram', detail: 'Shaders and exploded view' },
        ],
      },
      challenges: [
        { title: 'Gestures that don’t misfire', body: 'A pose has to hold for about 110 milliseconds, and only one gesture is active at a time. A fist that was never open is ignored, so gripping an object doesn’t trigger anything.' },
        { title: 'Being honest about uncertainty', body: 'On the device, four of seven frames must agree before it locks on. Below the confidence threshold it asks. It never guesses a brand, and approximate models are labelled as approximate.' },
        { title: 'Explosions that make sense', body: 'Each part inherits its parent’s movement. The front wheels travel with the front of the car while also moving away from it.' },
      ],
      results: [
        'Works with no API key. Hand tracking, recognition and every gesture run in the browser.',
        'Three detailed models ship with it: a Formula 1 car, a radial engine and a brain. Twenty simpler templates cover other objects.',
        'All 57 automated tests pass, covering the recognition and gesture logic.',
      ],
      shots: [holo.f1, holo.engine, holo.brain, holo.detected],
    },
  },
  {
    slug: 'jarvis',
    name: 'J.A.R.V.I.S.',
    year: '2026',
    summary: 'A voice assistant in the browser that can use real tools, and only answers voices it knows.',
    credit: 'My extension of the open-source J.A.R.V.I.S. by Aditya Dewaskar (MIT), which provides the original interface, voice loop and agent bridge.',
    role: 'Added voice authentication, screen capture and new tools to an open-source assistant.',
    contributions: [
      'Added voice authentication that runs entirely on the device, with a speaker-embedding model.',
      'Added screen capture and recording on request, outside the browser’s share dialog.',
      'Added tools for files, images, GIFs, video and web search, with panels that stay open until dismissed.',
      'Added waking by voice from the start screen, and a separate permission for sending email.',
    ],
    features: [
      { title: 'Only listens to you', body: 'Once a voice is enrolled, speech from anyone else is dropped before it reaches the model.' },
      { title: 'Interrupt it any time', body: 'Start talking and it stops. Voice detection runs locally, so there’s no round trip.' },
      { title: 'Uses real tools', body: 'It reaches web search, files, media and other services through the Model Context Protocol.' },
      { title: 'Read-only by default', body: 'Anything that sends, deletes or changes something is refused unless it has been switched on.' },
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'Three.js', 'GLSL', 'Claude Agent SDK', 'Model Context Protocol', 'ONNX Runtime'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/GurkiratA/JARVIS' }],
    shirt: { no: 6, does: 'Listens' },
    cover: jarvis.ui,
    study: {
      overview: 'J.A.R.V.I.S. is a voice assistant with a holographic interface. The browser listens and speaks, and a local Node.js process runs the agent that does the work. I started from an open-source base and extended it.',
      problem: 'Any voice assistant with real tools has an awkward flaw: whoever is in the room can use it. The base project also couldn’t see the screen, and its panels disappeared with each new request.',
      motivation: 'I wanted an assistant I could leave running and trust. That meant it had to know my voice and act without a pile of dialogs, while still refusing anything risky by default.',
      solution: 'I added a speaker check in front of the model, native screen capture in the bridge, and a wider set of media and file tools. Panels now stay until you close them, so one request no longer wipes out the last.',
      architecture: {
        text: 'Browser and bridge talk over a WebSocket. Speech is transcribed, checked against enrolled voices, and only then passed to the agent. Every tool call goes through one permission function.',
        steps: [
          { name: 'Wake', detail: '“Hey Jarvis”' },
          { name: 'Verify', detail: 'Speaker embedding, on device' },
          { name: 'Reason', detail: 'Claude Agent SDK' },
          { name: 'Permit', detail: 'Read-only unless allowed' },
          { name: 'Respond', detail: 'Voice and panels' },
        ],
      },
      challenges: [
        { title: 'Telling related voices apart', body: 'At the model’s suggested threshold, a parent and child were accepted as the same person. I raised it, because wrongly letting someone in is worse than asking them to repeat themselves.' },
        { title: 'Recording without a dialog', body: 'Browsers always ask before sharing the screen, by design. The bridge is a local program, so it captures the desktop directly with FFmpeg instead. This part is Windows only.' },
        { title: 'Comparing like with like', body: 'Voice profiles are tagged with the model that made them. If the model changes, old profiles are refused rather than compared incorrectly.' },
      ],
      results: [
        'The main update added about 3,500 lines across 39 files.',
        'The voice check later carried over into M.E.D.I.Q., which placed second at Hacktoberfest Hack Day.',
      ],
      shots: [jarvis.reactor, jarvis.reticle],
    },
  },
  {
    slug: 'vital',
    name: 'VITAL OS',
    year: '2026',
    summary: 'A speech-first assistant for the emergency room. Ask for a patient’s chart and it opens.',
    credit: 'A hackathon team project. The public commit history is under teammate Moosa Alam’s account.',
    role: 'The front end, the presentation and the pitch.',
    contributions: ['Did the front end: the screens that staff see and talk to.', 'Put the team’s presentation together.', 'Gave the pitch.'],
    features: [
      { title: 'Ask in plain language', body: 'Speech or typed commands open a patient’s record.' },
      { title: 'Only what you asked for', body: 'A question about medications opens medications, not the whole chart.' },
      { title: 'A full dashboard', body: 'Roster, encounters, reports and analytics on fictional patients.' },
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Groq API', 'Web Speech API'],
    links: [
      { label: 'Live demo', href: 'https://vital-one-tau.vercel.app' },
      { label: 'Code on GitHub', href: 'https://github.com/GurkiratA/VITAL' },
    ],
    cover: vital.chart,
    shirt: { no: 8, does: 'Answers' },
    study: {
      overview: 'VITAL OS lets emergency staff find patient information by asking for it. It shows the answer on a dashboard and reads it aloud.',
      problem: 'In an emergency room, looking something up means stopping, finding a screen and clicking through a record.',
      motivation: 'If the question can be spoken, the answer should be too.',
      solution: 'The browser turns speech into text. Requests for a patient’s chart are answered straight from the record, and open questions go to a language model. The result appears on screen and is spoken back.',
      architecture: {
        text: 'A Next.js app with patient data behind its own API routes. Speech recognition and speech output both use the browser.',
        steps: [
          { name: 'Hear', detail: 'Browser speech recognition' },
          { name: 'Interpret', detail: 'Chart request or question' },
          { name: 'Answer', detail: 'Record lookup, or Llama on Groq' },
          { name: 'Respond', detail: 'On screen and aloud' },
        ],
      },
      challenges: [
        { title: 'Reading a chart isn’t ordering a drug', body: '“Show his medications” and “give him medication” sound alike to a parser. The final version separates looking something up from placing an order.' },
      ],
      results: ['Deployed and usable in the browser. Chart lookups work without the language model.', 'Built on fictional patients in May 2026.'],
      shots: [vital.answer, vital.roster, vital.analytics],
    },
  },
  {
    slug: 'genomic-parser',
    name: 'Genomic Data Parser',
    year: '2025',
    summary: 'A C program that loads DNA records from a CSV file, analyzes them, and gives back every byte it borrows.',
    credit: 'An individual assignment for a first-year C programming course at the University of Guelph. The course supplied the test program and header.',
    role: 'Wrote all of the database functions, for a first-year C course.',
    contributions: ['Wrote all of the database functions: loading, analysis, adding and deleting records, and freeing memory.'],
    features: [
      { title: 'Sized to the data', body: 'It counts the records first, then allocates exactly what they need.' },
      { title: 'Search and statistics', body: 'Longest sequence, counts by classification and average length.' },
      { title: 'Editable in memory', body: 'Records can be added and removed while the array resizes around them.' },
    ],
    stack: ['C', 'Linux', 'GCC', 'Valgrind'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/GurkiratA/Genomic-Data-Parser-DNA-CSV-Analysis-Tool' }],
    shirt: { no: 4, does: 'Reads the data' },
    study: {
      overview: 'A command-line tool that reads DNA records from a CSV file into memory, reports on them, and edits the collection safely.',
      problem: 'Sequences vary from a dozen characters to more than two thousand. Fixed-size storage either wastes memory or cuts them off.',
      motivation: 'C doesn’t clean up after you. This project was about managing memory by hand and being able to prove it was done properly.',
      solution: 'The loader reads the file twice: once to count records, once to store them. Each sequence gets its own allocation, and every one is released at the end.',
      architecture: {
        text: 'One array of records, where each record points to its own sequence. All functions work on that structure.',
        steps: [
          { name: 'Count', detail: 'First pass over the file' },
          { name: 'Load', detail: 'Allocate per sequence' },
          { name: 'Analyze', detail: 'Length, class, average' },
          { name: 'Edit', detail: 'Add and delete records' },
          { name: 'Free', detail: 'Release everything' },
        ],
      },
      challenges: [
        { title: 'Deleting from the middle', body: 'Removing a record means freeing its sequence, closing the gap and shrinking the array, in that order. Asking for a record that doesn’t exist leaves everything unchanged.' },
      ],
      results: ['Loads all 199 records in the sample file, including one 2,082 characters long.', 'Checked with Valgrind for this page: 208 allocations, 208 frees, no leaks.'],
      shots: [],
      terminal: {
        title: 'Output from the sample data',
        text: `Loading DNA database from 'dna_db.csv'...
Successfully loaded 199 records.

--- Running Database Analytics ---
Record with longest sequence: ID050, Longest length: 2082
Count for classification 'Mammal': 25
Count for classification 'Reptile': 23
Average sequence length: 41.72

--- Running Database Modifications ---
Attempting to add new record: ID999... (Current count: 199)
Successfully added record. New count: 200
Verified: Last record ID is ID999.

Attempting to delete record: ID002... (Current count: 200)
Successfully deleted record. New count: 199

--- Memory Cleanup ---
Calling free_database to clean up 199 records...
Cleanup complete.`,
      },
    },
  },
  {
    slug: 'checkers',
    name: 'Java Checkers',
    year: '2026',
    summary: 'Two-player checkers in the terminal, with the rules people usually forget.',
    credit: 'A solo project.',
    role: 'All of it. This is a solo project.',
    contributions: ['Wrote the board, move rules, capture chains and input handling.'],
    features: [
      { title: 'Captures are mandatory', body: 'If you can jump, you have to, and you finish the chain.' },
      { title: 'Kings move both ways', body: 'Pieces are promoted at the far row, which ends the turn.' },
      { title: 'Bad input is safe', body: 'Impossible moves are explained and asked for again.' },
    ],
    stack: ['Java'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/GurkiratA/Java-Checkers-Game' }],
    shirt: { no: 5, does: 'Enforces the rules' },
    study: {
      overview: 'A complete game of American checkers for two people at one keyboard.',
      problem: 'Checkers looks simple until you write it down. Forced captures, multi-jumps and promotion all interact.',
      motivation: 'A small set of rules is a good test of clear logic, because every mistake shows up on the board.',
      solution: 'Every move is checked against the current board before anything changes. If a capture is available anywhere, other moves are refused.',
      architecture: {
        text: 'A single board model holds the state. The console only reads coordinates and prints the result.',
        steps: [
          { name: 'Read', detail: 'Coordinates such as B6' },
          { name: 'Validate', detail: 'Direction, square and captures' },
          { name: 'Move', detail: 'Continue any capture chain' },
          { name: 'Promote', detail: 'Crown and end the turn' },
        ],
      },
      challenges: [
        { title: 'Finding the end of the game', body: 'A player loses when they have no legal move, not only when they run out of pieces. The game checks for that at the start of every turn.' },
      ],
      results: ['Playable from start to finish in any terminal with Java 8 or later.'],
      shots: [],
      terminal: {
        title: 'The opening board',
        text: `Welcome to Checkers! Black moves first.
r/b = regular pieces, R/B = kings, . = empty playable square.
Captures are mandatory. Enter 'quit' at any prompt to exit.

    A B C D E F G H
1 |   r   r   r   r | 1
2 | r   r   r   r   | 2
3 |   r   r   r   r | 3
4 | .   .   .   .   | 4
5 |   .   .   .   . | 5
6 | b   b   b   b   | 6
7 |   b   b   b   b | 7
8 | b   b   b   b   | 8
    A B C D E F G H

Black's turn.
Start (e.g., B6):`,
      },
    },
  },
]

/** Smaller projects that link straight to their repositories. */
export const archive = [
  {
    name: 'DinoVerse',
    year: '2026',
    summary: 'A five-page site about dinosaurs in plain HTML and CSS, with skip links, reduced motion and a responsive layout.',
    href: 'https://github.com/GurkiratA/DinoVerse-Web-Project',
  },
  {
    name: 'Python mini games',
    year: '2023',
    summary: 'Pong in Pygame, Snake in Turtle graphics and a calculator. Where I started.',
    href: 'https://github.com/GurkiratA/Ping-Pong-Snake-and-Calculator-Games--Python',
  },
]
