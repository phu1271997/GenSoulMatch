import React, { useState, useEffect, useCallback } from "react";
import { getMatchCount, getMatch, getSoul, getListing, SoulProfile, Listing } from "../genlayer";
import { Sparkles, MessageSquare, ShieldAlert, Star, RefreshCw } from "lucide-react";

interface ConnectionFeedProps {
  walletAddress: string;
}

interface LoadedConnection {
  matchId: number;
  soulId: number;
  listingId: number;
  score: number;
  verdict: any;
  soul: SoulProfile | null;
  listing: Listing | null;
}

export const ConnectionFeed: React.FC<ConnectionFeedProps> = ({ walletAddress }) => {
  const [connections, setConnections] = useState<LoadedConnection[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setError("");
    const list: LoadedConnection[] = [];

    try {
      const count = await getMatchCount();
      console.log(`Feed: total match evaluations registered: ${count}`);

      // Loop through matches backwards to show newest first
      for (let i = count - 1; i >= 0; i--) {
        const details = await getMatch(i);
        if (details && details.status === "MATCHED") {
          let parsedVerdict = null;
          try {
            parsedVerdict = JSON.parse(details.verdict);
          } catch (e) {
            console.error("Failed to parse verdict JSON inside feed:", e);
          }

          // Fetch associated Soul and Listing details to verify ownership and display content
          const soul = await getSoul(details.soulId);
          const listing = await getListing(details.listingId);

          list.push({
            matchId: i,
            soulId: details.soulId,
            listingId: details.listingId,
            score: details.score,
            verdict: parsedVerdict,
            soul,
            listing,
          });
        }
      }
      setConnections(list);
    } catch (err) {
      console.error("Error loading connections feed:", err);
      setError("Failed to index historical connections. Ensure RPC provider is online.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
    const timer = setInterval(loadFeed, 20000);
    return () => clearInterval(timer);
  }, [loadFeed]);

  const hasAccess = (conn: LoadedConnection): boolean => {
    if (!walletAddress) return false;
    const userAddr = walletAddress.toLowerCase();
    const soulOwner = conn.soul?.owner?.toLowerCase();
    const listingOwner = conn.listing?.owner?.toLowerCase();
    return userAddr === soulOwner || userAddr === listingOwner;
  };

  const getBountyDisplay = (bounty: bigint): string => {
    if (bounty === BigInt(0)) return "None";
    // Convert Wei back to GEN
    const gen = Number(bounty) / 1e18;
    return `${gen} GEN`;
  };

  return (
    <div>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "2rem"
      }}>
        <div>
          <h2 style={{ fontSize: "1.6rem", fontFamily: "var(--font-display)", marginBottom: "0.25rem" }}>
            Sealed Connections Feed
          </h2>
          <p className="subtitle" style={{ fontSize: "0.9rem" }}>
            Live directory of high-resonance matches approved by on-chain AI and final consensus.
          </p>
        </div>
        <button
          onClick={loadFeed}
          className="cosmic-btn btn-outline"
          style={{ width: "auto", padding: "0.5rem 1rem", borderRadius: "1.5rem", display: "flex", gap: "0.5rem" }}
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? "spin" : ""} style={{ animation: loading ? "spin 1.5s infinite linear" : "none" }} />
          Reload Feed
        </button>
      </div>

      {error && (
        <div style={{
          background: "rgba(239, 68, 68, 0.08)",
          border: "1px solid rgba(239, 68, 68, 0.25)",
          color: "#ef4444",
          padding: "1rem",
          borderRadius: "0.75rem",
          marginBottom: "1.5rem",
          fontSize: "0.9rem"
        }}>
          {error}
        </div>
      )}

      {loading && connections.length === 0 ? (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <RefreshCw size={36} style={{ color: "var(--color-primary)", animation: "spin 1.5s infinite linear", marginBottom: "1rem" }} />
          <p className="subtitle">Searching the galaxy for sealed connections...</p>
        </div>
      ) : connections.length === 0 ? (
        <div className="cosmic-card" style={{ textAlign: "center", padding: "4rem 2rem", borderStyle: "dashed" }}>
          <ShieldAlert size={48} style={{ color: "var(--color-text-muted)", margin: "0 auto 1.5rem auto", opacity: 0.5 }} />
          <h3 style={{ fontSize: "1.3rem", color: "#fff", marginBottom: "0.5rem" }}>No Connections Sealed Yet</h3>
          <p className="subtitle" style={{ maxWidth: "450px", margin: "0 auto" }}>
            The cosmic ledger is currently silent. Publish listings, register profiles, and initiate matchmaking to record the first destiny connection!
          </p>
        </div>
      ) : (
        <div className="grid-cols-2">
          {connections.map((conn) => (
            <div key={conn.matchId} className="cosmic-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                {/* Header info */}
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1.25rem",
                  borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
                  paddingBottom: "0.75rem"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span className="cosmic-badge badge-success">
                      <Sparkles size={12} />
                      Resonance Sealed
                    </span>
                  </div>
                  <span style={{ fontSize: "2rem", fontWeight: 800, fontFamily: "var(--font-display)", color: "var(--color-primary)", textShadow: "0 0 10px rgba(168,85,247,0.3)" }}>
                    {conn.score}%
                  </span>
                </div>

                {/* Listing Description Preview */}
                <div style={{ marginBottom: "1.25rem" }}>
                  <h4 style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.35rem" }}>
                    Project Listing #{conn.listingId}
                  </h4>
                  <p style={{ fontSize: "0.95rem", lineHeight: 1.5, color: "#fff" }}>
                    {conn.listing ? conn.listing.description : "Loading listing scope..."}
                  </p>
                  {conn.listing?.url && (
                    <a
                      href={conn.listing.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: "0.8rem", color: "var(--color-accent)", textDecoration: "none", display: "inline-block", marginTop: "0.25rem" }}
                    >
                      View Project Web Context ↗
                    </a>
                  )}
                </div>

                {/* Soul Values Preview */}
                <div style={{ marginBottom: "1.5rem" }}>
                  <h4 style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.35rem" }}>
                    Matched Builder Soul #{conn.soulId}
                  </h4>
                  <p style={{ fontSize: "0.95rem", lineHeight: 1.5, color: "rgba(255,255,255,0.85)" }}>
                    {conn.soul ? conn.soul.profileText : "Loading soul essence..."}
                  </p>
                  {conn.soul?.url && (
                    <a
                      href={conn.soul.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: "0.8rem", color: "var(--color-primary)", textDecoration: "none", display: "inline-block", marginTop: "0.25rem" }}
                    >
                      View Builder Web Profile ↗
                    </a>
                  )}
                </div>

                {/* Themes chips */}
                {conn.verdict?.shared_themes && (
                  <div className="chips-container" style={{ margin: "1rem 0" }}>
                    {conn.verdict.shared_themes.map((theme: string, idx: number) => (
                      <span key={idx} className="chip-theme" style={{ fontSize: "0.75rem" }}>
                        <Star size={10} style={{ fill: "var(--color-primary)" }} />
                        {theme}
                      </span>
                    ))}
                  </div>
                )}

                {/* Verdict Reasoning */}
                <div style={{
                  background: "rgba(255,255,255,0.02)",
                  borderLeft: "2px solid var(--color-primary)",
                  padding: "0.75rem 1rem",
                  borderRadius: "0 0.5rem 0.5rem 0",
                  fontSize: "0.85rem",
                  fontStyle: "italic",
                  lineHeight: 1.5,
                  color: "var(--color-text-muted)",
                  marginBottom: "1.5rem"
                }}>
                  "{conn.verdict ? conn.verdict.reasoning : "Parsing AI decision context..."}"
                </div>
              </div>

              {/* Private contact decryption panel */}
              <div style={{
                background: "rgba(10, 6, 22, 0.4)",
                border: "1px solid var(--color-border)",
                borderRadius: "0.75rem",
                padding: "1rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                marginTop: "auto"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}>
                  <span style={{ color: "var(--color-text-muted)" }}>Match Bounty Pool:</span>
                  <strong style={{ color: "var(--color-gold)", fontFamily: "var(--font-display)" }}>
                    {conn.listing ? getBountyDisplay(conn.listing.bounty) : "0 GEN"}
                  </strong>
                </div>

                <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: "0.5rem", marginTop: "0.5rem" }}>
                  {hasAccess(conn) ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                      <span style={{ fontSize: "0.75rem", color: "var(--color-primary)", textTransform: "uppercase", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        <MessageSquare size={12} />
                        Frequency Contact Unlocked (Private to Matches):
                      </span>
                      <strong style={{ fontSize: "0.95rem", color: "#fff" }}>
                        {conn.soul ? conn.soul.contact : "Retrieving Contact..."}
                      </strong>
                    </div>
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
                      <ShieldAlert size={14} style={{ color: "var(--color-gold)" }} />
                      Contact details restricted. Authenticate as Soul or Listing owner to view.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
