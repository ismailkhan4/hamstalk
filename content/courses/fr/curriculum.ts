import { lessonsPlanned, type Level } from "../map"

/** The French course map, as a sample: one unit with one written lesson. */
export const levels: Level[] = [
  {
    code: "A1",
    name: "Beginner foundations",
    description: "Sounds, greetings and your first sentences at work.",
    units: [
      {
        id: "fr-a1-u1",
        level: "A1",
        number: 1,
        title: "First day at work",
        summary: "Bonjour, Au revoir and your name.",
        lessons: [
          {
            id: "fr-a1-u1-l1",
            title: "Bonjour !",
            titleInTarget: true,
            goal: "Say hello and goodbye: Bonjour, Salut, Au revoir.",
            minutes: 6,
            exercises: 8,
            kind: "lesson",
          },
          ...lessonsPlanned(
            "fr-a1-u1",
            [
              ["Greetings for the time of day", false],
              ["Saying your name", false],
              ["Please and thank you", false],
            ],
            2
          ),
        ],
      },
    ],
    checkpoint: {
      title: "A1 checkpoint",
      summary: "Short tasks in reading, listening, writing and speaking.",
    },
  },
]
