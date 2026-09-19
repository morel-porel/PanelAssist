import { hasStudentId } from '../utils/studentId.js'

const EVENT_NAMES = {
  PERMISSION_DENIED: 'microphone-permission-denied',
  INTERRUPTION: 'audio-capture-interruption',
  CONNECTED: 'audio-capture-connected',
  DISCONNECTED: 'audio-capture-disconnected',
  TRANSCRIPT_SEGMENT: 'transcript-segment-received',
}

let mediaStream = null
let websocket = null
let startPromise = null
let audioContext = null
let audioSource = null
let audioProcessor = null
let pendingChunks = []
let stopRequested = false

function createWebSocketUrl({
  sessionId,
  studentId,
  panelistId,
  token,
  sampleRate,
} = {}) {
  const apiUrl = import.meta.env.VITE_API_URL || window.location.origin
  const normalizedUrl = new URL(apiUrl)
  const scheme = normalizedUrl.protocol === 'https:' ? 'wss' : 'ws'
  const baseUrl = `${scheme}://${normalizedUrl.host}/stream/audio`
  const params = new URLSearchParams()

  if (sessionId) {
    params.set('session_id', sessionId)
  }

  if (hasStudentId(studentId)) {
    params.set('student_id', studentId)
  }

  if (panelistId) {
    params.set('panelist_id', panelistId)
  }

  if (token) {
    params.set('token', token)
  }

  if (sampleRate) {
    params.set('sample_rate', String(sampleRate))
  }

  const queryString = params.toString()
  return queryString ? `${baseUrl}?${queryString}` : baseUrl
}

function convertFloat32ToPcm16(float32Samples) {
  const pcmBuffer = new ArrayBuffer(float32Samples.length * 2)
  const view = new DataView(pcmBuffer)

  for (let index = 0; index < float32Samples.length; index += 1) {
    const sample = Math.max(-1, Math.min(1, float32Samples[index]))
    const pcmValue = sample < 0 ? sample * 0x8000 : sample * 0x7fff
    view.setInt16(index * 2, pcmValue, true)
  }

  return pcmBuffer
}

function sendAudioChunk(chunk) {
  if (stopRequested) {
    return
  }

  if (websocket && websocket.readyState === WebSocket.OPEN) {
    websocket.send(chunk)
    return
  }

  pendingChunks.push(chunk)
}

function emitBrowserEvent(type, detail = {}) {
  if (typeof window === 'undefined') {
    return
  }

  window.dispatchEvent(new CustomEvent(type, { detail }))
}

function cleanupResources() {
  if (audioProcessor) {
    try {
      audioProcessor.disconnect()
    } catch (error) {
      console.warn('AudioCaptureService cleanup: disconnect processor failed', error)
    }
    audioProcessor = null
  }

  if (audioSource) {
    try {
      audioSource.disconnect()
    } catch (error) {
      console.warn('AudioCaptureService cleanup: disconnect source failed', error)
    }
    audioSource = null
  }

  if (audioContext) {
    try {
      audioContext.close()
    } catch (error) {
      console.warn('AudioCaptureService cleanup: close audio context failed', error)
    }
    audioContext = null
  }

  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop())
    mediaStream = null
  }

  if (websocket) {
    try {
      if (
        websocket.readyState === WebSocket.CONNECTING ||
        websocket.readyState === WebSocket.OPEN
      ) {
        websocket.close(1000, 'Capture stopped')
      }
    } catch (error) {
      console.warn('AudioCaptureService cleanup: close socket failed', error)
    }
    websocket = null
  }

  startPromise = null
  pendingChunks = []
}

export async function startCapture(options = {}) {
  if (startPromise) {
    return startPromise
  }

  if (audioContext || websocket) {
    return undefined
  }

  startPromise = startCaptureInternal(options)
  return startPromise
}

async function startCaptureInternal(options = {}) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    emitBrowserEvent(EVENT_NAMES.INTERRUPTION, {
      reason: 'media-devices-not-supported',
    })
    startPromise = null
    return
  }

  stopRequested = false

  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true })
  } catch (error) {
    const denied =
      error.name === 'NotAllowedError' ||
      error.name === 'PermissionDeniedError' ||
      error.name === 'SecurityError'

    if (denied) {
      emitBrowserEvent(EVENT_NAMES.PERMISSION_DENIED, {
        error,
      })
      startPromise = null
      return
    }

    emitBrowserEvent(EVENT_NAMES.INTERRUPTION, {
      reason: 'microphone-access-failed',
      error,
    })
    startPromise = null
    return
  }

  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext
  if (!AudioContextConstructor) {
    emitBrowserEvent(EVENT_NAMES.INTERRUPTION, {
      reason: 'audio-context-not-supported',
    })
    cleanupResources()
    return
  }

  audioContext = new AudioContextConstructor()
  audioSource = audioContext.createMediaStreamSource(mediaStream)
  audioProcessor = audioContext.createScriptProcessor(4096, 1, 1)

  audioProcessor.onaudioprocess = (event) => {
    if (stopRequested) {
      return
    }

    const inputSamples = event.inputBuffer.getChannelData(0)
    sendAudioChunk(convertFloat32ToPcm16(inputSamples))
  }

  audioSource.connect(audioProcessor)
  audioProcessor.connect(audioContext.destination)

  const websocketUrl = createWebSocketUrl({
    ...options,
    sampleRate: audioContext.sampleRate,
  })
  websocket = new WebSocket(websocketUrl)
  websocket.binaryType = 'arraybuffer'

  websocket.addEventListener('open', () => {
    emitBrowserEvent(EVENT_NAMES.CONNECTED)
    pendingChunks.forEach((chunk) => websocket.send(chunk))
    pendingChunks = []
  })

  websocket.addEventListener('error', (event) => {
    emitBrowserEvent(EVENT_NAMES.INTERRUPTION, {
      reason: 'websocket-error',
      error: event,
    })
  })

  websocket.addEventListener('close', (event) => {
    emitBrowserEvent(EVENT_NAMES.DISCONNECTED)
    if (!stopRequested) {
      const interruptionDetail = {
        reason: 'websocket-closed',
        code: event.code,
        reasonPhrase: event.reason,
      }

      stopRequested = true
      cleanupResources()
      emitBrowserEvent(EVENT_NAMES.INTERRUPTION, {
        ...interruptionDetail,
      })
    }
  })

  websocket.addEventListener('message', (event) => {
    emitBrowserEvent(EVENT_NAMES.TRANSCRIPT_SEGMENT, {
      data: event.data,
    })
  })

  await audioContext.resume()
}

export function stopCapture() {
  stopRequested = true
  cleanupResources()
}

export function onInterruption(callback) {
  if (typeof window === 'undefined') {
    return () => {}
  }

  window.addEventListener(EVENT_NAMES.INTERRUPTION, callback)

  return () => {
    window.removeEventListener(EVENT_NAMES.INTERRUPTION, callback)
  }
}
