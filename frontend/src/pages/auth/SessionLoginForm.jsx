import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../../api/axios";
import useSessionStore from "../../store/sessionStore";

export default function SessionLoginForm() {
  const [sessionCode, setSessionCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const setSession = useSessionStore((state) => state.setSession);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post("/api/auth/session-login", {
        session_code: sessionCode,
        password: password,
      });

      const { jwt_token, session_id, panelist_id, rubric_config, student_list } =
        response.data;

      // Store JWT in sessionStorage
      sessionStorage.setItem("jwt_token", jwt_token);

      // Save session metadata to Zustand store
      setSession({ session_id, panelist_id, rubric_config, student_list });

      // Redirect to session dashboard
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
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">PanelAssist</h1>
        <p className="text-gray-500 mb-6 text-sm">Enter your session credentials to join.</p>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Session Code
            </label>
            <input
              type="text"
              placeholder="e.g. DEF-2526-01"
              value={sessionCode}
              onChange={(e) => setSessionCode(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              placeholder="Enter session password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Joining..." : "Join Session"}
          </button>

        </form>
      </div>
    </div>
  );
}