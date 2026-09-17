import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../../api/axios";
import useSessionStore from "../../store/sessionStore";

export default function SessionLoginForm() {
  const [sessionCode, setSessionCode] = useState("");
  const [password, setPassword] = useState("");
  const [panelistSlot, setPanelistSlot] = useState(0);
  const [panelistSlots, setPanelistSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const setSession = useSessionStore((state) => state.setSessionData);

  const loadPanelistSlots = async () => {
    const trimmedCode = sessionCode.trim();
    if (!trimmedCode) return;

    setSlotsLoading(true);
    setSlotsError("");

    try {
      const response = await axios.get("/api/auth/session-panelists", {
        params: { session_code: trimmedCode },
      });
      const slots = response.data?.panelist_slots ?? [];
      setPanelistSlots(slots);
      setPanelistSlot(slots.length > 0 ? slots[0].slot : 0);
      if (slots.length === 0) {
        setSlotsError("No panelists are assigned to this session yet.");
      }
    } catch {
      setPanelistSlots([]);
      setSlotsError("Could not load panelists for this session code.");
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post("/api/auth/session-login", {
        session_code: sessionCode,
        password: password,
        panelist_slot: panelistSlot,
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
      navigate("/session");

    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid code — try again");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F0EFEA]">
      <div className="bg-white rounded-xl shadow-md w-full max-w-sm overflow-hidden">

        {/* Header */}
        <div className="bg-[#245f48] px-6 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#a8c5b8]">
            Login screen
          </p>
          <h1 className="text-xl font-bold text-white mt-1">PanelAssist</h1>
        </div>

        {/* Form */}
        <div className="px-6 py-6 space-y-4">

          <div>
            <label className="block text-sm font-medium text-[#245f48] mb-1">
              Session code
            </label>
            <input
              type="text"
              placeholder="e.g. DEF-2526-01"
              value={sessionCode}
              onChange={(e) => setSessionCode(e.target.value)}
              onBlur={loadPanelistSlots}
              className="w-full border border-[#D5D3CC] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E7D5E]"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#245f48] mb-1">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#D5D3CC] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E7D5E]"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#245f48] mb-1">
              Login as
            </label>
            <select
              value={panelistSlot}
              onChange={(e) => setPanelistSlot(Number(e.target.value))}
              className="w-full border border-[#D5D3CC] rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2E7D5E]"
              disabled={slotsLoading || panelistSlots.length === 0}
              required
            >
              {panelistSlots.length === 0 ? (
                <option value={0}>Enter session code above</option>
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

          <button
            type="button"
            disabled={loading || panelistSlots.length === 0}
            onClick={handleSubmit}
            className="w-full bg-[#2E7D5E] hover:bg-[#245f48] text-white py-2 rounded-md text-sm font-semibold disabled:opacity-50 transition-colors"
          >
            {loading ? "Joining..." : "Join session"}
          </button>

          {error && (
            <div className="border border-red-200 bg-red-50 rounded-md px-3 py-2 text-sm text-red-600 text-center">
              {error}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
