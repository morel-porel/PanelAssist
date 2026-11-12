import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "../../api/axios";
import useSessionStore from "../../store/sessionStore";
import Logo from '../../component/Logo'

const PANELIST_SLOT_DEBOUNCE_MS = 500;

export default function SessionLoginForm() {
  const [sessionCode, setSessionCode] = useState("");
  const [password, setPassword] = useState("");
  const [panelistKey, setPanelistKey] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPanelistKey, setShowPanelistKey] = useState(false);
  const [panelistSlot, setPanelistSlot] = useState(0);
  const [panelistSlots, setPanelistSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inFlightSlotCodeRef = useRef("");
  const lastLoadedSlotCodeRef = useRef("");
  const slotRequestIdRef = useRef(0);

  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.notice;
  const setSession = useSessionStore((state) => state.setSessionData);

  const loadPanelistSlots = useCallback(async (code = sessionCode) => {
    const trimmedCode = code.trim();
    if (!trimmedCode) return;
    if (
      inFlightSlotCodeRef.current === trimmedCode ||
      lastLoadedSlotCodeRef.current === trimmedCode
    ) {
      return;
    }

    const requestId = slotRequestIdRef.current + 1;
    slotRequestIdRef.current = requestId;
    inFlightSlotCodeRef.current = trimmedCode;
    setSlotsLoading(true);
    setSlotsError("");

    try {
      const response = await axios.get("/api/auth/session-panelists", {
        params: { session_code: trimmedCode },
      });
      if (requestId !== slotRequestIdRef.current) return;

      const slots = response.data?.panelist_slots ?? [];
      lastLoadedSlotCodeRef.current = trimmedCode;
      setPanelistSlots(slots);
      setPanelistSlot(slots.length > 0 ? slots[0].slot : 0);
      if (slots.length === 0) {
        setSlotsError("No panelists are assigned to this session yet.");
      }
    } catch {
      if (requestId !== slotRequestIdRef.current) return;

      setPanelistSlots([]);
      setSlotsError("Could not load panelists for this session code.");
    } finally {
      if (requestId === slotRequestIdRef.current) {
        inFlightSlotCodeRef.current = "";
        setSlotsLoading(false);
      }
    }
  }, [sessionCode]);

  const handleSessionCodeChange = (e) => {
    const nextSessionCode = e.target.value;
    const trimmedCode = nextSessionCode.trim();
    setSessionCode(nextSessionCode);
    if (!trimmedCode) {
      slotRequestIdRef.current += 1;
      inFlightSlotCodeRef.current = "";
      lastLoadedSlotCodeRef.current = "";
      setPanelistSlots([]);
      setPanelistSlot(0);
      setSlotsError("");
      setSlotsLoading(false);
      return;
    }

    if (trimmedCode !== lastLoadedSlotCodeRef.current) {
      slotRequestIdRef.current += 1;
      inFlightSlotCodeRef.current = "";
      lastLoadedSlotCodeRef.current = "";
      setPanelistSlots([]);
      setPanelistSlot(0);
      setSlotsError("");
      setSlotsLoading(false);
    }
  };

  useEffect(() => {
    const trimmedCode = sessionCode.trim();

    if (!trimmedCode) {
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      loadPanelistSlots(trimmedCode);
    }, PANELIST_SLOT_DEBOUNCE_MS);

    return () => window.clearTimeout(timerId);
  }, [loadPanelistSlots, sessionCode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post("/api/auth/session-login", {
        session_code: sessionCode,
        password: password,
        panelist_slot: panelistSlot,
        panelist_key: panelistKey,
      });

      const { jwt_token, session_id, panelist_id, panelist_name, rubric_config, student_list } =
        response.data;
      const selectedPanelistSlot = panelistSlots.find((slot) => slot.slot === panelistSlot);

      sessionStorage.setItem("jwt", jwt_token);
      sessionStorage.setItem("jwt_token", jwt_token);
      setSession({
        sessionId: session_id,
        panelistId: panelist_id,
        panelistName: panelist_name ?? selectedPanelistSlot?.label ?? null,
        defenseTitle: null,
        rubricConfig: rubric_config ?? [],
        studentList: student_list ?? [],
      });
      sessionStorage.removeItem('panelassist_admin_user')
      navigate("/session");

    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid session credentials or individual access code. Contact the session owner.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0EFEA] p-4 sm:p-6 lg:p-8">
      <div className="min-h-[calc(100vh-2rem)] overflow-hidden rounded-3xl border border-[#D5D3CC] bg-white sm:min-h-[calc(100vh-3rem)] lg:grid lg:min-h-[calc(100vh-4rem)] lg:grid-cols-2">
        <section className="relative flex min-h-[42vh] overflow-hidden bg-[#2E7D5E] px-8 py-8 text-white sm:px-10 sm:py-10 lg:min-h-full lg:px-12">
          <div className="absolute -left-20 top-20 h-64 w-80 rotate-12 rounded-[36%] bg-[#245f48]/50 blur-3xl" />
          <div className="absolute right-[-4rem] top-[-3rem] h-72 w-96 -rotate-12 rounded-[42%] bg-white/16 blur-3xl" />
          <div className="absolute left-1/3 top-1/3 h-56 w-80 rotate-6 rounded-[40%] bg-[#0B4C3B]/34 blur-3xl" />
          <div className="absolute right-10 top-[42%] h-44 w-64 -rotate-12 rounded-[34%] bg-white/14 blur-2xl" />
          <div className="absolute bottom-24 right-12 h-52 w-72 rotate-6 rounded-[34%] bg-[#0B4C3B]/42 blur-2xl" />
          <div className="absolute bottom-[-4rem] left-1/4 h-56 w-80 -rotate-6 rounded-[38%] bg-white/12 blur-3xl" />

          <div className="relative z-10 flex min-h-full w-full flex-col justify-between gap-24">
            <Logo tone="onDark" className="h-16 max-w-full self-start" />
            <div className="max-w-lg space-y-5">
              <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
                Score defenses with confidence.
              </h1>
              <p className="max-w-md text-base leading-7 text-white/80">
                Live transcription, rubric-aligned scoring suggestions, and consolidated results for capstone panels.
              </p>
            </div>
          </div>
        </section>

        <main className="flex min-h-[58vh] items-center justify-center bg-white px-5 py-10 sm:px-8 lg:min-h-full lg:px-12">
          <div className="w-full max-w-md">
            {notice && (
              <div className="mb-6 rounded-md border border-[#2E7D5E]/30 bg-[#2E7D5E]/10 px-3 py-2 text-center text-sm text-[#2E7D5E]">
                {notice}
              </div>
            )}
            <div className="mb-8">
              <h2 className="text-xs font-bold uppercase tracking-[0.24em] text-[#2E7D5E]">
                Join session
              </h2>
              <p className="mt-3 text-sm text-[#245f48]/70">
                Enter your session code to continue
              </p>
            </div>

            <div className="space-y-6">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-[#245f48]/70">
                Session code
              </label>
              <input
                type="text"
                placeholder="e.g. DEF-2526-01"
                value={sessionCode}
                onChange={handleSessionCodeChange}
                onBlur={() => loadPanelistSlots()}
                className="w-full rounded-md border border-[#D5D3CC] px-3 py-2.5 text-sm font-medium text-[#245f48] outline-none transition focus:border-[#2E7D5E] focus:ring-2 focus:ring-[#2E7D5E]/20"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-[#245f48]/70">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-md border border-[#D5D3CC] px-3 py-2.5 pr-16 text-sm font-medium text-[#245f48] outline-none transition focus:border-[#2E7D5E] focus:ring-2 focus:ring-[#2E7D5E]/20"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-3 flex items-center text-[#2E7D5E] transition hover:text-[#245f48]"
                >
                  {showPassword ? (
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                      <path d="M9.9 4.2A9.6 9.6 0 0 1 12 4c5 0 8.5 4.5 9.5 8a12.4 12.4 0 0 1-2.1 3.7" />
                      <path d="M6.1 6.1A12.2 12.2 0 0 0 2.5 12c1 3.5 4.5 8 9.5 8a9.7 9.7 0 0 0 4.1-.9" />
                    </svg>
                  ) : (
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M2.5 12c1-3.5 4.5-8 9.5-8s8.5 4.5 9.5 8c-1 3.5-4.5 8-9.5 8s-8.5-4.5-9.5-8Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-[#245f48]/70">
                Login as
              </label>
              <select
                value={panelistSlot}
                onChange={(e) => setPanelistSlot(Number(e.target.value))}
                className="w-full rounded-md border border-[#D5D3CC] bg-white px-3 py-2.5 text-sm font-medium text-[#245f48] outline-none transition focus:border-[#2E7D5E] focus:ring-2 focus:ring-[#2E7D5E]/20 disabled:cursor-not-allowed disabled:bg-[#F0EFEA]"
                disabled={slotsLoading || panelistSlots.length === 0}
                required
              >
                {panelistSlots.length === 0 ? (
                  <option value={0}>
                    {slotsLoading ? "Loading panelists..." : "Enter session code above"}
                  </option>
                ) : (
                  panelistSlots.map((slot) => (
                    <option key={slot.slot} value={slot.slot}>
                      {slot.label}
                    </option>
                  ))
                )}
              </select>
              {slotsLoading && (
                <p className="mt-1 text-xs text-[#245f48]/60">Loading panelists...</p>
              )}
              {!slotsLoading && slotsError && (
                <p className="mt-1 text-xs text-red-600">{slotsError}</p>
              )}
            </div>

            <label className="block text-sm font-medium text-[#245f48]">
              Individual panelist access code
              <div className="relative">
                <input
                  aria-label="Individual panelist access code"
                  type={showPanelistKey ? "text" : "password"}
                  required
                  autoComplete="off"
                  value={panelistKey}
                  onChange={(event) => setPanelistKey(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D5D3CC] p-3 pr-16"
                />
                <button
                  type="button"
                  onClick={() => setShowPanelistKey((current) => !current)}
                  aria-label={showPanelistKey ? "Hide panelist access code" : "Show panelist access code"}
                  className="absolute inset-y-0 right-3 text-xs font-semibold text-[#2E7D5E]"
                >
                  {showPanelistKey ? "Hide" : "Show"}
                </button>
              </div>
              <span className="mt-1 block text-xs">Get your private code from the session owner. Do not share it.</span>
            </label>
            <button
              type="button"
              disabled={loading || !panelistKey.trim() || panelistSlots.length === 0}
              onClick={handleSubmit}
              className="w-full rounded-md bg-[#2E7D5E] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#245f48] disabled:cursor-not-allowed disabled:bg-[#2E7D5E]/55"
            >
              {loading ? "Joining..." : "Join session"}
            </button>

            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-center text-sm text-red-700">
                {error}
              </div>
            )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
