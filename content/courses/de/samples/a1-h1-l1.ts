import type { Lesson } from "@/features/lessons/schema"

const sabine = { person: "sw", initials: "SW", label: "Sabine · ward manager" }
const emre = { person: "ek", initials: "EK", label: "Emre · nurse" }
const patient = { person: "fl", initials: "FL", label: "Frau Lorenz · patient" }

/** Sample. Hospital story, Unit 1 · Lesson 1: the first shift. German must be checked by a nurse. */
export const hospitalSample: Lesson = {
  id: "a1-h1-l1",
  kind: "lesson",
  title: "Guten Morgen, Station 3",
  titleInTarget: true,
  titleEn: "Good morning, ward 3",
  goal: "Greet your ward and a patient on your first shift.",
  minutes: 5,
  xp: 30,
  focus: "Guten Morgen · Ich bin … · die Station",
  intro: {
    speaker: { person: "sw", initials: "SW" },
    target: "Guten Morgen!",
    native:
      "Sabine Wolf runs ward 3 at Klinikum Lindenhof. Your nursing training starts today.",
  },
  phrases: ["Guten Morgen", "Ich bin …"],
  vocabulary: [
    {
      article: "die",
      word: "Station",
      native: "ward",
      example: { target: "Das ist die Station.", native: "This is the ward." },
    },
    {
      article: "das",
      word: "Zimmer",
      native: "room",
      example: { target: "Das ist das Zimmer.", native: "This is the room." },
    },
  ],
  practised: ["Guten Morgen", "Ich bin …"],
  canDo: ["Greet the ward team", "Tell a patient your name"],
  exercises: [
    {
      type: "discover",
      kind: "New phrases",
      title: "Early shift on ward 3",
      sub: "Play each line as often as you like.",
      lines: [
        {
          speaker: sabine,
          target: "Guten Morgen!",
          native: "Good morning!",
        },
        {
          speaker: emre,
          target: "die Station",
          native: "the ward",
          article: "die",
        },
        {
          speaker: { person: "me", initials: "%I", label: "You" },
          target: "Ich bin %N.",
          native: "I’m %N.",
        },
      ],
    },
    {
      type: "choice",
      variant: "fill",
      kind: "Fill in",
      prompt: "Emre shows you the ward. Complete the sentence.",
      optionsLanguage: "target",
      options: ["der", "die", "das"],
      correct: 1,
      alternatives: [],
      fill: { before: "Das ist", after: "Station." },
      feedback: {
        right: "Station is feminine: die Station.",
        alternative: {},
        wrong: {
          "0": "Der is for masculine words. Station is feminine.",
          "2": "Das is for neuter words. Station is feminine.",
        },
      },
      topic: "Articles",
    },
    {
      type: "build",
      kind: "Build",
      prompt: "Tell the patient who you are",
      sub: "Good morning, I’m %N.",
      tiles: ["bin", "Guten Morgen,", "%N.", "ich"],
      answer: [1, 3, 0, 2],
      feedback: {
        right: "A greeting and your name: a good start with any patient.",
        wrong: "Start with Guten Morgen, then: ich bin %N.",
      },
      topic: "Introductions",
    },
    {
      type: "conversation",
      kind: "Conversation",
      prompt: "Your first patient",
      sub: "Answer on ward 3.",
      turns: [
        {
          speaker: emre,
          line: "Guten Morgen! Ich bin Emre.",
          translation: "Good morning! I’m Emre.",
          task: "Greet him and say your name.",
          options: [
            {
              target: "Guten Morgen! Ich bin %N.",
              native: "Good morning! I’m %N.",
            },
            { target: "Auf Wiedersehen!", native: "Goodbye!" },
          ],
          correct: 0,
          alternatives: [],
          feedback: {
            right: "Now your team knows your name.",
            alternative: {},
            wrong: { "1": "That’s goodbye, and your shift has just begun." },
          },
        },
        {
          speaker: patient,
          line: "Guten Morgen!",
          translation: "Good morning!",
          task: "Greet Frau Lorenz politely.",
          options: [
            { target: "Tschüss!", native: "Bye!" },
            {
              target: "Guten Morgen, Frau Lorenz!",
              native: "Good morning, Mrs Lorenz!",
            },
          ],
          correct: 1,
          alternatives: [],
          feedback: {
            right: "Frau and the surname is polite with patients.",
            alternative: {},
            wrong: { "0": "Tschüss is a friendly goodbye." },
          },
        },
      ],
      closing: {
        speaker: sabine,
        target: "Sehr gut!",
        native: "Very good!",
      },
      topic: "Greetings",
    },
  ],
}
