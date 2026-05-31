import React, { useState, useEffect } from "react";
import { requestMatch, evaluateMatch, getMatch, getSoulCount, getListingCount } from "../genlayer";
import { Sparkles, AlertCircle, RefreshCw, Cpu, Star, CheckCircle, ShieldAlert, Award } from "lucide-react";

interface RequestMatchProps {
  walletAddress: string;
  onMatchComplete: () => void;
}

export const RequestMatch: React.FC<RequestMatchProps> = ({ walletAddress, onMatchComplete }) => {
  const [soulId, setSoulId] = useState("");
  const [listingId, setListingId] = useState("");
  const [maxSoul, setMaxSoul] = useState(0);
  const [maxListing, setMaxListing] = useState(0);

  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState("");
  const [currentMatchId, setCurrentMatchId] = useState<number | null>(null);

  // Poll state variables
  const [matchStatus, setMatchStatus] = useState<string>("NONE");
  const [matchScore, setMatchScore] = useState<number | null>(null);
  const [parsedVerdict, setParsedVerdict] = useState<any | null>(null);

  // Load contract limits on mount for better dropdown selections
  useEffect(() => {
    async function loadLimits() {
      try {
        const sc = await getSoulCount();
        const lc = await getListingCount();
        setMaxSoul(sc);
        setMaxListing(lc);
      } catch (err) {
        console.warn("Failed to fetch count limits, defaulting to manual input:", err);
      }
    }
    loadLimits();
    const interval = setInterval(loadLimits, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress) {
      setError("Please connect your wallet first.");
      return;
    }
    if (soulId === "" || listingId === "") {
      setError("Please specify both Soul ID and Listing ID.");
      return;
    }

    setLoading(true);
    setError("");
    setCurrentMatchId(null);
    setMatchStatus("NONE");
    setMatchScore(null);
    setParsedVerdict(null);

    try {
      const mid = await requestMatch(walletAddress, Number(soulId), Number(listingId));
      setCurrentMatchId(mid);
      setMatchStatus("PENDING");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Match request failed. Verify your soul ownership and listing state.");
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async () => {
    if (currentMatchId === null || !walletAddress) return;
    setEvaluating(true);
    setError("");

    try {
      const rawVerdict = await evaluateMatch(walletAddress, currentMatchId);
      console.log("Raw Verdict returned:", rawVerdict);

      // Fetch latest final match state
      const details = await getMatch(currentMatchId);
      if (details) {
        setMatchStatus(details.status);
        setMatchScore(details.score);
        try {
          const parsed = JSON.parse(details.verdict);
          setParsedVerdict(parsed);
        } catch (ex) {
          console.error("Failed to parse verdict JSON:", ex);
          setParsedVerdict({
            match_score: details.score,
            resonance: { values: 50, mission: 50, energy: 50, skills_fit: 50 },
            shared_themes: ["Unstructured Parsing Error"],
            reasoning: "The contract evaluated the resonance successfully, but the output could not be fully parsed into fields.",
            recommendation: details.status === "MATCHED" ? "CONNECT" : "PASS"
          });
        }
        onMatchComplete();
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Match evaluation failed. Validator consensus could not be reached.");
    } finally {
      setEvaluating(false);
    }
  };

  // Convert score to svg circle coordinates
  const strokeDasharray = 2 * Math.PI * 90; // R = 90
  const scorePercent = matchScore !== null ? matchScore : 0;
  const strokeDashoffset = strokeDasharray - (scorePercent / 100) * strokeDasharray;

  return (
    <div className="cosmic-card" style={{ maxWidth: "800px", margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <div style={{
          background: "linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(236, 72, 153, 0.2) 100%)",
          padding: "0.6rem",
          borderRadius: "0.5rem",
          border: "1px solid var(--color-primary)"
        }}>
          <Cpu size={24} style={{ color: "var(--color-primary)" }} />
        </div>
        <div>
          <h2 style={{ fontSize: "1.5rem", marginBottom: "0.25rem" }}>Resonance Engine</h2>
          <p className="subtitle" style={{ fontSize: "0.85rem" }}>Align your personal frequency with posted ideas via validator-consensus AI matchmaking.</p>
        </div>
      </div>

      {error && (
        <div style={{
          background: "rgba(239, 68, 68, 0.08)",
          border: "1px solid rgba(239, 68, 68, 0.25)",
          color: "#ef4444",
          padding: "1rem",
          borderRadius: "0.75rem",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "1.5rem",
          fontSize: "0.9rem"
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: REQUEST PAIRING */}
      {matchStatus === "NONE" && (
        <form onSubmit={handleRequest}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "1.5rem" }}>
            <div className="cosmic-input-wrapper">
              <label className="cosmic-label">Select Your Soul ID</label>
              {maxSoul > 0 ? (
                <select
                  className="cosmic-select"
                  value={soulId}
                  onChange={(e) => setSoulId(e.target.value)}
                  disabled={loading}
                >
                  <option value="">-- Choose Soul --</option>
                  {Array.from({ length: maxSoul }).map((_, idx) => (
                    <option key={idx} value={idx}>Soul Profile #{idx}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="number"
                  min="0"
                  className="cosmic-input"
                  placeholder="Enter Soul ID (e.g. 0)"
                  value={soulId}
                  onChange={(e) => setSoulId(e.target.value)}
                  disabled={loading}
                />
              )}
            </div>

            <div className="cosmic-input-wrapper">
              <label className="cosmic-label">Select Target Listing ID</label>
              {maxListing > 0 ? (
                <select
                  className="cosmic-select"
                  value={listingId}
                  onChange={(e) => setListingId(e.target.value)}
                  disabled={loading}
                >
                  <option value="">-- Choose Listing --</option>
                  {Array.from({ length: maxListing }).map((_, idx) => (
                    <option key={idx} value={idx}>Listing #{idx}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="number"
                  min="0"
                  className="cosmic-input"
                  placeholder="Enter Listing ID (e.g. 0)"
                  value={listingId}
                  onChange={(e) => setListingId(e.target.value)}
                  disabled={loading}
                />
              )}
            </div>
          </div>

          <button
            type="submit"
            className="cosmic-btn"
            disabled={loading || !walletAddress || soulId === "" || listingId === ""}
          >
            {loading ? (
              <>
                <RefreshCw size={18} style={{ animation: "numPulse 1.5s infinite" }} />
                Posting Match Request...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Initiate Resonance Matching
              </>
            )}
          </button>
        </form>
      )}

      {/* STEP 2: EVALUATING / COGNITIVE ANALYSIS STATE */}
      {matchStatus === "PENDING" && (
        <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
          <div style={{
            position: "relative",
            width: "120px",
            height: "120px",
            margin: "0 auto 1.5rem auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <div style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              border: "2px dashed var(--color-primary)",
              animation: "pulseBorder 3s infinite linear"
            }} />
            <Cpu size={40} style={{ color: "var(--color-primary)", animation: "numPulse 2s infinite" }} />
          </div>

          <h3 style={{ fontSize: "1.3rem", marginBottom: "0.5rem" }}>
            Pairing Established (Match ID: #{currentMatchId})
          </h3>
          <p className="subtitle" style={{ fontSize: "0.9rem", maxWidth: "500px", margin: "0 auto 1.5rem auto" }}>
            Click Evaluate to trigger the Intelligent Contract. Validators will render the registered URLs and call the consensus LLM to run subjective resonance matching on-chain.
          </p>

          <button
            onClick={handleEvaluate}
            className="cosmic-btn"
            disabled={evaluating}
            style={{ maxWidth: "320px", margin: "0 auto" }}
          >
            {evaluating ? (
              <>
                <RefreshCw size={18} style={{ animation: "spin 1.5s infinite linear" }} />
                Reaching AI Consensus (1-2m)...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Evaluate Resonance
              </>
            )}
          </button>
        </div>
      )}

      {/* STEP 3: RESONANCE RESULTS (GLOWING DIAL & SUB-SCORES) */}
      {(matchStatus === "MATCHED" || matchStatus === "PASSED") && parsedVerdict && (
        <div style={{ animation: "fadeIn 0.5s ease-out" }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid var(--color-border)",
            paddingBottom: "1rem",
            marginBottom: "1.5rem"
          }}>
            <div>
              <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", textTransform: "uppercase" }}>
                Evaluation ID: #{currentMatchId}
              </span>
              <h3 style={{ fontSize: "1.4rem" }}>Soul Alignment Verdict</h3>
            </div>
            <div>
              {matchStatus === "MATCHED" ? (
                <div className="cosmic-badge badge-success">
                  <CheckCircle size={14} />
                  Destiny Match
                </div>
              ) : (
                <div className="cosmic-badge badge-failed">
                  <ShieldAlert size={14} />
                  Low Alignment
                </div>
              )}
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "2.5rem", alignItems: "center" }}>
            {/* Visual Dial (Left side) */}
            <div style={{ flex: "1 1 240px", textAlign: "center" }}>
              <div className="match-dial-container">
                <svg className="match-dial-svg" viewBox="0 0 200 200">
                  <defs>
                    <linearGradient id="resonanceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="var(--color-primary)" />
                      <stop offset="100%" stopColor="var(--color-secondary)" />
                    </linearGradient>
                  </defs>
                  <circle className="match-dial-bg" cx="100%" cy="100%" r="90" />
                  <circle
                    className="match-dial-progress"
                    cx="100%"
                    cy="100%"
                    r="90"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div className="match-dial-inner">
                  <span className="match-score-num">{matchScore}%</span>
                  <span className="match-score-label">Resonance</span>
                </div>
              </div>
            </div>

            {/* Sub-Scores & Chips (Right side) */}
            <div style={{ flex: "1 1 350px" }}>
              <h4 style={{ fontSize: "1.1rem", marginBottom: "1rem", fontFamily: "var(--font-sans)" }}>
                Frequency Dimensions
              </h4>

              {parsedVerdict.resonance && Object.entries(parsedVerdict.resonance).map(([name, value]: any) => (
                <div key={name} className="resonance-item">
                  <div className="resonance-header">
                    <span className="resonance-name">{name.replace("_", " ")}</span>
                    <span className="resonance-val">{value}%</span>
                  </div>
                  <div className="resonance-track">
                    <div className="resonance-bar" style={{ width: `${value}%` }} />
                  </div>
                </div>
              ))}

              <div className="chips-container" style={{ marginTop: "1.5rem" }}>
                {parsedVerdict.shared_themes && parsedVerdict.shared_themes.map((theme: string, idx: number) => (
                  <span key={idx} className="chip-theme">
                    <Star size={12} style={{ fill: "var(--color-primary)" }} />
                    {theme}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Subjective Reasoning Box */}
          <div style={{
            background: "rgba(10, 6, 22, 0.4)",
            border: "1px solid var(--color-border)",
            borderRadius: "0.75rem",
            padding: "1.5rem",
            marginTop: "2rem"
          }}>
            <h4 style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "1rem",
              color: "#fff",
              marginBottom: "0.75rem"
            }}>
              <Award size={18} style={{ color: "var(--color-gold)" }} />
              On-Chain AI Matchmaker Reasoning
            </h4>
            <p className="subtitle" style={{ fontSize: "0.95rem", color: "var(--color-text-main)", fontStyle: "italic", lineHeight: 1.6 }}>
              "{parsedVerdict.reasoning}"
            </p>
          </div>

          {matchStatus === "MATCHED" && (
            <div style={{
              background: "linear-gradient(90deg, rgba(16, 185, 129, 0.08) 0%, rgba(59, 130, 246, 0.08) 100%)",
              border: "1px solid rgba(16, 185, 129, 0.3)",
              padding: "1.25rem",
              borderRadius: "0.75rem",
              marginTop: "1.5rem",
              textAlign: "center",
              fontFamily: "var(--font-display)",
              fontSize: "0.95rem"
            }}>
              🎉 <strong>Destiny Connection Sealed!</strong> Contact handles are now fully unlocked. If a listing bounty was attached, it has been transferred directly to the Soul owner's wallet on-chain!
            </div>
          )}

          <button
            onClick={() => {
              setMatchStatus("NONE");
              setSoulId("");
              setListingId("");
              setCurrentMatchId(null);
              setParsedVerdict(null);
            }}
            className="cosmic-btn btn-outline"
            style={{ marginTop: "2rem" }}
          >
            Run Another Matchmaking Fit
          </button>
        </div>
      )}
    </div>
  );
};
