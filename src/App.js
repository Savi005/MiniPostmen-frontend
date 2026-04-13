import React, { useState, useRef, useEffect, useCallback } from "react";
import axios from "axios";

// ─── Auth helpers ────────────────────────────────────────────────────────────

const TOKEN_KEY = "minipostman_token";

const getToken = () => localStorage.getItem(TOKEN_KEY);
const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
const removeToken = () => localStorage.removeItem(TOKEN_KEY);

// Axios instance that always attaches the JWT
const api = axios.create({ baseURL: "http://localhost:8080" });
api.interceptors.request.use((cfg) => {
  const token = getToken();
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// ─── Design tokens ───────────────────────────────────────────────────────────

const METHOD_CONFIG = {
  GET:    { color: "#4ade80", bg: "rgba(74,222,128,0.12)" },
  POST:   { color: "#60a5fa", bg: "rgba(96,165,250,0.12)" },
  PUT:    { color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  DELETE: { color: "#f87171", bg: "rgba(248,113,113,0.12)" },
};

// ─── Shared UI atoms ─────────────────────────────────────────────────────────

const StatusBadge = ({ status }) => {
  const color =
    status >= 500 ? "#f87171" :
    status >= 400 ? "#f59e0b" :
    status >= 300 ? "#60a5fa" : "#4ade80";
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "6px",
      background: `${color}18`, border: `1px solid ${color}40`, color,
      padding: "3px 10px", borderRadius: "20px",
      fontFamily: "'JetBrains Mono', monospace", fontSize: "13px", fontWeight: 600,
    }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: color, display: "inline-block" }} />
      {status}
    </span>
  );
};

const Tab = ({ label, active, onClick }) => (
  <button onClick={onClick} style={{
    background: "none", border: "none", cursor: "pointer", padding: "8px 18px",
    fontFamily: "'JetBrains Mono', monospace", fontSize: "12px", fontWeight: 600,
    letterSpacing: "0.06em", color: active ? "#e2e8f0" : "#64748b",
    borderBottom: active ? "2px solid #6366f1" : "2px solid transparent",
    transition: "all 0.2s", textTransform: "uppercase",
  }}>
    {label}
  </button>
);

// ─── AUTH PAGE ────────────────────────────────────────────────────────────────

function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const { data } = await axios.post(`http://localhost:8080${endpoint}`, { email, password });

      if (mode === "register") {
        // Backend returns a success message string on register, not a token
        setSuccessMsg("Account created! Please log in.");
        setMode("login");
        setPassword("");
      } else {
        // data is the JWT token string (returned as AuthResponseDTO.token)
        const token = data.token ?? data; // handle both {token:"..."} and plain string
        setToken(token);
        onAuth(token);
      }
    } catch (err) {
      const d = err.response?.data;
      const msg = typeof d === "string" ? d : d?.message || d?.error || err.message || "Something went wrong.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#0a0d14", display: "flex",
      alignItems: "center", justifyContent: "center", padding: "24px",
      backgroundImage: "radial-gradient(ellipse 80% 40% at 50% -10%, rgba(99,102,241,0.15) 0%, transparent 60%)",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        textarea:focus, input:focus { outline: none; }
      `}</style>

      <div style={{
        width: "100%", maxWidth: "420px",
        background: "#0f1117", border: "1px solid #1e2235",
        borderRadius: "16px", overflow: "hidden",
        boxShadow: "0 24px 64px rgba(0,0,0,0.6)",
      }}>
        {/* Logo */}
        <div style={{ padding: "28px 28px 0", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: 36, height: 36, borderRadius: "9px",
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </div>
          <span style={{ fontFamily: "'Syne', sans-serif", fontSize: "20px", fontWeight: 800, color: "#e2e8f0", letterSpacing: "-0.02em" }}>
            Postman<span style={{ color: "#6366f1" }}>·</span>Mini
          </span>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", borderBottom: "1px solid #1e2235", margin: "20px 0 0" }}>
          {["login", "register"].map((m) => (
            <button key={m} onClick={() => { setMode(m); setError(null); setSuccessMsg(null); }} style={{
              flex: 1, padding: "12px", background: "none", border: "none",
              cursor: "pointer", fontFamily: "'JetBrains Mono', monospace",
              fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: mode === m ? "#e2e8f0" : "#64748b",
              borderBottom: mode === m ? "2px solid #6366f1" : "2px solid transparent",
              transition: "all 0.2s",
            }}>
              {m === "login" ? "Sign In" : "Register"}
            </button>
          ))}
        </div>

        {/* Form */}
        <div style={{ padding: "24px 28px 28px" }}>
          {successMsg && (
            <div style={{
              background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.3)",
              color: "#4ade80", padding: "10px 14px", borderRadius: "8px",
              fontSize: "13px", marginBottom: "16px",
            }}>
              {successMsg}
            </div>
          )}
          {error && (
            <div style={{
              background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.3)",
              color: "#f87171", padding: "10px 14px", borderRadius: "8px",
              fontSize: "13px", marginBottom: "16px",
            }}>
              ⚠ {error}
            </div>
          )}

          <label style={{ color: "#64748b", fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>
            Email
          </label>
          <input
            type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            style={{
              width: "100%", background: "#1a1e2e", border: "1px solid #2d3148",
              color: "#e2e8f0", padding: "10px 14px", borderRadius: "8px",
              fontFamily: "'JetBrains Mono', monospace", fontSize: "14px",
              marginBottom: "16px", display: "block",
            }}
          />

          <label style={{ color: "#64748b", fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>
            Password
          </label>
          <input
            type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            style={{
              width: "100%", background: "#1a1e2e", border: "1px solid #2d3148",
              color: "#e2e8f0", padding: "10px 14px", borderRadius: "8px",
              fontFamily: "'JetBrains Mono', monospace", fontSize: "14px",
              marginBottom: "24px", display: "block",
            }}
          />

          <button onClick={handleSubmit} disabled={loading} style={{
            width: "100%", padding: "12px",
            background: loading ? "#1e2235" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
            border: "none", color: "white", borderRadius: "8px",
            fontFamily: "'JetBrains Mono', monospace", fontSize: "13px",
            fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
          }}>
            {loading
              ? <><span style={{ width: 14, height: 14, border: "2px solid #ffffff40", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite", display: "inline-block" }} /> Loading...</>
              : mode === "login" ? "Sign In →" : "Create Account →"
            }
          </button>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [token, setTokenState] = useState(getToken);

  // Auth callbacks
  const handleAuth = (t) => setTokenState(t);
  const handleLogout = () => { removeToken(); setTokenState(null); };

  if (!token) return <AuthPage onAuth={handleAuth} />;
  return <MainApp onLogout={handleLogout} />;
}

// ─── MAIN APP (authenticated) ─────────────────────────────────────────────────

function MainApp({ onLogout }) {
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("");
  const [body, setBody] = useState("");
  const [headers, setHeaders] = useState("");
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("body");
  const [responseTab, setResponseTab] = useState("pretty");
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [savedRequests, setSavedRequests] = useState([]);
  const [runResults, setRunResults] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");

  const timerRef = useRef(null);
  const cfg = METHOD_CONFIG[method];

  useEffect(() => {
    if (loading) {
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((p) => p + 10), 10);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [loading]);

  useEffect(() => { fetchProjects(); }, []);

  useEffect(() => {
    if (selectedProjectId) fetchSavedRequests();
  }, [selectedProjectId]);

  const fetchProjects = async () => {
    try {
      const res = await api.get("/api/projects");
      setProjects(res.data);
      if (res.data.length > 0) setSelectedProjectId(res.data[0].id);
    } catch (err) {
      if (err.response?.status === 401) onLogout();
    }
  };

  const createProject = async () => {
    if (!newProjectName.trim()) { setError("Project name is required"); return; }
    try {
      await api.post("/api/projects", { name: newProjectName });
      setNewProjectName("");
      setShowCreateProject(false);
      await fetchProjects();
      setError(null);
    } catch {
      setError("Failed to create project");
    }
  };

  const fetchSavedRequests = async () => {
    try {
      const endpoint = selectedProjectId
        ? `/api/projects/${selectedProjectId}/requests`
        : "/api/requests";
      const res = await api.get(endpoint);
      setSavedRequests(res.data);
    } catch { /* silent */ }
  };

  const sendRequest = async () => {
    if (!url.trim()) { setError("URL is required"); return; }
    try { if (body && method !== "GET") JSON.parse(body); }
    catch { setError("Invalid JSON in body"); return; }
    let parsedHeaders = {};
    try { parsedHeaders = headers ? JSON.parse(headers) : {}; }
    catch { setError("Invalid JSON in headers"); return; }

    setError(null); setLoading(true); setResponse(null);
    try {
      const res = await api.post("/api/test", {
        method, url, body: method === "GET" ? "" : body, headers: parsedHeaders,
      });
      setResponse(res.data);
      setHistory((h) => [{ method, url, status: res.data.status, time: res.data.responseTime }, ...h.slice(0, 4)]);
    } catch (err) {
      setError(err.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const saveRequest = async () => {
    if (!url.trim()) { setError("URL is required"); return; }
    if (!selectedProjectId) { setError("Please select or create a project first"); return; }
    try {
      await api.post("/api/save", {
        name: url.length > 50 ? url.substring(0, 50) : url,
        method, url, headers: headers || "{}", body: body || "",
        expectedStatus: 200, projectId: selectedProjectId,
      });
      await fetchSavedRequests();
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save request");
    }
  };

  const runAllRequests = async () => {
    if (!selectedProjectId) { setError("Please select a project first"); return; }
    setLoading(true);
    try {
      const res = await api.get(`/api/projects/${selectedProjectId}/run`);
      setRunResults(res.data);
      if (res.data.length === 0) setError("No requests found in this project.");
      else setError(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to run requests");
    } finally { setLoading(false); }
  };

  const deleteRequest = async (id) => {
    try { await api.delete(`/api/requests/${id}`); await fetchSavedRequests(); }
    catch { setError("Failed to delete request"); }
  };

  const prettyBody = (() => {
    if (!response?.body) return "";
    try { return JSON.stringify(JSON.parse(response.body), null, 2); }
    catch { return response.body; }
  })();

  return (
    <div style={{
      minHeight: "100vh", background: "#0a0d14", fontFamily: "'JetBrains Mono', monospace",
      display: "flex", flexDirection: "column",
      backgroundImage: "radial-gradient(ellipse 80% 40% at 50% -10%, rgba(99,102,241,0.15) 0%, transparent 60%)",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #0f1117; }
        ::-webkit-scrollbar-thumb { background: #2d3148; border-radius: 3px; }
        textarea:focus, input:focus { outline: none; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform: translateY(12px); } to { opacity:1; transform: none; } }
      `}</style>

      {/* Header */}
      <header style={{
        padding: "18px 32px", borderBottom: "1px solid #1e2235", display: "flex",
        alignItems: "center", gap: "14px", background: "rgba(10,13,20,0.8)",
        backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 10,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: "8px",
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        </div>
        <span style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 800, color: "#e2e8f0", letterSpacing: "-0.02em" }}>
          Postman<span style={{ color: "#6366f1" }}>·</span>Mini
        </span>
        <div style={{ flex: 1 }} />
        <button onClick={onLogout} style={{
          background: "none", border: "1px solid #334155", color: "#64748b",
          padding: "6px 14px", borderRadius: "8px", cursor: "pointer",
          fontFamily: "'JetBrains Mono', monospace", fontSize: "12px", fontWeight: 600,
        }}>
          Sign Out
        </button>
      </header>

      <main style={{ flex: 1, padding: "28px 32px", maxWidth: "1200px", width: "100%", margin: "0 auto" }}>

        {/* Project Selector */}
        <div style={{
          background: "#0f1117", border: "1px solid #1e2235", borderRadius: "12px",
          padding: "16px", marginBottom: "24px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <span style={{ color: "#64748b", fontSize: "12px", fontWeight: 600 }}>PROJECT:</span>
            <select
              value={selectedProjectId || ""}
              onChange={(e) => setSelectedProjectId(Number(e.target.value))}
              style={{
                background: "#1a1e2e", border: "1px solid #2d3148", color: "#e2e8f0",
                padding: "8px 16px", borderRadius: "8px", fontFamily: "monospace",
                fontSize: "13px", minWidth: "200px",
              }}
            >
              <option value="" disabled>Select a project</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <button onClick={() => setShowCreateProject(!showCreateProject)} style={{
              background: "#6366f1", border: "none", color: "white", padding: "8px 16px",
              borderRadius: "8px", cursor: "pointer", fontFamily: "monospace", fontSize: "12px", fontWeight: 600,
            }}>
              + New Project
            </button>
            {selectedProjectId && (
              <button onClick={runAllRequests} disabled={loading} style={{
                background: "linear-gradient(135deg, #22c55e, #16a34a)", border: "none",
                color: "white", padding: "8px 20px", borderRadius: "8px", cursor: "pointer",
                fontFamily: "monospace", fontSize: "13px", fontWeight: 700, marginLeft: "auto",
              }}>
                ▶ Run All Tests
              </button>
            )}
          </div>
          {showCreateProject && (
            <div style={{ marginTop: "16px", display: "flex", gap: "10px" }}>
              <input
                type="text" value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="Project name (e.g., 'User API Tests')"
                onKeyDown={(e) => e.key === "Enter" && createProject()}
                style={{
                  flex: 1, background: "#0a0d14", border: "1px solid #2d3148",
                  color: "#e2e8f0", padding: "8px 12px", borderRadius: "6px",
                  fontFamily: "monospace", fontSize: "13px",
                }}
              />
              <button onClick={createProject} style={{ background: "#22c55e", border: "none", color: "white", padding: "8px 16px", borderRadius: "6px", cursor: "pointer" }}>Create</button>
              <button onClick={() => setShowCreateProject(false)} style={{ background: "#334155", border: "none", color: "white", padding: "8px 16px", borderRadius: "6px", cursor: "pointer" }}>Cancel</button>
            </div>
          )}
        </div>

        {/* URL Bar */}
        <div style={{
          display: "flex", gap: "10px", marginBottom: "24px", background: "#0f1117",
          border: "1px solid #1e2235", borderRadius: "12px", padding: "6px",
          boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
        }}>
          <div style={{ position: "relative" }}>
            <select value={method} onChange={(e) => setMethod(e.target.value)} style={{
              appearance: "none", background: cfg.bg, border: `1px solid ${cfg.color}40`,
              color: cfg.color, padding: "10px 36px 10px 14px", borderRadius: "8px",
              fontFamily: "monospace", fontSize: "13px", fontWeight: 700, cursor: "pointer",
            }}>
              {Object.keys(METHOD_CONFIG).map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <svg style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
              width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={cfg.color} strokeWidth="2.5">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
          <input type="text" value={url} onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendRequest()}
            placeholder="https://api.example.com/endpoint"
            style={{
              flex: 1, background: "transparent", border: "none", color: "#e2e8f0",
              fontFamily: "monospace", fontSize: "14px", padding: "10px 12px",
            }} />
          <button onClick={sendRequest} disabled={loading} style={{
            background: loading ? "#1e2235" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
            border: "none", color: "white", padding: "10px 22px", borderRadius: "8px",
            cursor: loading ? "not-allowed" : "pointer", fontFamily: "monospace",
            fontSize: "13px", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px",
          }}>
            {loading
              ? <><span style={{ width: 14, height: 14, border: "2px solid #ffffff40", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />{(elapsed / 1000).toFixed(2)}s</>
              : <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg> Send</>
            }
          </button>
          <button onClick={saveRequest} style={{
            background: "#1e293b", border: "1px solid #334155", color: "#e2e8f0",
            padding: "10px 18px", borderRadius: "8px", cursor: "pointer",
            fontFamily: "monospace", fontSize: "13px", fontWeight: 600,
          }}>
            💾 Save to Project
          </button>
        </div>

        {error && (
          <div style={{
            background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.3)",
            color: "#f87171", padding: "10px 16px", borderRadius: "8px",
            fontSize: "13px", marginBottom: "20px",
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Request Panel */}
        <div style={{ background: "#0f1117", border: "1px solid #1e2235", borderRadius: "12px", overflow: "hidden", marginBottom: "24px" }}>
          <div style={{ borderBottom: "1px solid #1e2235", padding: "0 8px", display: "flex" }}>
            <Tab label="Body" active={activeTab === "body"} onClick={() => setActiveTab("body")} />
            <Tab label="Headers" active={activeTab === "headers"} onClick={() => setActiveTab("headers")} />
          </div>
          <textarea
            value={activeTab === "body" ? body : headers}
            onChange={(e) => activeTab === "body" ? setBody(e.target.value) : setHeaders(e.target.value)}
            placeholder={activeTab === "body" ? '{\n  "key": "value"\n}' : '{\n  "Authorization": "Bearer token"\n}'}
            rows={8}
            style={{
              width: "100%", background: "transparent", border: "none", color: "#94a3b8",
              fontFamily: "monospace", fontSize: "13px", lineHeight: "1.7",
              padding: "16px 20px", resize: "vertical",
            }}
          />
        </div>

        {/* Response Panel */}
        {response && (
          <div style={{ background: "#0f1117", border: "1px solid #1e2235", borderRadius: "12px", overflow: "hidden", marginBottom: "24px" }}>
            <div style={{ borderBottom: "1px solid #1e2235", padding: "10px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
              <span style={{ color: "#475569", fontSize: "11px", fontWeight: 600 }}>RESPONSE</span>
              <StatusBadge status={response.status} />
              <span style={{ color: "#64748b", fontSize: "12px" }}>⏱ {response.responseTime} ms</span>
              <div style={{ flex: 1 }} />
              <Tab label="Pretty" active={responseTab === "pretty"} onClick={() => setResponseTab("pretty")} />
              <Tab label="Raw" active={responseTab === "raw"} onClick={() => setResponseTab("raw")} />
            </div>
            <pre style={{
              padding: "20px", color: "#94a3b8", fontFamily: "monospace", fontSize: "13px",
              lineHeight: "1.7", overflowX: "auto", maxHeight: "400px", margin: 0,
            }}>
              {responseTab === "pretty" ? prettyBody : response.body}
            </pre>
          </div>
        )}

        {/* Saved Requests */}
        <div style={{ background: "#0f1117", border: "1px solid #1e2235", borderRadius: "12px", padding: "16px" }}>
          <h3 style={{ color: "#e2e8f0", marginBottom: "10px", fontSize: "14px" }}>
            📋 Saved Requests {selectedProjectId && projects.find((p) => p.id === selectedProjectId)?.name && `in "${projects.find((p) => p.id === selectedProjectId)?.name}"`}
          </h3>
          {savedRequests.length === 0 && (
            <p style={{ color: "#64748b", fontSize: "13px" }}>No saved requests. Create a request above and click "Save to Project".</p>
          )}
          {savedRequests.map((req) => (
            <div key={req.id} style={{ padding: "10px", borderBottom: "1px solid #1e2235", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div onClick={() => { setMethod(req.method); setUrl(req.url); setHeaders(req.headers); setBody(req.body); }} style={{ cursor: "pointer", flex: 1 }}>
                <strong style={{ color: METHOD_CONFIG[req.method]?.color || "#6366f1" }}>{req.method}</strong>
                <span style={{ color: "#94a3b8", marginLeft: "12px", fontSize: "13px" }}>{req.url}</span>
                {req.expectedStatus && (
                  <span style={{ marginLeft: "12px", background: "#1e293b", padding: "2px 6px", borderRadius: "4px", fontSize: "10px", color: "#64748b" }}>
                    Expected: {req.expectedStatus}
                  </span>
                )}
              </div>
              <button onClick={() => deleteRequest(req.id)} style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", fontSize: "16px" }}>🗑️</button>
            </div>
          ))}
        </div>

        {/* Test Results */}
        {runResults.length > 0 && (
          <div style={{ marginTop: "24px", background: "#0f1117", border: "1px solid #1e2235", borderRadius: "12px", padding: "16px" }}>
            <h3 style={{ color: "#e2e8f0", marginBottom: "16px", fontSize: "14px" }}>🧪 Test Results</h3>
            {runResults.map((res, index) => (
              <div key={index} style={{
                padding: "12px", marginBottom: "8px", borderRadius: "8px",
                background: res.passed ? "rgba(74,222,128,0.05)" : "rgba(248,113,113,0.05)",
                border: `1px solid ${res.passed ? "#4ade8020" : "#f8717120"}`,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                  <span style={{ background: METHOD_CONFIG[res.method]?.bg || "#1e2235", color: METHOD_CONFIG[res.method]?.color || "#94a3b8", padding: "2px 8px", borderRadius: "4px", fontSize: "11px", fontWeight: 700 }}>{res.method}</span>
                  <span style={{ color: "#e2e8f0", fontSize: "13px", flex: 1 }}>{res.url}</span>
                  <span style={{ color: res.passed ? "#4ade80" : "#f87171", fontWeight: 700, fontSize: "13px" }}>{res.passed ? "✅ PASSED" : "❌ FAILED"}</span>
                </div>
                <div style={{ fontSize: "12px", color: "#64748b" }}>
                  Expected: {res.expectedStatus} | Actual: {res.actualStatus}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}