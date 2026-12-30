import type { Lesson } from "@/features/lessons/schema"

const camille = { person: "cl", initials: "CL", label: "Camille · team lead" }
const hugo = { person: "hp", initials: "HP", label: "Hugo · backend" }

/** Sample. French Unit 1 · Lesson 1: Bonjour. Uses all eight exercise types. */
export const frenchSample: Lesson = {
  id: "fr-a1-u1-l1",
  kind: "lesson",
  title: "Bonjour !",
  titleInTarget: true,
  titleEn: "Hello!",
  goal: "Say hello and goodbye: Bonjour, Salut, Au revoir.",
  minutes: 6,
  xp: 30,
  focus: "Bonjour · Salut · Au revoir",
  intro: {
    speaker: { person: "cl", initials: "CL" },
    target: "Bonjour, %N !",
    native: "Camille leads the team at Atelier Nuage. It’s your first morning.",
  },
  phrases: ["Bonjour", "Salut", "Au revoir"],
  vocabulary: [
    {
      word: "Bonjour",
      native: "hello, good morning",
      example: { target: "Bonjour, Camille !", native: "Hello, Camille!" },
    },
    {
      article: "l’",
      word: "équipe",
      native: "team",
      example: { target: "Bonjour, l’équipe !", native: "Hello, team!" },
    },
    {
      article: "le",
      word: "bureau",
      native: "office, desk",
      example: { target: "Voici le bureau.", native: "Here is the office." },
    },
  ],
  practised: ["Bonjour", "Salut", "Au revoir"],
  canDo: ["Say hello to one person or a whole team", "Say goodbye politely"],
  exercises: [
    {
      type: "discover",
      kind: "New phrases",
      title: "Your first morning in Lyon",
      sub: "Play each line as often as you like.",
      lines: [
        {
          speaker: camille,
          target: "Bonjour !",
          native: "Hello!",
          note: "Bonjour works with everyone during the day.",
        },
        {
          speaker: hugo,
          target: "l’équipe",
          native: "the team",
          article: "l’",
        },
        {
          speaker: hugo,
          target: "Au revoir !",
          native: "Goodbye!",
        },
      ],
    },
    {
      type: "tip",
      kind: "Good to know",
      title: "Bonjour or Salut?",
      sub: "Choose by who you’re talking to.",
      columns: ["Who you’re with", "Arriving"],
      rows: [
        ["Friends and close teammates", "Salut !"],
        ["Everyone else", "Bonjour !"],
      ],
      examples: [{ target: "Salut, Hugo !", native: "Hi, Hugo!" }],
      note: "Not sure? Bonjour is always polite.",
    },
    {
      type: "choice",
      variant: "multiple-choice",
      kind: "Choose",
      prompt: "You meet Camille at 9 in the morning. What do you say?",
      optionsLanguage: "target",
      options: ["Bonjour !", "Au revoir !", "Merci !"],
      correct: 0,
      alternatives: [],
      feedback: {
        right: "Bonjour is the greeting for the day.",
        alternative: {},
        wrong: {
          "1": "Au revoir is goodbye.",
          "2": "Merci means thank you.",
        },
      },
      topic: "Greetings",
    },
    {
      type: "match",
      kind: "Match",
      prompt: "Match each phrase with its meaning",
      sub: "Tap a phrase, then its meaning.",
      pairs: [
        { phrase: "Bonjour", meaning: "hello" },
        { phrase: "Au revoir", meaning: "goodbye" },
        { phrase: "Merci", meaning: "thank you" },
      ],
      meaningOrder: ["thank you", "hello", "goodbye"],
      labels: {
        phrases: "French",
        meanings: "English",
        empty: "Choose a meaning",
        joiner: "means",
      },
      meaningsLanguage: "native",
      explanation: "Au revoir is literally “until we see each other again”.",
      topic: "Greetings",
    },
    {
      type: "build",
      kind: "Build",
      prompt: "Say hello to the whole team",
      sub: "Hello, team!",
      tiles: ["l’équipe !", "Au revoir,", "Bonjour,"],
      answer: [2, 0],
      feedback: {
        right: "L’équipe is the team.",
        wrong: "Start with the greeting: Bonjour, l’équipe !",
      },
      topic: "Greetings",
    },
    {
      type: "translate",
      kind: "Translate",
      prompt: "What does this mean?",
      source: "Au revoir, Hugo !",
      accept: ["Goodbye, Hugo!", "Bye, Hugo!"],
      feedback: {
        right: "Au revoir works with everyone.",
        wrong: "Au revoir is goodbye.",
      },
      topic: "Greetings",
    },
    {
      type: "conversation",
      kind: "Conversation",
      prompt: "Your first morning",
      sub: "Answer Camille and Hugo.",
      turns: [
        {
          speaker: camille,
          line: "Bonjour, %N !",
          translation: "Hello, %N!",
          task: "Greet her back.",
          options: [
            { target: "Bonjour, Camille !", native: "Hello, Camille!" },
            { target: "Au revoir !", native: "Goodbye!" },
          ],
          correct: 0,
          alternatives: [],
          feedback: {
            right: "A greeting gets a greeting back.",
            alternative: {},
            wrong: { "1": "Au revoir is for leaving." },
          },
        },
        {
          speaker: hugo,
          line: "Au revoir !",
          translation: "Goodbye!",
          task: "Hugo is leaving. Say goodbye.",
          options: [
            { target: "Bonjour, Hugo !", native: "Hello, Hugo!" },
            { target: "Au revoir, Hugo !", native: "Goodbye, Hugo!" },
          ],
          correct: 1,
          alternatives: [],
          feedback: {
            right: "You can add the name.",
            alternative: {},
            wrong: { "0": "Bonjour is for arriving." },
          },
        },
      ],
      closing: {
        speaker: camille,
        target: "Très bien !",
        native: "Very good!",
      },
      topic: "Greetings",
    },
    {
      type: "speak",
      kind: "Speak",
      prompt: "Say it aloud",
      target: "Bonjour, l’équipe !",
      native: "Hello, team!",
      speaker: "cl",
      accept: [],
      feedback: {
        right: "That’s how the day starts.",
        wrong: "Bon-jour, lay-keep.",
      },
      topic: "Greetings",
    },
  ],
}
