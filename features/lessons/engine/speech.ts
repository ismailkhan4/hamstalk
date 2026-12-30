import type { HeardWord } from "@/lib/stt/elevenlabs"

import type { SpeakExercise } from "../schema"
import type { Verdict } from "./attempt"

/**
 * Grading a spoken answer from its transcript. Speech recognition is never perfect, least of all
 * for a beginner on a phone mic, so this is lenient: punctuation, case and filler words don't
 * matter, one letter off in a longer word still counts, and four words in five is a pass.
 */

/** Share of the line's words that must be heard. */
export const SPEECH_PASS = 0.8

/** Below this confidence (about 55%) a heard word is marked "say it again", but still counts. */
export const UNSURE_LOGPROB = Math.log(0.55)

const ONES = [
  "null",
  "eins",
  "zwei",
  "drei",
  "vier",
  "fünf",
  "sechs",
  "sieben",
  "acht",
  "neun",
  "zehn",
  "elf",
  "zwölf",
  "dreizehn",
  "vierzehn",
  "fünfzehn",
  "sechzehn",
  "siebzehn",
  "achtzehn",
  "neunzehn",
]
const TENS = [
  "",
  "",
  "zwanzig",
  "dreißig",
  "vierzig",
  "fünfzig",
  "sechzig",
  "siebzig",
  "achtzig",
  "neunzig",
]

/**
 * A number from 0 to 999 as one German word: 42 is "zweiundvierzig", ones before tens. Speech
 * recognition writes numbers either way, so both sides are compared as words.
 */
export function germanNumber(n: number): string {
  if (n < 20) return ONES[n]!
  if (n < 100) {
    const one = n % 10
    const ten = TENS[Math.floor(n / 10)]!
    return one === 0 ? ten : `${one === 1 ? "ein" : ONES[one]}und${ten}`
  }
  const rest = n % 100
  const hundreds = Math.floor(n / 100)
  return `${hundreds === 1 ? "" : ONES[hundreds]}hundert${rest ? germanNumber(rest) : ""}`
}

const FR_ONES =
  "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf".split(
    " "
  )
const FR_TENS = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"]

/** A number from 0 to 999 in French words: 71 is "soixante et onze", 80 "quatre-vingts". */
export function frenchNumber(n: number): string {
  if (n < 20) return FR_ONES[n]!
  if (n < 70) {
    const one = n % 10
    const ten = FR_TENS[Math.floor(n / 10)]!
    return one === 0
      ? ten
      : one === 1
        ? `${ten} et un`
        : `${ten}-${FR_ONES[one]}`
  }
  if (n === 71) return "soixante et onze"
  if (n < 80) return `soixante-${FR_ONES[n - 60]}`
  if (n < 100)
    return n === 80 ? "quatre-vingts" : `quatre-vingt-${FR_ONES[n - 80]}`
  const rest = n % 100
  const hundreds = Math.floor(n / 100)
  const hundred = `${hundreds === 1 ? "" : `${FR_ONES[hundreds]} `}cent`
  return rest
    ? `${hundred} ${frenchNumber(rest)}`
    : `${hundred}${hundreds > 1 ? "s" : ""}`
}

/** Languages whose numbers can be compared as words. In others, digits must match digits. */
const NUMBER_WORDS: Record<string, (n: number) => string> = {
  de: germanNumber,
  fr: frenchNumber,
}

function plainLetters(text: string, lang: string) {
  if (lang !== "de") return text.replaceAll("’", "'")
  return text
    .replaceAll("ß", "ss")
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue")
}

/**
 * Lower case, in German ß as ss, umlauts as ae/oe/ue (so "Buero" = "Büro"), no punctuation, and numbers up
 * to 999 as words ("8 Uhr" = "acht Uhr", "Ticket 42" = "Ticket zweiundvierzig"). Phone-style
 * digits ("0151") become one word per digit, and zwo, the phone word for two, counts as zwei.
 */
export function speechWords(text: string, lang: string): string[] {
  const numberWords = NUMBER_WORDS[lang]
  return plainLetters(text.normalize("NFC").toLocaleLowerCase(lang), lang)
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .split(/[\s-]+/)
    .map((word) => word.replace(/^'+|'+$/g, ""))
    .filter(Boolean)
    .flatMap((word) => {
      if (!/^\d+$/.test(word))
        return [lang === "de" && word === "zwo" ? "zwei" : word]
      if (!numberWords) return [word]
      // Phone numbers and codes ("0151") are read digit by digit, other numbers as a whole.
      const digits =
        word.length > 3 || (word.length > 1 && word.startsWith("0"))
      return (digits ? [...word].map(Number) : [Number(word)]).flatMap((n) =>
        speechWords(numberWords(n), lang)
      )
    })
}

function oneEditApart(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  let j = 0
  let edits = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++
      j++
      continue
    }
    if (++edits > 1) return false
    if (a.length > b.length) i++
    else if (b.length > a.length) j++
    else {
      i++
      j++
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1
}

function close(expected: string, heard: string) {
  return (
    expected === heard ||
    (expected.length >= 5 && oneEditApart(expected, heard))
  )
}

export type WordResult = {
  /** The word as written in the line. */
  text: string
  status: "heard" | "unsure" | "missed"
}

export type SpeechGrade = {
  verdict: Verdict
  words: WordResult[]
  score: number
}

/** Matches one written line against what was heard, keeping word order (a longest common subsequence). */
function gradeLine(
  line: string,
  heard: HeardWord[],
  lang: string
): SpeechGrade {
  const shown = line
    .split(/\s+/)
    .filter((word) => speechWords(word, lang).length)
  // A written word can be several spoken ones ("0151", "quatre-vingts"): it needs all of them.
  const expected = shown.flatMap((word, owner) =>
    speechWords(word, lang).map((text) => ({ text, owner }))
  )
  // One heard word can be several spoken ones ("0151" is four digits), each as sure as the whole.
  const said = heard.flatMap((word) =>
    speechWords(word.text, lang).map((part) => ({
      word: part,
      logprob: word.logprob,
    }))
  )

  const rows = expected.length + 1
  const cols = said.length + 1
  const table: number[][] = Array.from({ length: rows }, () =>
    Array<number>(cols).fill(0)
  )
  for (let i = expected.length - 1; i >= 0; i--)
    for (let j = said.length - 1; j >= 0; j--)
      table[i]![j] = close(expected[i]!.text, said[j]!.word)
        ? table[i + 1]![j + 1]! + 1
        : Math.max(table[i + 1]![j]!, table[i]![j + 1]!)

  const words: WordResult[] = shown.map((text) => ({ text, status: "heard" }))
  const mark = (owner: number, status: "unsure" | "missed") => {
    if (words[owner]!.status !== "missed") words[owner]!.status = status
  }
  let i = 0
  let j = 0
  while (i < expected.length) {
    const { text, owner } = expected[i]!
    if (j < said.length && close(text, said[j]!.word)) {
      const sure = said[j]!.logprob >= UNSURE_LOGPROB
      if (text !== said[j]!.word || !sure) mark(owner, "unsure")
      i++
      j++
    } else if (j < said.length && table[i]![j + 1]! >= table[i + 1]![j]!) {
      j++
    } else {
      mark(owner, "missed")
      i++
    }
  }

  const matched = words.filter((word) => word.status !== "missed").length
  const score = words.length ? matched / words.length : 0
  return { verdict: score >= SPEECH_PASS ? "correct" : "wrong", words, score }
}

/** The best match among the line and its accepted alternatives. Word marks are always for the line. */
export function gradeSpeech(
  exercise: Pick<SpeakExercise, "target" | "accept">,
  heard: HeardWord[],
  lang: string
): SpeechGrade {
  const main = gradeLine(exercise.target, heard, lang)
  if (main.verdict === "correct") return main
  const alternative = exercise.accept.some(
    (line) => gradeLine(line, heard, lang).verdict === "correct"
  )
  return alternative
    ? {
        ...main,
        verdict: "correct",
        words: main.words.map((word) => ({ ...word, status: "heard" })),
      }
    : main
}
