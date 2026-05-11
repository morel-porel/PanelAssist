# backend/app/services/asr_integration_service.py
import asyncio
import logging
import time
import os
import assemblyai as aai

logger = logging.getLogger(__name__)

aai.settings.api_key = os.getenv("ASSEMBLYAI_API_KEY")


class ASRIntegrationService:

    async def stream_transcription(self, audio_chunks):
        results = []

        def on_data(transcript: aai.RealtimeTranscript):
            if isinstance(transcript, aai.RealtimeFinalTranscript):
                if transcript.text:
                    results.append(transcript.text)

        def on_error(error: aai.RealtimeError):
            logger.error(f"AssemblyAI error: {error}")

        transcriber = aai.RealtimeTranscriber(
            sample_rate=16_000,
            encoding=aai.AudioEncoding.pcm_s16le,
            on_data=on_data,
            on_error=on_error,
        )

        transcriber.connect()

        async for chunk in audio_chunks:
            start = time.monotonic()
            transcriber.stream(chunk)
            elapsed = time.monotonic() - start
            if elapsed > 3.0:
                logger.warning(f"ASR latency exceeded 3s threshold: {elapsed:.2f}s")

        transcriber.close()
        return results