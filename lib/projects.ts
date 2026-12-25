/**
 * Every project on the site. Facts here come from the project repositories, the
 * résumé, or from running the code; see docs/CONTENT.md for the source of each.
 */

export type Shot = { src: string; width: number; height: number; alt: string; caption: string }

export type Project = {
  slug: string
  name: string
  year: string
  /** What it is, used on the home page and in metadata. */
  summary: string
  award?: string
  /** Who built it. Always shown next to the contributions. */
  credit: string
  /** My part in one line, for the home page. */
  role: string
  contributions: string[]
  features: { title: string; body: string }[]
  stack: string[]
  links: { label: string; href: string }[]
  /** The shirt it has in the dressing room: number, the name across the back, and what the project is in a few words. */
  shirt: { no: number; back: string; what: string }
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
  three: shot('vela/three-views', 2000, 1250, 'Vela’s three linked screens: Maya’s phone marked done for today, Sam’s phone showing a text, and Nurse Priya’s queue with Maya’s history open.', 'The mother, her family and her nurse, side by side. When one screen changes, so do the others.'),
  nurse: shot('vela/nurse-queue', 2000, 1250, 'The nurse’s screen. Maya is at the top under “Needs you now” because of an egg-sized clot, with buttons to call her, send her in or book a visit.', 'The nurse’s list, with the most urgent person at the top.'),
  photo: shot('vela/photo-measured', 1056, 1906, 'Vela’s phone screen showing a photo of the printed card beside a simulated clot, with the result “Clot: bigger than an egg”.', 'A sample photo, measured on the phone against the printed card.'),
  checkin: shot('vela/daily-check-in', 1056, 1906, 'The daily check-in asking “How are you feeling today?” with three large answers.', 'The daily check-in. One tap for each question.'),
  circle: shot('vela/support-circle', 1056, 1906, 'Sam’s phone with a message asking him to look in on Maya, and a button reading “I’ve checked on her”.', 'After two days without a check-in, her partner gets a message. It has no health details in it.'),
  card: shot('vela/reference-card', 1280, 840, 'Vela’s printed card with real-size outlines of a pea, a grape, a loonie and an egg, a millimetre ruler and a scan mark in each corner.', 'The printed card. Its corner marks give the camera a known scale.'),
}

const mediq = {
  chart: shot('mediq/patient-chart', 2000, 1250, 'A fictional patient’s chart in M.E.D.I.Q. with three warfarin interaction warnings above the record.', 'A chart, with its drug interactions at the top. The patients are made up.'),
  review: shot('mediq/clinician-review', 2000, 1250, 'The Review tab holding a drafted SOAP note for a fictional patient, with Reject and Confirm and save buttons.', 'A note that was spoken out loud, waiting for a clinician to confirm it.'),
  dashboard: shot('mediq/dashboard', 2000, 1250, 'M.E.D.I.Q.’s dashboard with patient counts, bed occupancy, urgent alerts and a list of inpatients.', 'The hospital dashboard, with made-up data.'),
  hud: shot('mediq/voice-interface', 2000, 1250, 'The voice interface: a glowing ring in a field of particles, with the time and system status at the edges.', 'The voice interface waiting for “Hey MEDIQ”.'),
  rooms: shot('mediq/room-board', 2000, 1250, 'A board of hospital rooms grouped by unit, showing which are occupied, available or being cleaned.', 'The room board by unit.'),
  meds: shot('mediq/medication-reference', 2000, 1250, 'A searchable table of medications with class, indication and monitoring notes.', 'The medication reference that interaction checks run against.'),
}

const holo = {
  hand: shot('holohand/exploded-by-hand', 1280, 720, 'An open hand in front of the camera with a Formula 1 car exploded into labelled parts floating over it.', 'Open your hand and the model comes apart. This is the app running on a photo of a hand.'),
  f1: shot('holohand/formula-one-exploded', 2000, 1250, 'A Formula 1 car as a coloured point cloud, separated into 17 labelled parts.', 'The Formula 1 car, fully apart.'),
  engine: shot('holohand/radial-engine-exploded', 2000, 1250, 'A radial aircraft engine exploded outward, with cylinders, pistons and crankcase labelled.', 'A radial engine, taken apart from the middle out.'),
  brain: shot('holohand/brain-exploded', 2000, 1250, 'A human brain separated into labelled lobes and inner structures.', 'The brain model, split into lobes and inner structures.'),
  detected: shot('holohand/object-detected', 1280, 720, 'An “Object detected” card reading Sandwich, medium confidence, 60 percent, with the choice to show the hologram or say it is wrong.', 'It wasn’t sure about this one, so it asked.'),
}

const jarvis = {
  ui: shot('jarvis/interface', 2000, 902, 'The J.A.R.V.I.S. interface: a bright ring among green particles, connected systems on the left, and the exchange “start screen recording”, “Recording now, sir.”', 'I asked it to record the screen. The recording badge is at the top.'),
  reactor: shot('jarvis/boot-reactor', 2000, 1250, 'The start-up sequence: a progress bar above a reactor with a glowing triangle.', 'The start-up sequence.'),
  reticle: shot('jarvis/boot-reticle', 2000, 1250, 'Concentric dashed rings resolving into the name J.A.R.V.I.S.', 'The name appearing as it starts up.'),
}

const vital = {
  chart: shot('vital/patient-chart', 2000, 1250, 'VITAL OS with a fictional patient’s chart open: allergies, medications, problems and vitals.', '“Pull up Robert Chen chart”, typed or spoken, opens the record. The patient is made up.'),
  answer: shot('vital/command-answer', 2000, 1250, 'VITAL OS answering a question about medications and allergies, with only the requested data expanded.', 'Asking for medications and allergies opens just those sections.'),
  roster: shot('vital/patient-roster', 2000, 1250, 'A table of fictional emergency patients with room, chief concern and triage level.', 'The patient roster with triage levels.'),
  analytics: shot('vital/analytics', 2000, 1250, 'Charts of triage levels, patients by unit and age groups.', 'Triage mix and unit load.'),
}

export const projects: Project[] = [
  {
    slug: 'vela',
    name: 'Vela',
    year: '2026',
    award: 'First place at the Experience Ventures Hackathon. We qualified for nationals in Calgary.',
    summary: 'An app and a printed card that help new mothers check warning signs at home. She takes a photo beside the card, the app measures it, and her nurse sees who needs help first.',
    credit: 'Built by a team of four: Krish Shah, Gurkirat Singh Ater, Nonit Gupta and Kaden Najarali.',
    role: 'I co-built the web app: the screens for the mother, her nurse and her family.',
    contributions: [
      'Co-built the web app and its three screens, for the mother, the nurse and the family.',
      'Worked with the team on where each concern gets sent, using the postpartum warning signs Ontario publishes.',
      'Helped ship the photo measuring, the nurse’s list and the tests that run on every pull request.',
    ],
    features: [
      { title: 'Measures from a photo', body: 'She takes a photo of a clot or pad next to the printed card, and the phone works out its real size. The photo isn’t uploaded to measure it.' },
      { title: 'A list for the nurse', body: 'The most urgent person is at the top, with the reason and what to do next.' },
      { title: 'Family can help', body: 'If she stops checking in, family get a short message. It doesn’t include health details she hasn’t shared.' },
      { title: 'Uses published rules', body: 'The limits come from Ontario’s PCMCH warning-sign sheet. The app measures, and a nurse decides.' },
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Vitest', 'Playwright', 'GitHub Actions'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/GurkiratA/Experience-Ventures-Hackathon-Project' }],
    shirt: { no: 9, back: 'VELA', what: 'Check-ins for new mothers' },
    cover: vela.nurse,
    study: {
      overview: 'Vela is for the first six weeks after a mother leaves the hospital. She does a short check-in every day and has a printed card to measure things against. Her nurse and the family or friends she picks each get their own screen.',
      problem: 'New mothers are sent home with a list of warning signs that are hard to judge. One of them is “a clot larger than an egg”. That’s a measurement, but most people have to guess it, at home and tired.',
      motivation: 'The hackathon challenge was to help mothers notice a problem, tell someone and get to the right help. We split that into three screens, one for each person involved.',
      solution: 'Each check-in question is one tap. For bleeding, she puts the card next to what she sees and takes a photo. Vela measures it, compares it with the published limit and tells her what to do. The result goes to her nurse’s list, and her family gets a message if she goes quiet for two days.',
      architecture: {
        text: 'It all runs in the browser, so we could demo it without internet. The three screens share the same data, and each medical rule sits next to the source it came from.',
        steps: [
          { name: 'Photo', detail: 'The card and the subject together' },
          { name: 'Find the card', detail: 'Four corner marks' },
          { name: 'Get the scale', detail: 'A homography for each photo' },
          { name: 'Check the rule', detail: 'Published limits' },
          { name: 'Send it on', detail: 'Nurse’s list or 911 screen' },
        ],
      },
      challenges: [
        { title: 'Measuring from a normal phone photo', body: 'People don’t hold a phone straight. The card has a mark in each corner, so the app can work out the angle, flatten the picture to millimetres and fix the colour using the white of the card.' },
        { title: 'When the photo isn’t good enough', body: 'If the app can’t see the card properly, or can’t find a clear outline, it tells her that and she compares by eye with the card.' },
        { title: 'Medical rules', body: 'There’s no AI talking to the mother or deciding how urgent she is. Our notes also say that measuring from photos would probably need a medical-device licence before anyone used it for real.' },
      ],
      results: [
        'First place at the Experience Ventures Hackathon at Conestoga College in November 2026. We qualified for the national event in Calgary.',
        'On our 16 generated test photos, clot width was off by 0.22 mm on average and 0.49 mm at worst. It refused to measure 2 of them.',
        'It’s a prototype with made-up data, not something to use on patients.',
      ],
      shots: [vela.three, vela.photo, vela.checkin, vela.circle, vela.card],
    },
  },
  {
    slug: 'mediq',
    name: 'M.E.D.I.Q.',
    year: '2026',
    award: 'Second place at Hacktoberfest Hack Day, run by Hacktoberfest Guelph and GDG on Campus Guelph.',
    summary: 'A hospital assistant you talk to. It opens charts, checks medications and writes up notes, but only a clinician can save them.',
    credit: 'Built by a team of four: Krish Shah, Soumya Patel, Gurkirat Singh Ater and Agamjyot Singh. The voice and interface engine started from the open-source J.A.R.V.I.S. by Aditya Dewaskar.',
    role: 'I designed the part that makes a clinician approve every change, and wrote the voice check.',
    contributions: [
      'Designed the approval system: permissions, roles, a clinician’s review before anything is saved, and a log of every change.',
      'Wrote the voice check, which runs on the device. I made it a month earlier for my J.A.R.V.I.S. project and we reused it here.',
      'Co-built the rest of the assistant with the team.',
    ],
    features: [
      { title: 'Hands-free', body: 'Say the wake word and talk. You can interrupt it, and move windows around with your hands in front of the camera.' },
      { title: 'Writes up notes', body: 'Say the note out loud and it comes back as a SOAP note, ready to review.' },
      { title: 'Checks medications', body: 'It compares a patient’s medications with each other and with their allergies.' },
      { title: 'Different roles', body: 'A nurse can draft a note but not a prescription. The server checks this, not just the screen.' },
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'Three.js', 'GLSL', 'Claude Agent SDK', 'Model Context Protocol', 'MediaPipe'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/GurkiratA/MEDIQ' }],
    shirt: { no: 1, back: 'MEDIQ', what: 'Hospital assistant you talk to' },
    cover: mediq.chart,
    study: {
      overview: 'M.E.D.I.Q. opens charts, checks drug interactions, tells you how many beds are free and drafts notes, all by voice. There’s also a normal dashboard behind it.',
      problem: 'Charting takes time away from patients, and typing with gloves on is awkward. A voice assistant helps with that, but you don’t want an AI changing medical records by itself.',
      motivation: 'We wanted something hands-free that nobody had to worry about. So we spent as much time on who can approve what as we did on the voice part.',
      solution: 'The assistant can look things up and suggest changes. A suggestion goes to a Review tab with any warnings on it. It’s only saved when a signed-in clinician presses Confirm.',
      architecture: {
        text: 'The browser does the voice, hand gestures and 3D. A Node.js server runs the assistant and holds the data. Confirm is a button on the dashboard, and the assistant has no way to press it.',
        steps: [
          { name: 'Listen', detail: 'Wake word, detected locally' },
          { name: 'Work it out', detail: 'Agent SDK or a local engine' },
          { name: 'Suggest', detail: 'A draft, with warnings' },
          { name: 'Confirm', detail: 'A clinician with the right role' },
          { name: 'Save', detail: 'Written and logged' },
        ],
      },
      challenges: [
        { title: 'Keeping the AI from approving its own work', body: 'It has a tool to suggest a change and none to save one. Saving is a separate message that only the dashboard can send.' },
        { title: 'Working without the cloud', body: 'If the AI model isn’t available, a simpler local engine answers from the same patient data. That way a bad connection couldn’t break our demo.' },
        { title: 'Knowing who’s talking', body: 'Once you’ve recorded your voice, it compares everything it hears with that recording. Other voices are ignored.' },
      ],
      results: [
        'Second place at Hacktoberfest Hack Day in Guelph, October 2026.',
        'You can run it from GitHub with two commands and no API key.',
        'It’s a prototype with made-up patients, not a medical device.',
      ],
      shots: [mediq.review, mediq.dashboard, mediq.hud, mediq.rooms, mediq.meds],
    },
  },
  {
    slug: 'holohand',
    name: 'HoloHand',
    year: '2026',
    summary: 'Hold something up to your webcam and it shows a 3D model of it. Open your hand and the model comes apart.',
    credit: 'I made this one on my own.',
    role: 'All of it. I made this one on my own.',
    contributions: [
      'Built the webcam app that recognizes what you’re holding and puts a 3D model over it.',
      'Wrote the hand gestures, including how it adjusts to each person’s hand.',
      'Wrote the shaders, and the small server that checks what the AI models send back.',
    ],
    features: [
      { title: 'Open your hand to take it apart', body: 'The wider you open it, the further the parts move.' },
      { title: 'Ten gestures', body: 'Point to pick a part, pinch to pull it out, swipe to spin it, use two hands to zoom.' },
      { title: 'Runs on your computer', body: 'MediaPipe and EfficientNet run in the browser. You can add a cloud model if you want to.' },
      { title: 'Use your own model', body: 'Upload any GLB file and it splits into labelled parts.' },
    ],
    stack: ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'GLSL', 'MediaPipe', 'Express', 'Zod'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/GurkiratA/HoloHand-Hologram' }],
    shirt: { no: 10, back: 'HOLOHAND', what: '3D models you move by hand' },
    cover: holo.hand,
    study: {
      overview: 'HoloHand uses your webcam to show you the inside of things. It works out what you’re holding, puts a 3D model over the video, and lets you take it apart with your hands.',
      problem: 'Exploded diagrams are a good way to see how a machine works, but they’re flat. Most 3D viewers fix that and then make you learn a lot of mouse controls.',
      motivation: 'I wanted to try controlling 3D with just my hands. Opening your hand to open the model felt like the obvious place to start.',
      solution: 'The app follows 21 points on each hand. How open your hand is sets how far apart the parts are. Pointing at a part holds it still, and pinching pulls it out so you can look closer.',
      architecture: {
        text: 'Hand tracking runs on every frame. Recognizing the object is slower, so it runs separately and doesn’t hold up the picture.',
        steps: [
          { name: 'Camera', detail: 'Live webcam video' },
          { name: 'Hands', detail: 'MediaPipe landmarks' },
          { name: 'Object', detail: 'EfficientDet, then EfficientNet' },
          { name: 'Model', detail: 'Detailed, simple or just a label' },
          { name: 'Hologram', detail: 'Shaders and the exploded view' },
        ],
      },
      challenges: [
        { title: 'Gestures going off by accident', body: 'You have to hold a pose for about 110 milliseconds before it counts, and only one gesture works at a time. It also ignores a fist that was never open, so just holding an object doesn’t set anything off.' },
        { title: 'Getting the object wrong', body: 'Four of the last seven frames have to agree before it decides. If it isn’t sure, it asks you. It doesn’t guess brands, and simple models are labelled as approximate.' },
        { title: 'Parts flying off in odd directions', body: 'Each part also moves with the part it’s attached to. On the Formula 1 car, the front wheels move forward with the front end and out to the sides.' },
      ],
      results: [
        'Hand tracking, recognition and all the gestures work in the browser with no API key.',
        'It comes with a detailed Formula 1 car, radial engine and brain, plus 20 simpler models for other objects.',
        'All 57 automated tests pass. They cover the recognition and gesture code.',
      ],
      shots: [holo.f1, holo.engine, holo.brain, holo.detected],
    },
  },
  {
    slug: 'jarvis',
    name: 'J.A.R.V.I.S.',
    year: '2026',
    summary: 'A voice assistant that only answers voices it knows. It can search the web, open files and record your screen.',
    credit: 'I built on the open-source J.A.R.V.I.S. by Aditya Dewaskar (MIT licence). The original interface, voice loop and connection to the AI are Aditya’s.',
    role: 'I added the voice check, screen recording and new tools to an open-source assistant.',
    contributions: [
      'Added a voice check that runs on the device, so it only listens to people it knows.',
      'Added screenshots and screen recording when you ask for them.',
      'Added tools for files, images, GIFs, video and web search, and panels that stay open until you close them.',
      'Added waking it up by voice from the start screen, and a separate permission for sending email.',
    ],
    features: [
      { title: 'Only listens to you', body: 'Once you’ve recorded your voice, anyone else is ignored before the AI hears them.' },
      { title: 'You can interrupt it', body: 'Start talking and it stops. That part runs on your computer, so there’s no wait.' },
      { title: 'Does real things', body: 'It connects to web search, files, media and other services through the Model Context Protocol.' },
      { title: 'Asks for permission', body: 'It can’t send, delete or change anything unless you’ve turned that on.' },
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'Three.js', 'GLSL', 'Claude Agent SDK', 'Model Context Protocol', 'ONNX Runtime'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/GurkiratA/JARVIS' }],
    shirt: { no: 6, back: 'JARVIS', what: 'Assistant that knows your voice' },
    cover: jarvis.ui,
    study: {
      overview: 'J.A.R.V.I.S. is a voice assistant with a hologram-style screen. The browser listens and talks, and a small Node.js program on your computer does the work. I started from an open-source version and added to it.',
      problem: 'If a voice assistant can open your files, then anyone in the room can open your files. The version I started from also couldn’t see the screen, and its panels closed every time you asked something new.',
      motivation: 'I wanted one I could leave running all day. So it had to know my voice, and not do anything risky unless I’d allowed it.',
      solution: 'I put a voice check in front of the AI, added screen recording, and gave it more tools for files and media. Panels now stay open until you close them.',
      architecture: {
        text: 'The browser and the local program talk over a WebSocket. What you say is turned into text, checked against the voices it knows, and then sent to the AI. Every tool goes through the same permission check.',
        steps: [
          { name: 'Wake', detail: '“Hey Jarvis”' },
          { name: 'Check the voice', detail: 'On your computer' },
          { name: 'Work it out', detail: 'Claude Agent SDK' },
          { name: 'Check permission', detail: 'Read-only unless allowed' },
          { name: 'Answer', detail: 'Voice and panels' },
        ],
      },
      challenges: [
        { title: 'Voices in the same family', body: 'With the model’s suggested setting, it thought a parent and child were the same person. I made it stricter. Sometimes you have to repeat yourself, but that’s better than letting the wrong person in.' },
        { title: 'Recording the screen', body: 'Browsers always ask before they share your screen. The local program doesn’t have that limit, so it records with FFmpeg instead. This only works on Windows for now.' },
        { title: 'Old voice recordings', body: 'A saved voice only works with the model that made it. If the model changes, the old one is refused, so it never compares two different things.' },
      ],
      results: [
        'My main update added about 3,500 lines across 39 files.',
        'We reused the voice check in M.E.D.I.Q., which came second at Hacktoberfest Hack Day.',
      ],
      shots: [jarvis.reactor, jarvis.reticle],
    },
  },
  {
    slug: 'vital',
    name: 'VITAL OS',
    year: '2026',
    summary: 'Ask for an ER patient’s chart out loud and it opens.',
    credit: 'A hackathon team project. The public commits are under my teammate Moosa Alam’s account.',
    role: 'I did the front end, made the presentation and gave the pitch.',
    contributions: ['Did the front end, the screens that staff see and talk to.', 'Put together the team’s presentation.', 'Gave the pitch.'],
    features: [
      { title: 'Just ask', body: 'Say or type what you want and it opens the patient’s record.' },
      { title: 'Shows what you asked for', body: 'If you ask about medications, it opens medications and not the whole chart.' },
      { title: 'A full dashboard', body: 'A patient list, visits, reports and charts, all with made-up patients.' },
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Groq API', 'Web Speech API'],
    links: [
      { label: 'Live demo', href: 'https://vital-one-tau.vercel.app' },
      { label: 'Code on GitHub', href: 'https://github.com/GurkiratA/VITAL' },
    ],
    cover: vital.chart,
    shirt: { no: 8, back: 'VITAL OS', what: 'ER charts by voice' },
    study: {
      overview: 'VITAL OS is for emergency room staff. You ask about a patient, it shows the answer on a dashboard and reads it out loud.',
      problem: 'In an ER, looking something up means stopping, finding a computer and clicking through a record.',
      motivation: 'We wanted staff to be able to ask while they kept working.',
      solution: 'The browser turns speech into text. If you’re asking for a chart, it comes straight from the record. Other questions go to an AI model. The answer shows up on screen and is read out.',
      architecture: {
        text: 'It’s a Next.js app, and the patient data sits behind its own API. The browser handles both the listening and the talking.',
        steps: [
          { name: 'Hear', detail: 'Browser speech recognition' },
          { name: 'Sort', detail: 'A chart or a question' },
          { name: 'Look it up', detail: 'The record, or Llama on Groq' },
          { name: 'Answer', detail: 'On screen and out loud' },
        ],
      },
      challenges: [
        { title: '“Show his medications” and “give him medication”', body: 'Those two sound almost the same to a computer, and mean very different things. The final version keeps looking something up separate from ordering it.' },
      ],
      results: ['It’s online and you can try it. Opening a chart works even without the AI model.', 'We built it in May 2026 with made-up patients.'],
      shots: [vital.answer, vital.roster, vital.analytics],
    },
  },
  {
    slug: 'genomic-parser',
    name: 'Genomic Data Parser',
    year: '2025',
    summary: 'A C program that loads DNA records from a CSV file, searches them and lets you add or delete some.',
    credit: 'An assignment for my first-year C course at the University of Guelph. The course gave us the test program and header file.',
    role: 'I wrote all of the database functions, for my first-year C course.',
    contributions: ['Wrote all of the database functions: loading, searching, adding and deleting records, and freeing the memory.'],
    features: [
      { title: 'Uses only the memory it needs', body: 'It counts the records first, then sets aside enough space for them.' },
      { title: 'Search and stats', body: 'It finds the longest sequence, counts each class and works out the average length.' },
      { title: 'Add and delete', body: 'You can change the records after they’re loaded, and the array resizes to fit.' },
    ],
    stack: ['C', 'Linux', 'GCC', 'Valgrind'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/GurkiratA/Genomic-Data-Parser-DNA-CSV-Analysis-Tool' }],
    shirt: { no: 4, back: 'GENOMIC', what: 'DNA records in C' },
    study: {
      overview: 'It’s a command-line program that reads DNA records from a file, reports on them, and lets you add or remove some.',
      problem: 'Some sequences are a dozen characters long and some are over two thousand. If you give them all the same space, you either waste memory or cut some off.',
      motivation: 'In C you have to free your own memory. This assignment was my practice at doing that properly and checking that I had.',
      solution: 'It reads the file twice, once to count the records and once to store them. Each sequence gets its own piece of memory, and all of it is freed at the end.',
      architecture: {
        text: 'There’s one array of records, and each record points to its own sequence. Every function works on that array.',
        steps: [
          { name: 'Count', detail: 'First time through the file' },
          { name: 'Load', detail: 'Memory for each sequence' },
          { name: 'Report', detail: 'Length, class and average' },
          { name: 'Edit', detail: 'Add and delete records' },
          { name: 'Free', detail: 'Give the memory back' },
        ],
      },
      challenges: [
        { title: 'Deleting from the middle', body: 'You have to free the sequence, close the gap and shrink the array, in that order. If the record doesn’t exist, nothing changes.' },
      ],
      results: ['It loads all 199 records in the sample file. The longest one is 2,082 characters.', 'I checked it with Valgrind: 208 allocations, 208 frees, no leaks.'],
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
    summary: 'Two-player checkers in the terminal, with forced captures and multi-jumps.',
    credit: 'I made this one on my own.',
    role: 'All of it. I made this one on my own.',
    contributions: ['Wrote the board, the move rules, the multi-jumps and the input handling.'],
    features: [
      { title: 'You have to jump', body: 'If you can capture, you must, and you have to finish the whole chain.' },
      { title: 'Kings', body: 'A piece that reaches the far row becomes a king, and that ends the turn.' },
      { title: 'Handles bad input', body: 'If a move isn’t allowed, it tells you why and asks again.' },
    ],
    stack: ['Java'],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/GurkiratA/Java-Checkers-Game' }],
    shirt: { no: 5, back: 'CHECKERS', what: 'Checkers in Java' },
    study: {
      overview: 'It’s a full game of American checkers for two people sharing a keyboard.',
      problem: 'Checkers looks simple until you have to write the rules down. Forced captures, multi-jumps and kings all affect each other.',
      motivation: 'It was good practice. If I got a rule wrong, I could see it on the board right away.',
      solution: 'Every move is checked before anything on the board changes. If there’s a capture anywhere, it won’t let you do another move.',
      architecture: {
        text: 'One class keeps track of the board. The rest just reads what you type and prints the result.',
        steps: [
          { name: 'Read', detail: 'A square, such as B6' },
          { name: 'Check', detail: 'Direction, square and captures' },
          { name: 'Move', detail: 'Finish any multi-jump' },
          { name: 'Crown', detail: 'Make a king, end the turn' },
        ],
      },
      challenges: [
        { title: 'Knowing when the game is over', body: 'You also lose if you still have pieces but can’t move any of them. The game checks for that at the start of every turn.' },
      ],
      results: ['You can play a whole game in any terminal with Java 8 or later.'],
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
