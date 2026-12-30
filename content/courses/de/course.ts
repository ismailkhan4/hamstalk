import type { Course } from "../types"

/** German, Hamstalk's first course: from your first Hallo at Kaffeesatz GmbH towards B2. */
export const german: Course = {
  id: "de",
  language: "German",
  endonym: "Deutsch",
  lang: "de",
  country: "Germany",
  locale: "de-DE",
  phrases: {
    right: ["Richtig!", "Genau!", "Sehr gut!"],
    combo: { 3: "Super!", 5: "Fantastisch!", 7: "Unglaublich!" },
    comboBig: "Weltklasse!",
    milestones: {
      3: "Guter Start!",
      7: "Eine ganze Woche!",
      14: "Zwei Wochen!",
      30: "Ein ganzer Monat!",
      50: "Fünfzig!",
      100: "Hundert! Wahnsinn!",
    },
    milestoneOther: "Was für eine Serie!",
    lessonDone: "Lektion geschafft!",
    reviewDone: "Wiederholung geschafft!",
    unitDone: "Einheit %U geschafft!",
    greeting: "Hallo, %N!",
    welcome: "Willkommen im Team!",
    newToTeam: "Neu im Team",
    hello: "Hallo",
    morning: "Guten Morgen",
    day: "Guten Tag",
    evening: "Guten Abend",
    perfect: "Perfekt!",
    filler: "äh",
    youAreHere: "Du bist hier",
    terminus: "Endstation",
    underConstruction: "Baustelle",
    dailyPlan: "Tagesplan",
    stash: "Vorrat",
    akku: "Akku",
    akkuEmpty: "Akku leer",
    league: "Liga",
    divisions: [
      "Kreisklasse",
      "Kreisliga",
      "Bezirksliga",
      "Landesliga",
      "Verbandsliga",
      "Oberliga",
      "Regionalliga",
      "3. Liga",
      "2. Bundesliga",
      "Bundesliga",
    ],
    promoted: "Aufstieg!",
    stayed: "Klassenerhalt",
    relegated: "Abstieg",
    finalWhistle: "Abpfiff",
  },
  // Paste voice ids from your ElevenLabs Voice Library: native German voices that fit each person.
  // Characters left empty use the narrator's voice.
  voices: {
    narrator: "pFZP5JQG7iQjIQuC4Bku", // Words and prompts: clear, neutral, mid-pace
    lf: "pFZP5JQG7iQjIQuC4Bku", // Lena Fischer, team lead: calm, clear, thirties
    jk: "onwK4e9ZLuTAKqWW03F9", // Jonas Krüger, backend: quick, friendly, late twenties
    ao: "pFZP5JQG7iQjIQuC4Bku", // Aylin Öztürk, design: curious, direct
    aw: "onwK4e9ZLuTAKqWW03F9", // Anna Weber, mobile developer: young, relaxed
    mb: "onwK4e9ZLuTAKqWW03F9", // Mia Braun, reception: warm, welcoming
    bk: "onwK4e9ZLuTAKqWW03F9", // Frau Krüger, bakery: older, polite
    cm: "pFZP5JQG7iQjIQuC4Bku", // Clara Meyer, design: warm, chatty
  },
  articles: [
    { text: "der", gender: "m" },
    { text: "die", gender: "f" },
    { text: "das", gender: "n" },
  ],
  stories: [
    {
      id: "office",
      name: "Software office",
      text: "Join a small tech team: standups, tickets and coffee breaks.",
      world: { company: "Kaffeesatz GmbH", city: "Berlin" },
      about:
        "Kaffeesatz GmbH is a small software company in Berlin, made up for this course. Lena, Jonas, Aylin and Anna are your teammates. Each lesson is a moment from your working day with them, and every unit adds one line you can say at the 9:30 standup.",
      you: "Frontend, from today",
      cast: [
        {
          id: "lf",
          name: "Lena F.",
          initials: "LF",
          role: "Team lead",
          fullName: "Lena Fischer",
          note: "Team lead · speaks clearly, explains twice",
        },
        {
          id: "jk",
          name: "Jonas K.",
          initials: "JK",
          role: "Backend",
          fullName: "Jonas Krüger",
          note: "Backend · fast talker, loves a bug hunt",
        },
        {
          id: "ao",
          name: "Aylin Ö.",
          initials: "AÖ",
          role: "Design",
          fullName: "Aylin Öztürk",
          note: "Design · asks “why?”",
        },
        {
          id: "aw",
          name: "Anna W.",
          initials: "AW",
          role: "Mobile app",
          fullName: "Anna Weber",
          note: "Developer · mobile app",
        },
        { id: "mb", name: "Mia B.", initials: "MB", role: "Reception" },
        { id: "bk", name: "Frau Krüger", initials: "FK", role: "Bakery" },
        { id: "cm", name: "Clara M.", initials: "CM", role: "Design" },
      ],
    },
    {
      id: "hospital",
      name: "Hospital ward",
      text: "Start nursing training: patients, handovers and the ward team.",
      world: { company: "Klinikum Lindenhof", city: "Leipzig" },
      about:
        "Klinikum Lindenhof is a hospital in Leipzig, made up for this course. Sabine runs your ward, Emre is a nurse on your shift, and Frau Lorenz is one of your patients. Each lesson is a moment from your day on the ward.",
      you: "Nursing trainee, from today",
      cast: [
        { id: "sw", name: "Sabine Wolf", initials: "SW", role: "Ward manager" },
        { id: "ek", name: "Emre Kaya", initials: "EK", role: "Nurse" },
        { id: "fl", name: "Frau Lorenz", initials: "FL", role: "Patient" },
      ],
      wording: {
        goals: {
          interviews: {
            title: "Interviews for training or a job",
            text: "Introduce yourself and talk about your training in %L.",
            short: "Interviews",
            focus: "Introducing yourself and your training",
          },
          colleagues: {
            title: "Talking with patients and colleagues",
            text: "Greetings, questions and everyday talk on the ward.",
            short: "Patients and colleagues",
            focus: "Everyday talk on the ward",
          },
        },
        contexts: {
          standups: {
            title: "Shift handovers",
            text: "What happened, what’s next, what to watch.",
            short: "Handovers",
          },
          technical: {
            title: "Patient care",
            text: "How patients feel and what they need.",
            short: "Patient care",
          },
          interviews: {
            title: "Interviews",
            text: "Talk about yourself and your training.",
            short: "Interviews",
          },
        },
      },
    },
  ],
}
