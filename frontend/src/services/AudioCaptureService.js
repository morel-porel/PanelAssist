const EVENT_NAMES = {
  PERMISSION_DENIED: 'microphone-permission-denied',
  INTERRUPTION: 'audio-capture-interruption',
}

let mediaRecorder = null
let mediaStream = null
let websocket = null
let pendingChunks = []
let stopRequested = false

function createWebSocketUrl({ sessionId, studentId } = {}) {
  const apiUrl = import.meta.env.VITE_API_URL || window.location.origin
  const normalizedUrl = new URL(apiUrl)
  const scheme = normalizedUrl.protocol === 'https:' ? 'wss' : 'ws'
  const baseUrl = `${scheme}://${normalizedUrl.host}/stream/audio`
  const params = new URLSearchParams()

  if (sessionId) {
    params.set('session_id', sessionId)
  }

  if (studentId) {
    params.set('student_id', studentId)
  }

  const queryString = params.toString()
  return queryString ? `${baseUrl}?${queryString}` : baseUrl
}

function emitBrowserEvent(type, detail = {}) {
  if (typeof window === 'undefined') {
    return
  }

  window.dispatchEvent(new CustomEvent(type, { detail }))
}

function cleanupResources() {
  if (mediaRecorder) {
    try {
      if (mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop()
      }
    } catch (error) {
      console.warn('AudioCaptureService cleanup: stop recorder failed', error)
    }
    mediaRecorder = null
  }

  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop())
    mediaStream = null
  }

  if (websocket) {
    try {
      if (websocket.readyState === WebSocket.OPEN) {
        websocket.close(1000, 'Capture stopped')
      }
    } catch (error) {
      console.warn('AudioCaptureService cleanup: close socket failed', error)
    }
    websocket = null
  }

  pendingChunks = []
}

export async function startCapture(options = {}) {
  if (mediaRecorder || websocket) {
    return
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    emitBrowserEvent(EVENT_NAMES.INTERRUPTION, {
      reason: 'media-devices-not-supported',
    })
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
      return
    }

    emitBrowserEvent(EVENT_NAMES.INTERRUPTION, {
      reason: 'microphone-access-failed',
      error,
    })
    return
  }

  const websocketUrl = createWebSocketUrl(options)
  websocket = new WebSocket(websocketUrl)
  websocket.binaryType = 'arraybuffer'

  websocket.addEventListener('open', () => {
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
    if (!stopRequested) {
      emitBrowserEvent(EVENT_NAMES.INTERRUPTION, {
        reason: 'websocket-closed',
        code: event.code,
        reasonPhrase: event.reason,
      })
    }
  })

  try {
    mediaRecorder = new MediaRecorder(mediaStream, {
      mimeType: 'audio/webm;codecs=opus',
    })
  } catch (error) {
    emitBrowserEvent(EVENT_NAMES.INTERRUPTION, {
      reason: 'media-recorder-not-supported',
      error,
    })
    cleanupResources()
    return
  }

  mediaRecorder.addEventListener('dataavailable', (event) => {
    if (!event.data || event.data.size === 0) {
      return
    }

    if (websocket && websocket.readyState === WebSocket.OPEN) {
      websocket.send(event.data)
      return
    }

    pendingChunks.push(event.data)
  })

  mediaRecorder.addEventListener('error', (event) => {
    emitBrowserEvent(EVENT_NAMES.INTERRUPTION, {
      reason: 'media-recorder-error',
      error: event.error || event,
    })
  })

  mediaRecorder.start(1000)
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
