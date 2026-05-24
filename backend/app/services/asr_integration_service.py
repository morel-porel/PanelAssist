# backend/app/services/asr_integration_service.py
#
# Drop-in replacement for the AssemblyAI implementation.
# Public interface is identical:
#   ASRStreamingSession(sample_rate)
#     .connect()  -> bool
#     .stream_audio(chunk: bytes) -> list[str]
#     .close()
#
# Google Cloud Speech-to-Text notes
# ----------------------------------
# - Each streaming session has a hard 5-minute limit.
#   The session auto-restarts when it hits that limit.
# - Free tier: 60 minutes / month.
# - Only is_final=True results are emitted (matches AssemblyAI turn behaviour).
# - Auth: set GOOGLE_APPLICATION_CREDENTIALS in .env pointing to your
#   service account JSON file, plus GOOGLE_CLOUD_PROJECT for your project ID.

import asyncio
import logging
import os
import queue
import threading
import time

logger = logging.getLogger(__name__)

# Google streaming sessions have a hard server-side limit of ~305 seconds.
# We restart proactively at 280 s to avoid getting cut off mid-sentence.
_SESSION_LIMIT_SECONDS = 280


class ASRStreamingSession:
    def __init__(self, sample_rate: int = 16000) -> None:
        self.sample_rate = sample_rate
        self._transcripts: queue.Queue[str] = queue.Queue()
        self._audio_queue: queue.Queue[bytes | None] = queue.Queue()
        self._thread: threading.Thread | None = None
        self._running = False
        self._session_start: float = 0.0

    # ------------------------------------------------------------------ #
    #  Public interface (identical to the AssemblyAI version)              #
    # ------------------------------------------------------------------ #

    async def connect(self) -> bool:
        """Start the background streaming thread. Returns True on success."""
        try:
            from google.cloud import speech  # noqa: F401 — validate import
        except ImportError:
            logger.error(
                "google-cloud-speech is not installed. "
                "Run: pip install google-cloud-speech --break-system-packages"
            )
            return False

        project_id = os.getenv("GOOGLE_CLOUD_PROJECT")

        if not project_id:
            logger.error("GOOGLE_CLOUD_PROJECT is not set in .env")
            return False

        # Uses Application Default Credentials (ADC) automatically.
        # Run once in your terminal to authenticate:
        #   gcloud auth application-default login
        # No service account JSON file needed.

        self._running = True
        self._session_start = time.monotonic()
        self._thread = threading.Thread(
            target=self._stream_loop,
            daemon=True,
            name="google-asr-stream",
        )
        self._thread.start()
        logger.info("Google ASR streaming thread started (sample_rate=%d)", self.sample_rate)
        return True

    async def stream_audio(self, chunk: bytes) -> list[str]:
        """Send an audio chunk and return any finalised transcripts available."""
        if not self._running:
            return []

        # Restart the session proactively before the 5-minute server limit.
        if time.monotonic() - self._session_start > _SESSION_LIMIT_SECONDS:
            logger.info("Google ASR session limit approaching — restarting stream.")
            self._restart_stream()

        self._audio_queue.put(chunk)
        # Small yield so the background thread can process what just arrived.
        await asyncio.sleep(0)
        return self.drain_transcripts()

    def drain_transcripts(self) -> list[str]:
        """Return all finalised transcripts accumulated so far."""
        transcripts: list[str] = []
        while True:
            try:
                transcripts.append(self._transcripts.get_nowait())
            except queue.Empty:
                return transcripts

    async def close(self) -> None:
        """Shut down the background thread cleanly."""
        self._running = False
        self._audio_queue.put(None)  # sentinel — unblocks the generator
        if self._thread and self._thread.is_alive():
            await asyncio.to_thread(self._thread.join, timeout=5.0)
        self._thread = None
        logger.info("Google ASR streaming session closed.")

    # ------------------------------------------------------------------ #
    #  Internal                                                            #
    # ------------------------------------------------------------------ #

    def _restart_stream(self) -> None:
        """Send a sentinel to end the current stream, then start a new thread."""
        self._audio_queue.put(None)
        if self._thread and self._thread.is_alive():
            self._thread.join(timeout=3.0)

        self._audio_queue = queue.Queue()
        self._session_start = time.monotonic()
        self._thread = threading.Thread(
            target=self._stream_loop,
            daemon=True,
            name="google-asr-stream",
        )
        self._thread.start()
        logger.info("Google ASR stream restarted.")

    def _audio_generator(self):
        """Yield audio chunks from the queue until a None sentinel is received."""
        while True:
            chunk = self._audio_queue.get()
            if chunk is None:
                return
            yield chunk

    def _stream_loop(self) -> None:
        """
        Runs in a background thread.
        Opens one streaming_recognize session and forwards final transcripts
        to self._transcripts until the session ends or self._running is False.
        """
        try:
            from google.cloud import speech
        except ImportError:
            logger.error("google-cloud-speech import failed inside stream thread.")
            return

        client = speech.SpeechClient()

        recognition_config = speech.RecognitionConfig(
            encoding=speech.RecognitionConfig.AudioEncoding.LINEAR16,
            sample_rate_hertz=self.sample_rate,
            language_code="en-US",
            # Enable automatic punctuation for cleaner transcript segments.
            enable_automatic_punctuation=True,
        )

        streaming_config = speech.StreamingRecognitionConfig(
            config=recognition_config,
            # interim_results=False means we only get is_final=True responses,
            # which matches AssemblyAI's end_of_turn behaviour.
            interim_results=False,
        )

        def request_generator():
            for chunk in self._audio_generator():
                if not self._running:
                    return
                yield speech.StreamingRecognizeRequest(audio_content=chunk)

        try:
            responses = client.streaming_recognize(
                config=streaming_config,
                requests=request_generator(),
            )

            for response in responses:
                if not self._running:
                    break

                for result in response.results:
                    if not result.is_final:
                        continue

                    transcript = result.alternatives[0].transcript.strip()
                    if transcript:
                        logger.debug("Google ASR final: %s", transcript)
                        self._transcripts.put(transcript)

        except Exception as error:
            if self._running:
                logger.error("Google ASR streaming error: %s", error)
