"use client"

import { useCallback, useEffect, useSyncExternalStore } from "react"

import type { Course } from "@/content/courses"
import { useCourse } from "@/content/courses/context"

export type SpeechStatus = "checking" | "ready" | "unavailable"

const VOICE_WAIT_MS = 2500
let waitedForVoices = false

function synth() {
  return typeof window !== "undefined" && "speechSynthesis" in window
    ? window.speechSynthesis
    : null
}

/** A voice for the course's language: a local one for its main locale if there is one. */
function targetVoice({ lang, locale }: Course) {
  const matching = (synth()?.getVoices() ?? []).filter((voice) =>
    voice.lang.toLowerCase().startsWith(lang)
  )
  return (
    matching.find((voice) => voice.lang === locale && voice.localService) ??
    matching[0] ??
    null
  )
}

function subscribe(onChange: () => void) {
  const speech = synth()
  if (!speech) return () => {}
  speech.addEventListener("voiceschanged", onChange)
  // Some browsers load voices late and never fire voiceschanged when there are none.
  const timer = window.setTimeout(() => {
    waitedForVoices = true
    onChange()
  }, VOICE_WAIT_MS)
  return () => {
    speech.removeEventListener("voiceschanged", onChange)
    window.clearTimeout(timer)
  }
}

function getStatus(course: Course): SpeechStatus {
  if (!synth()) return "unavailable"
  if (targetVoice(course)) return "ready"
  return waitedForVoices ? "unavailable" : "checking"
}

/**
 * Speech in the course's language from the browser's own voices. When no such voice is installed
 * the status is "unavailable" and callers offer the transcript instead of pretending to play.
 */
export function useCourseSpeech() {
  const course = useCourse()
  const status = useSyncExternalStore(
    subscribe,
    () => getStatus(course),
    () => "checking" as const
  )

  useEffect(() => () => synth()?.cancel(), [])

  const speak = useCallback(
    (text: string, rate = 1) => {
      const speech = synth()
      const voice = targetVoice(course)
      if (!speech || !voice) return Promise.resolve(false)
      speech.cancel()
      return new Promise<boolean>((resolve) => {
        const utterance = new SpeechSynthesisUtterance(text)
        utterance.voice = voice
        utterance.lang = voice.lang
        utterance.rate = rate
        utterance.onend = () => resolve(true)
        utterance.onerror = () => resolve(false)
        speech.speak(utterance)
      })
    },
    [course]
  )

  const stop = useCallback(() => synth()?.cancel(), [])

  return { status, speak, stop }
}
