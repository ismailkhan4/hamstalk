import type { Course } from "../types"

/**
 * French, as a sample: it proves the app isn't tied to German. Its words must be checked by a fluent
 * speaker before any learner sees them. No recorded voices yet, so the browser's voice reads it.
 */
export const french: Course = {
  id: "fr",
  language: "French",
  endonym: "Français",
  lang: "fr",
  country: "France",
  locale: "fr-FR",
  phrases: {
    right: ["Exact !", "C’est ça !", "Très bien !"],
    combo: { 3: "Super !", 5: "Fantastique !", 7: "Incroyable !" },
    comboBig: "Champion !",
    milestones: {
      3: "Bon début !",
      7: "Une semaine entière !",
      14: "Deux semaines !",
      30: "Un mois entier !",
      50: "Cinquante !",
      100: "Cent ! Bravo !",
    },
    milestoneOther: "Quelle série !",
    lessonDone: "Leçon terminée !",
    reviewDone: "Révision terminée !",
    unitDone: "Unité %U terminée !",
    greeting: "Bonjour, %N !",
    welcome: "Bienvenue dans l’équipe !",
    newToTeam: "Nouvelle recrue",
    hello: "Bonjour",
    morning: "Bonjour",
    day: "Bonjour",
    evening: "Bonsoir",
    perfect: "Parfait !",
    filler: "euh",
    youAreHere: "Vous êtes ici",
    terminus: "Terminus",
    underConstruction: "En travaux",
    dailyPlan: "Plan du jour",
    stash: "Réserve",
    akku: "Batterie",
    akkuEmpty: "Batterie vide",
    league: "Ligue",
    divisions: Array.from({ length: 10 }, (_, i) => `Division ${10 - i}`),
    promoted: "Promotion !",
    stayed: "Maintien",
    relegated: "Relégation",
    finalWhistle: "Coup de sifflet final",
  },
  articles: [
    { text: "le", gender: "m" },
    { text: "la", gender: "f" },
    { text: "l’", gender: null },
  ],
  stories: [
    {
      id: "office",
      name: "Software office",
      text: "Join a small tech team and get to know everyone.",
      world: { company: "Atelier Nuage", city: "Lyon" },
      about:
        "Atelier Nuage is a small software company in Lyon, made up for this course. Camille and Hugo are your teammates. Each lesson is a moment from your working day with them.",
      you: "Frontend, from today",
      cast: [
        { id: "cl", name: "Camille L.", initials: "CL", role: "Team lead" },
        { id: "hp", name: "Hugo P.", initials: "HP", role: "Backend" },
      ],
    },
  ],
  voices: { narrator: "" },
}
