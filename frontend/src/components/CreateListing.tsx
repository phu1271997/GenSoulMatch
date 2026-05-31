import React, { useState } from "react";
import { createListing } from "../genlayer";
import { FolderKanban, Globe, Coins, AlertCircle, Sparkles } from "lucide-react";

interface CreateListingProps {
  walletAddress: string;
  onSuccess: (id: number) => void;
}

export const CreateListing: React.FC<CreateListingProps> = ({ walletAddress, onSuccess }) => {
  const [description, setDescription] = useState("");
  const [listingUrl, setListingUrl] = useState("");
  const [bounty, setBounty] = useState("0");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [registeredId, setRegisteredId] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress) {
      setError("Please connect your wallet first.");
      return;
    }
    if (!description.trim()) {
      setError("Project description and scope are required.");
      return;
    }

    const parsedBounty = parseInt(bounty, 10);
    if (isNaN(parsedBounty) || parsedBounty < 0) {
      setError("Bounty must be a non-negative integer.");
      return;
    }

    setLoading(true);
    setError("");
    setRegisteredId(null);

    try {
      // Convert bounty GEN to Wei (1 GEN = 1e18 Wei)
      // Since floats are disallowed, we use BigInt multiplication
      const bountyWei = BigInt(parsedBounty) * BigInt(10 ** 18);

      const assignedId = await createListing(
        walletAddress,
        listingUrl.trim(),
        description.trim(),
        bountyWei
      );

      setRegisteredId(assignedId);
      onSuccess(assignedId);
      // Reset form
      setDescription("");
      setListingUrl("");
      setBounty("0");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to publish listing. Please check gas and try again.");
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
          <FolderKanban size={24} style={{ color: "var(--color-primary)" }} />
        </div>
        <div>
          <h2 style={{ fontSize: "1.5rem", marginBottom: "0.25rem" }}>Create Project Listing</h2>
          <p className="subtitle" style={{ fontSize: "0.85rem" }}>Post an idea, product, or startup role with optional locked GEN rewards.</p>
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
            <span style={{ fontWeight: 700, fontFamily: "var(--font-display)" }}>Listing Published Successfully!</span>
          </div>
          <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", marginBottom: "0.75rem" }}>
            Your idea details and locked bounty has been logged on-chain.
          </p>
          <div style={{
            background: "rgba(10, 6, 22, 0.5)",
            padding: "0.5rem 1rem",
            borderRadius: "0.5rem",
            display: "inline-block",
            fontSize: "1.1rem",
            border: "1px dashed rgba(16, 185, 129, 0.4)"
          }}>
            Assigned Listing ID: <strong style={{ color: "#fff", fontFamily: "var(--font-display)" }}>{registeredId}</strong>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="cosmic-input-wrapper">
          <label className="cosmic-label">1. Project Description, Mission & Scope</label>
          <textarea
            className="cosmic-textarea"
            placeholder="Describe the startup idea, required alignment values, technical skill needs, and overall vision..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="cosmic-input-wrapper">
          <label className="cosmic-label">2. Project/Listing Link (Optional context)</label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <Globe size={18} style={{ position: "absolute", left: "1rem", color: "var(--color-text-muted)" }} />
            <input
              type="url"
              className="cosmic-input"
              style={{ paddingLeft: "2.75rem", width: "100%" }}
              placeholder="https://yourproject.com or whitepaper/repo link"
              value={listingUrl}
              onChange={(e) => setListingUrl(e.target.value)}
              disabled={loading}
            />
          </div>
          <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>
            Providing a URL allows the consensus AI to render the live web contents for richer matching accuracy.
          </span>
        </div>

        <div className="cosmic-input-wrapper">
          <label className="cosmic-label">3. Native GEN Bounty Reward (Wei/Integer only)</label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <Coins size={18} style={{ position: "absolute", left: "1rem", color: "var(--color-text-muted)" }} />
            <input
              type="number"
              min="0"
              step="1"
              className="cosmic-input"
              style={{ paddingLeft: "2.75rem", width: "100%" }}
              placeholder="0 (Optional reward for the selected resonance fit)"
              value={bounty}
              onChange={(e) => setBounty(e.target.value)}
              disabled={loading}
            />
          </div>
          <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>
            This bounty amount is transferred immediately from your wallet and locked inside the listing's storage. It is automatically distributed upon match finalization.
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
              Deploying Contract Call...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Publish Listing & Lock Bounty
            </>
          )}
        </button>
      </form>
    </div>
  );
};
