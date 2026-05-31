import { useState, useEffect } from "react";
import { connectWallet, CONTRACT_ADDRESS, DEFAULT_CHAIN } from "./genlayer";
import { RegisterSoul } from "./components/RegisterSoul";
import { CreateListing } from "./components/CreateListing";
import { RequestMatch } from "./components/RequestMatch";
import { ConnectionFeed } from "./components/ConnectionFeed";
import { Sparkles, Compass, User, FolderKanban, Award, Cpu, AlertTriangle } from "lucide-react";

function App() {
  const [activeTab, setActiveTab] = useState<"register" | "create" | "match" | "feed">("register");
  const [walletAddress, setWalletAddress] = useState<string>("");
  const [walletError, setWalletError] = useState<string>("");

  // Attempt auto-connect if wallet already pre-approved
  useEffect(() => {
    async function checkPreapproved() {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: "eth_accounts" });
          if (accounts && accounts.length > 0) {
            setWalletAddress(accounts[0]);
          }
        } catch (err) {
          console.warn("Failed auto-retrieving accounts:", err);
        }
      }
    }
    checkPreapproved();
  }, []);

  const handleConnectWallet = async () => {
    setWalletError("");
    try {
      const addr = await connectWallet();
      setWalletAddress(addr);
    } catch (err: any) {
      console.error(err);
      setWalletError(err.message || "Failed to establish connection to MetaMask.");
    }
  };

  const truncateAddress = (addr: string) => {
    if (!addr) return "";
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  return (
    <div className="app-container">
      {/* Background Nebulas */}
      <div className="nebula-glow-1"></div>
      <div className="nebula-glow-2"></div>

      {/* Main Cosmic Header */}
      <header style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        flexWrap: "wrap",
        gap: "1.5rem",
        marginBottom: "3rem",
        position: "relative",
        zIndex: 10
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
            <Sparkles style={{ color: "var(--color-primary)" }} size={20} />
            <span style={{
              fontFamily: "var(--font-display)",
              fontSize: "0.85rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.15em",
              color: "var(--color-secondary)"
            }}>
              Decentralized AI Resonance Protocol
            </span>
          </div>
          <h1 style={{ fontSize: "2.8rem", marginBottom: "0.5rem" }}>
            Gen<span className="title-gradient">SoulMatch</span>
          </h1>
          <p className="subtitle" style={{ maxWidth: "600px", fontSize: "0.95rem" }}>
            Subjective builder alignment and destiny matchmaking solved natively on-chain. Written in Python, evaluated by consensus AI.
          </p>
        </div>

        {/* Wallet Connection */}
        <div style={{ textAlign: "right" }}>
          {walletAddress ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", alignItems: "flex-end" }}>
              <div className="cosmic-badge badge-success">
                <Compass size={12} />
                Connected: {DEFAULT_CHAIN.name}
              </div>
              <div style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid var(--color-border)",
                padding: "0.5rem 1rem",
                borderRadius: "0.5rem",
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                fontSize: "0.95rem"
              }}>
                {truncateAddress(walletAddress)}
              </div>
            </div>
          ) : (
            <button className="cosmic-btn" style={{ width: "auto" }} onClick={handleConnectWallet}>
              Connect Wallet
            </button>
          )}
          {walletError && (
            <p style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "0.5rem", maxWidth: "240px" }}>
              {walletError}
            </p>
          )}
        </div>
      </header>

      {/* Contract Warning Banner (Friendly Guide) */}
      {!CONTRACT_ADDRESS && (
        <div style={{
          background: "rgba(245, 158, 11, 0.08)",
          border: "1px solid rgba(245, 158, 11, 0.3)",
          padding: "1.25rem",
          borderRadius: "1rem",
          marginBottom: "2.5rem",
          display: "flex",
          gap: "1rem",
          alignItems: "flex-start",
          position: "relative",
          zIndex: 10
        }}>
          <AlertTriangle size={24} style={{ color: "var(--color-gold)", flexShrink: 0, marginTop: "0.15rem" }} />
          <div>
            <h4 style={{ color: "#fff", marginBottom: "0.25rem", fontSize: "1.05rem" }}>Contract Address Required</h4>
            <p className="subtitle" style={{ fontSize: "0.85rem", color: "var(--color-text-main)", lineHeight: 1.5 }}>
              The application client wrapper is waiting for your deployed Intelligent Contract. Open <strong>docs/DEPLOY.md</strong>, compile/deploy <strong>gensoulmatch.py</strong> via the GenLayer Studio IDE, copy the contract address, and paste it inside <strong>frontend/src/genlayer.ts</strong> to unlock all operations.
            </p>
          </div>
        </div>
      )}

      {/* SVG Waveforms (Frequency resonance visual) */}
      <svg className="cosmic-wave" viewBox="0 0 1200 45">
        <defs>
          <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.1" />
            <stop offset="50%" stopColor="var(--color-secondary)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <path className="wave-path" strokeDasharray="15, 15" d="M 0,22.5 C 150,5 300,40 450,22.5 C 600,5 750,40 900,22.5 C 1050,5 1200,40 1350,22.5" />
      </svg>

      {/* Tab Navigation */}
      <nav className="tab-navbar" style={{ position: "relative", zIndex: 10 }}>
        <button
          className={`tab-btn ${activeTab === "register" ? "active" : ""}`}
          onClick={() => setActiveTab("register")}
        >
          <User size={16} />
          Register Soul Profile
        </button>
        <button
          className={`tab-btn ${activeTab === "create" ? "active" : ""}`}
          onClick={() => setActiveTab("create")}
        >
          <FolderKanban size={16} />
          Create Listing
        </button>
        <button
          className={`tab-btn ${activeTab === "match" ? "active" : ""}`}
          onClick={() => setActiveTab("match")}
        >
          <Cpu size={16} />
          Resonance Engine
        </button>
        <button
          className={`tab-btn ${activeTab === "feed" ? "active" : ""}`}
          onClick={() => setActiveTab("feed")}
        >
          <Award size={16} />
          Connections Feed
        </button>
      </nav>

      {/* Active Tab Panel */}
      <main style={{ position: "relative", zIndex: 10, minHeight: "450px" }}>
        {activeTab === "register" && (
          <RegisterSoul
            walletAddress={walletAddress}
            onSuccess={() => setActiveTab("match")}
          />
        )}
        {activeTab === "create" && (
          <CreateListing
            walletAddress={walletAddress}
            onSuccess={() => setActiveTab("match")}
          />
        )}
        {activeTab === "match" && (
          <RequestMatch
            walletAddress={walletAddress}
            onMatchComplete={() => setActiveTab("feed")}
          />
        )}
        {activeTab === "feed" && (
          <ConnectionFeed walletAddress={walletAddress} />
        )}
      </main>
    </div>
  );
}

export default App;
