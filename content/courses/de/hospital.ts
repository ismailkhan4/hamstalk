import { lessonsPlanned, type Unit } from "../map"

/**
 * The German course's hospital story, as a sample: one unit with one written lesson. A nurse or
 * nursing teacher must check it before learners can choose it (see OPEN_STORIES in ../tracks.ts).
 */
export const hospitalUnits: Unit[] = [
  {
    id: "a1-h1",
    level: "A1",
    number: 1,
    title: "First shift on the ward",
    story: "hospital",
    summary: "Greet the ward team and a patient.",
    lessons: [
      {
        id: "a1-h1-l1",
        title: "Guten Morgen, Station 3",
        titleInTarget: true,
        goal: "Greet your ward and a patient on your first shift.",
        minutes: 5,
        exercises: 4,
        kind: "lesson",
      },
      ...lessonsPlanned(
        "a1-h1",
        [
          ["Rooms on the ward", false],
          ["Introducing yourself to patients", false],
          ["Please and thank you", false],
        ],
        2
      ),
    ],
  },
]
