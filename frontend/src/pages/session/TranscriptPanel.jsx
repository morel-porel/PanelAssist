import { useEffect, useMemo, useRef, useState } from 'react'

const TRANSCRIPT_STORAGE_KEY = 'panelassist_transcript_buffer'

function readStoredTranscript() {
  const storedTranscript = sessionStorage.getItem(TRANSCRIPT_STORAGE_KEY)

  if (!storedTranscript) {
    return []
  }

  try {
    const parsedTranscript = JSON.parse(storedTranscript)
    return Array.isArray(parsedTranscript) ? parsedTranscript : []
  } catch {
    return []
  }
}

function normalizeTranscriptEvent(eventData) {
  try {
    const parsedEvent = JSON.parse(eventData)

    if (parsedEvent.type && parsedEvent.type !== 'transcript_segment') {
      return null
    }

    return {
      id: parsedEvent.sequence_number ?? Date.now(),
      text: parsedEvent.text ?? '',
    }
  } catch {
    return {
      id: Date.now(),
      text: eventData,
    }
  }
}

export default function TranscriptPanel() {
  const [isLive, setIsLive] = useState(false)
  const [segments, setSegments] = useState(readStoredTranscript)
  const scrollContainerRef = useRef(null)

  const transcriptText = useMemo(
    () => segments.map((segment) => segment.text).join('\n'),
    [segments],
  )

  useEffect(() => {
    sessionStorage.setItem(TRANSCRIPT_STORAGE_KEY, JSON.stringify(segments))
  }, [segments])

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current

    if (scrollContainer) {
      scrollContainer.scrollTop = scrollContainer.scrollHeight
    }
  }, [segments])

  useEffect(() => {
    const onConnected = () => {
      setIsLive(true)
    }

    const onDisconnected = () => {
      setIsLive(false)
    }

    const onTranscriptSegment = (event) => {
      const segment = normalizeTranscriptEvent(event.detail?.data)

      if (!segment?.text.trim()) {
        return
      }

      setSegments((currentSegments) => [...currentSegments, segment])
    }

    window.addEventListener('audio-capture-connected', onConnected)
    window.addEventListener('audio-capture-disconnected', onDisconnected)
    window.addEventListener('audio-capture-interruption', onDisconnected)
    window.addEventListener('transcript-segment-received', onTranscriptSegment)

    return () => {
      window.removeEventListener('audio-capture-connected', onConnected)
      window.removeEventListener('audio-capture-disconnected', onDisconnected)
      window.removeEventListener('audio-capture-interruption', onDisconnected)
      window.removeEventListener('transcript-segment-received', onTranscriptSegment)
    }
  }, [])

  return (
    <section className="flex h-full min-h-0 flex-1 flex-col border-r border-[#D5D3CC] bg-white">
      <div className="flex items-center justify-between gap-4 border-b border-[#D5D3CC] px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold text-[#245f48]">
            Live transcript
          </h2>
          <p className="mt-1 text-sm text-[#245f48]/70">
            Transcript segments are saved locally during this browser session.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#D5D3CC] bg-[#F0EFEA] px-3 py-1 text-sm font-semibold text-[#245f48]">
          <span
            aria-hidden="true"
            className={isLive ? 'text-[#2E7D5E]' : 'text-gray-400'}
          >
            &bull;
          </span>
          {isLive ? 'Live' : 'Closed'}
        </span>
      </div>

      <div
        ref={scrollContainerRef}
        className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap px-6 py-5 font-mono text-sm leading-6 text-[#245f48]"
      >
        {transcriptText ? (
          transcriptText
        ) : (
          <p className="font-sans text-sm text-[#245f48]/65">
            Waiting for transcript segments...
          </p>
        )}
      </div>
    </section>
  )
}
