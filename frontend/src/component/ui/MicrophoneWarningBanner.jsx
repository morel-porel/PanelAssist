// src/component/ui/MicrophoneWarningBanner.jsx

export default function MicrophoneWarningBanner({ visible }) {
    if (!visible) return null;

    return (
        <div className="flex items-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            ⚠️ Microphone disconnected — please check your device and reconnect.
        </div>
    );
}