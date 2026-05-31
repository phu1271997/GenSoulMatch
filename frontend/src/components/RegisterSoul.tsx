import React, { useState } from "react";
import { registerSoul } from "../genlayer";
import { User, Globe, MessageSquare, AlertCircle, Sparkles } from "lucide-react";

interface RegisterSoulProps {
  walletAddress: string;
  onSuccess: (id: number) => void;
}

export const RegisterSoul: React.FC<RegisterSoulProps> = ({ walletAddress, onSuccess }) => {
  const [profileText, setProfileText] = useState("");
  const [profileUrl, setProfileUrl] = useState("");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [registeredId, setRegisteredId] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress) {
      setError("Please connect your wallet first.");
      return;
    }
    if (!profileText.trim()) {
      setError("Profile values/passions text is required.");
      return;
    }
    if (!contact.trim()) {
      setError("Contact handle is required (revealed on matches).");
      return;
    }

    setLoading(true);
    setError("");
    setRegisteredId(null);

    try {
      const assignedId = await registerSoul(
        walletAddress,
        profileText.trim(),
        profileUrl.trim(),
        contact.trim()
      );
      setRegisteredId(assignedId);
      onSuccess(assignedId);
      // Reset form
      setProfileText("");
      setProfileUrl("");
      setContact("");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to register soul profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cosmic-card" style={{ maxWidth: "680px", margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <div style={{
          background: "linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(236, 72, 153, 0.2) 100%)",
          padding: "0.6rem",
          borderRadius: "0.5rem",
          border: "1px solid var(--color-primary)"
        }}>
          <User size={24} className="text-purple-400" style={{ color: "var(--color-primary)" }} />
        </div>
        <div>
          <h2 style={{ fontSize: "1.5rem", marginBottom: "0.25rem" }}>Register Soul Frequency</h2>
          <p className="subtitle" style={{ fontSize: "0.85rem" }}>Create your immutable on-chain identity comparing energy alignment and destiny fits.</p>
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

      {registeredId !== null && (
        <div style={{
          background: "rgba(16, 185, 129, 0.08)",
          border: "1px solid rgba(16, 185, 129, 0.25)",
          color: "#34d399",
          padding: "1.25rem",
          borderRadius: "0.75rem",
          marginBottom: "1.5rem",
          textAlign: "center"
        }}>
          <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
            <Sparkles size={20} />
            <span style={{ fontWeight: 700, fontFamily: "var(--font-display)" }}>Soul Profile Registered Successfully!</span>
          </div>
          <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", marginBottom: "0.75rem" }}>
            Your frequency profile has been immutably recorded in the ledger.
          </p>
          <div style={{
            background: "rgba(10, 6, 22, 0.5)",
            padding: "0.5rem 1rem",
            borderRadius: "0.5rem",
            display: "inline-block",
            fontSize: "1.1rem",
            border: "1px dashed rgba(16, 185, 129, 0.4)"
          }}>
            Assigned Soul ID: <strong style={{ color: "#fff", fontFamily: "var(--font-display)" }}>{registeredId}</strong>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="cosmic-input-wrapper">
          <label className="cosmic-label">1. Core Essence, Values & Style</label>
          <textarea
            className="cosmic-textarea"
            placeholder="Describe your core working philosophy, what kind of missions ignite your passion, your technical strengths, and your team working style..."
            value={profileText}
            onChange={(e) => setProfileText(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="cosmic-input-wrapper">
          <label className="cosmic-label">2. Personal Web Link (Optional context)</label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <Globe size={18} style={{ position: "absolute", left: "1rem", color: "var(--color-text-muted)" }} />
            <input
              type="url"
              className="cosmic-input"
              style={{ paddingLeft: "2.75rem", width: "100%" }}
              placeholder="https://github.com/yourusername or personal website"
              value={profileUrl}
              onChange={(e) => setProfileUrl(e.target.value)}
              disabled={loading}
            />
          </div>
          <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>
            If provided, validators will dynamically render this website to parse rich off-chain contextual signals for alignment matchmaking.
          </span>
        </div>

        <div className="cosmic-input-wrapper">
          <label className="cosmic-label">3. Secure Contact Details</label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <MessageSquare size={18} style={{ position: "absolute", left: "1rem", color: "var(--color-text-muted)" }} />
            <input
              type="text"
              className="cosmic-input"
              style={{ paddingLeft: "2.75rem", width: "100%" }}
              placeholder="Telegram handle, discord username, or secure email"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              disabled={loading}
            />
          </div>
          <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>
            Highly Encrypted: This handle will only be unlocked and visible to listing owners when an AI matchmaking score clears the resonance threshold.
          </span>
        </div>

        <button
          type="submit"
          className="cosmic-btn"
          disabled={loading || !walletAddress}
          style={{ marginTop: "1rem" }}
        >
          {loading ? (
            <>
              <div className="spinner" style={{
                width: "20px",
                height: "20px",
                border: "2px solid rgba(255,255,255,0.2)",
                borderTopColor: "#fff",
                borderRadius: "50%",
                animation: "numPulse 1s infinite linear"
              }} />
              Finalizing Transaction...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Register Soul Frequencies
            </>
          )}
        </button>
      </form>
    </div>
  );
};
