import React, { useState, useRef, useEffect } from "react";
import axios from "axios";

const METHOD_CONFIG = {
  GET: { color: "#4ade80", bg: "rgba(74,222,128,0.12)" },
  POST: { color: "#60a5fa", bg: "rgba(96,165,250,0.12)" },
  PUT: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  DELETE: { color: "#f87171", bg: "rgba(248,113,113,0.12)" },
};


const StatusBadge = ({ status }) => {
  const color = status >= 500 ? "#f87171" : status >= 400 ? "#f59e0b" : status >= 300 ? "#60a5fa" : "#4ade80";
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "6px",
      background: `${color}18`, border: `1px solid ${color}40`,
      color, padding: "3px 10px", borderRadius: "20px",
      fontFamily: "'JetBrains Mono', monospace", fontSize: "13px", fontWeight: 600,
    }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: color, display: "inline-block" }} />
      {status}
    </span>
  );
};

const Tab = ({ label, active, onClick }) => (
  <button onClick={onClick} style={{
    background: "none", border: "none", cursor: "pointer",
    padding: "8px 18px", fontFamily: "'JetBrains Mono', monospace",
    fontSize: "12px", fontWeight: 600, letterSpacing: "0.06em",
    color: active ? "#e2e8f0" : "#64748b",
    borderBottom: active ? "2px solid #6366f1" : "2px solid transparent",
    transition: "all 0.2s", textTransform: "uppercase",
  }}>
    {label}
  </button>
);

export default function App() {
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
  const timerRef = useRef(null);

  const cfg = METHOD_CONFIG[method];

  useEffect(() => {
    if (loading) {
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed(p => p + 10), 10);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [loading]);
  useEffect(() => {
    fetchSavedRequests();
  }, []);
  const fetchSavedRequests = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/requests");
      setSavedRequests(res.data);
    } catch (err) {
      console.error("Failed to fetch saved requests");
    }
  };
  const sendRequest = async () => {

    let parsedBody = body;


    try {
      if (body && (method === "POST" || method === "PUT")) {
        JSON.parse(body);
      }
    } catch {
      setError("Invalid JSON in body");
      return;
    }


    if (!url.trim()) {
      setError("URL is required");
      return;
    }


    let parsedHeaders = {};
    try {
      parsedHeaders = headers ? JSON.parse(headers) : {};
    } catch {
      setError("Invalid JSON in headers");
      return;
    }

    setError(null);
    setLoading(true);
    setResponse(null);

    try {

      const res = await axios.post("http://localhost:8080/api/test", {
        method,
        url,
        body: method === "GET" ? "" : body,
        headers: parsedHeaders
      });

      setResponse(res.data);

      setHistory(h => [
        { method, url, status: res.data.status, time: res.data.responseTime },
        ...h.slice(0, 4)
      ]);

    } catch (err) {
      setError(err.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const prettyBody = (() => {
    if (!response?.body) return "";
    try { return JSON.stringify(JSON.parse(response.body), null, 2); }
    catch { return response.body; }
  })();
  const saveRequest = async () => {

    if (!url.trim()) {
      setError("URL is required");
      return;
    }

    try {

      await axios.post("http://localhost:8080/api/save", {
        name: url,
        method: method,
        url: url,
        headers: headers || "{}",
        body: body || ""
      });
      fetchSavedRequests();

      alert("Request saved successfully!");

    } catch (err) {
      setError("Failed to save request");
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#0a0d14",
      fontFamily: "'JetBrains Mono', monospace",
      display: "flex", flexDirection: "column",
      padding: "0",
      backgroundImage: "radial-gradient(ellipse 80% 40% at 50% -10%, rgba(99,102,241,0.15) 0%, transparent 60%)",
    }}>
      {/* Google Font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #0f1117; }
        ::-webkit-scrollbar-thumb { background: #2d3148; border-radius: 3px; }
        ::selection { background: #6366f130; }
        textarea:focus, input:focus { outline: none; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:.4 } }
        @keyframes fadeUp { from { opacity:0; transform: translateY(12px); } to { opacity:1; transform: none; } }
      `}</style>

      {/* Header */}
      <header style={{
        padding: "18px 32px", borderBottom: "1px solid #1e2235",
        display: "flex", alignItems: "center", gap: "14px",
        background: "rgba(10,13,20,0.8)", backdropFilter: "blur(12px)",
        position: "sticky", top: 0, zIndex: 10,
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
        {history.length > 0 && (
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <span style={{ color: "#475569", fontSize: "11px", marginRight: "4px" }}>RECENT</span>
            {history.map((h, i) => (
              <button key={i} onClick={() => setUrl(h.url)} title={h.url} style={{
                background: METHOD_CONFIG[h.method]?.bg || "#1e2235",
                border: `1px solid ${METHOD_CONFIG[h.method]?.color || "#334"}40`,
                color: METHOD_CONFIG[h.method]?.color || "#94a3b8",
                padding: "3px 8px", borderRadius: "6px", cursor: "pointer",
                fontSize: "10px", fontFamily: "inherit", fontWeight: 600,
              }}>
                {h.method}
              </button>
            ))}
          </div>
        )}
      </header>

      <main style={{ flex: 1, padding: "28px 32px", maxWidth: "1000px", width: "100%", margin: "0 auto" }}>

        {/* URL Bar */}
        <div style={{
          display: "flex", gap: "10px", marginBottom: "24px",
          background: "#0f1117", border: "1px solid #1e2235",
          borderRadius: "12px", padding: "6px 6px 6px 6px",
          boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
          transition: "border-color 0.2s",
        }}>
          {/* Method selector */}
          <div style={{ position: "relative" }}>
            <select value={method} onChange={e => setMethod(e.target.value)} style={{
              appearance: "none", background: cfg.bg,
              border: `1px solid ${cfg.color}40`, color: cfg.color,
              padding: "10px 36px 10px 14px", borderRadius: "8px",
              fontFamily: "'JetBrains Mono', monospace", fontSize: "13px", fontWeight: 700,
              cursor: "pointer", letterSpacing: "0.06em",
            }}>
              {Object.keys(METHOD_CONFIG).map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <svg style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
              width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={cfg.color} strokeWidth="2.5">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>

          {/* URL input */}
          <input type="text" value={url} onChange={e => setUrl(e.target.value)}
            onKeyDown={e => e.key === "Enter" && sendRequest()}
            placeholder="https://api.example.com/endpoint"
            style={{
              flex: 1, background: "transparent", border: "none",
              color: "#e2e8f0", fontFamily: "'JetBrains Mono', monospace",
              fontSize: "14px", padding: "10px 12px",
            }}
          />

          {/* Send button */}
          <button onClick={sendRequest} disabled={loading} style={{
            background: loading ? "#1e2235" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
            border: "none", color: "white", padding: "10px 22px",
            borderRadius: "8px", cursor: loading ? "not-allowed" : "pointer",
            fontFamily: "'JetBrains Mono', monospace", fontSize: "13px", fontWeight: 700,
            letterSpacing: "0.05em", display: "flex", alignItems: "center", gap: "8px",
            transition: "all 0.2s", opacity: loading ? 0.7 : 1,
            boxShadow: loading ? "none" : "0 2px 12px rgba(99,102,241,0.4)",
          }}>
            {loading ? (
              <>
                <span style={{ width: 14, height: 14, border: "2px solid #ffffff40", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite", display: "inline-block" }} />
                {(elapsed / 1000).toFixed(2)}s
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
                Send
              </>
            )}
          </button>
          <button
            onClick={saveRequest}
            style={{
              background: "#1e293b",
              border: "1px solid #334155",
              color: "#e2e8f0",
              padding: "10px 18px",
              borderRadius: "8px",
              cursor: "pointer",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "13px",
              fontWeight: 600,
              marginLeft: "10px"
            }}
          >
            Save
          </button>
        </div>

        {error && (
          <div style={{
            background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.3)",
            color: "#f87171", padding: "10px 16px", borderRadius: "8px",
            fontSize: "13px", marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px",
          }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </div>
        )}

        {/* Request Panel */}
        <div style={{
          background: "#0f1117", border: "1px solid #1e2235",
          borderRadius: "12px", overflow: "hidden", marginBottom: "24px",
        }}>
          <div style={{ borderBottom: "1px solid #1e2235", padding: "0 8px", display: "flex" }}>
            <Tab label="Body" active={activeTab === "body"} onClick={() => setActiveTab("body")} />
            <Tab label="Headers" active={activeTab === "headers"} onClick={() => setActiveTab("headers")} />
          </div>
          <div style={{ padding: "0" }}>
            <textarea
              value={activeTab === "body" ? body : headers}
              onChange={e => activeTab === "body" ? setBody(e.target.value) : setHeaders(e.target.value)}
              placeholder={activeTab === "body"
                ? '{\n  "key": "value"\n}'
                : '{\n  "Authorization": "Bearer token"\n}'}
              rows={8}
              style={{
                width: "100%", background: "transparent", border: "none",
                color: "#94a3b8", fontFamily: "'JetBrains Mono', monospace",
                fontSize: "13px", lineHeight: "1.7", padding: "16px 20px",
                resize: "vertical",
              }}
            />
          </div>
        </div>

        {/* Response Panel */}
        {response && (
          <div style={{
            background: "#0f1117", border: "1px solid #1e2235",
            borderRadius: "12px", overflow: "hidden",
            animation: "fadeUp 0.3s ease",
          }}>
            <div style={{
              borderBottom: "1px solid #1e2235", padding: "10px 16px",
              display: "flex", alignItems: "center", gap: "12px",
            }}>
              <span style={{ color: "#475569", fontSize: "11px", fontWeight: 600, letterSpacing: "0.08em" }}>RESPONSE</span>
              <StatusBadge status={response.status} />
              <span style={{
                color: "#64748b", fontSize: "12px",
                display: "flex", alignItems: "center", gap: "5px",
              }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                </svg>
                {response.responseTime} ms
              </span>
              <div style={{ flex: 1 }} />
              <Tab label="Pretty" active={responseTab === "pretty"} onClick={() => setResponseTab("pretty")} />
              <Tab label="Raw" active={responseTab === "raw"} onClick={() => setResponseTab("raw")} />
            </div>
            <pre style={{
              padding: "20px", color: "#94a3b8",
              fontFamily: "'JetBrains Mono', monospace", fontSize: "13px",
              lineHeight: "1.7", overflowX: "auto", maxHeight: "400px",
              overflowY: "auto", margin: 0,
            }}>
              {responseTab === "pretty" ? prettyBody : response.body}
            </pre>
          </div>
        )}

        {!response && !loading && (
          <div style={{
            textAlign: "center", padding: "48px 0", color: "#1e2235",
          }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#1e2a45" strokeWidth="1.2" style={{ margin: "0 auto 12px", display: "block" }}>
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
            <div style={{ color: "#334155", fontSize: "13px" }}>Enter a URL and hit Send</div>
          </div>
        )}
        <div style={{
          marginTop: "30px",
          background: "#0f1117",
          border: "1px solid #1e2235",
          borderRadius: "12px",
          padding: "16px"
        }}>
          <h3 style={{ color: "#e2e8f0", marginBottom: "10px" }}>
            Saved Requests
          </h3>

          {savedRequests.length === 0 && (
            <p style={{ color: "#64748b" }}>No saved requests</p>
          )}

          {savedRequests.map((req) => (
            <div
              key={req.id}
              onClick={() => {
                setMethod(req.method);
                setUrl(req.url);
                setHeaders(req.headers);
                setBody(req.body);
              }}
              style={{
                padding: "10px",
                borderBottom: "1px solid #1e2235",
                cursor: "pointer",
                color: "#94a3b8"
              }}
            >
              <strong style={{ color: "#6366f1" }}>{req.method}</strong> {req.url}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}