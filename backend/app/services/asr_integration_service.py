# backend/app/services/asr_integration_service.py
import asyncio
import logging
import os
import queue

from assemblyai.streaming.v3 import (
    Encoding,
    SpeechModel,
    StreamingClient,
    StreamingClientOptions,
    StreamingError,
    StreamingEvents,
    StreamingParameters,
    TurnEvent,
)

logger = logging.getLogger(__name__)


def _speech_model_from_env() -> SpeechModel:
    configured_model = os.getenv(
        "ASSEMBLYAI_SPEECH_MODEL",
        SpeechModel.universal_streaming_english.value,
    )

    try:
        return SpeechModel(configured_model)
    except ValueError:
        logger.warning(
            "Invalid ASSEMBLYAI_SPEECH_MODEL=%s; using %s",
            configured_model,
            SpeechModel.universal_streaming_english.value,
        )
        return SpeechModel.universal_streaming_english


class ASRStreamingSession:
    def __init__(self, sample_rate: int) -> None:
        self.sample_rate = sample_rate
        self._transcripts: queue.Queue[str] = queue.Queue()
        self._client: StreamingClient | None = None

    async def connect(self) -> bool:
        api_key = os.getenv("ASSEMBLYAI_API_KEY")
        if not api_key:
            logger.error("ASSEMBLYAI_API_KEY is not configured")
            return False

        client = StreamingClient(
            StreamingClientOptions(
                api_key=api_key,
                api_host=os.getenv("ASSEMBLYAI_STREAMING_HOST", "streaming.assemblyai.com"),
            )
        )
        client.on(StreamingEvents.Turn, self._on_turn)
        client.on(StreamingEvents.Error, self._on_error)

        try:
            await asyncio.to_thread(
                client.connect,
                StreamingParameters(
                    sample_rate=self.sample_rate,
                    encoding=Encoding.pcm_s16le,
                    speech_model=_speech_model_from_env(),
                    format_turns=True,
                ),
            )
        except Exception as error:
            logger.error("AssemblyAI streaming connection failed: %s", error)
            return False

        self._client = client
        return True

    async def stream_audio(self, chunk: bytes) -> list[str]:
        if not self._client:
            return []

        await asyncio.to_thread(self._client.stream, chunk)
        return self.drain_transcripts()

    def drain_transcripts(self) -> list[str]:
        transcripts: list[str] = []

        while True:
            try:
                transcripts.append(self._transcripts.get_nowait())
            except queue.Empty:
                return transcripts

    async def close(self) -> None:
        if not self._client:
            return

        await asyncio.to_thread(self._client.disconnect, True)
        self._client = None

    def _on_turn(self, _client: StreamingClient, event: TurnEvent) -> None:
        transcript = event.transcript.strip()

        if event.end_of_turn and transcript:
            self._transcripts.put(transcript)

    def _on_error(self, _client: StreamingClient, error: StreamingError) -> None:
        logger.error("AssemblyAI streaming error: %s", error)
