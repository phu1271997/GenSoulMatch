# GenSoulMatch

A decentralized **"soul-frequency" matchmaking platform** built on **GenLayer**. GenSoulMatch maps deep human value profiles ("Souls") to startup ideas, project listings, or active builder bounties ("Listings") based on subjective alignment—comparing core values, project missions, energies, and destiny fits on-chain via validator consensus.

---

## 🔮 Core Architecture

GenSoulMatch harnesses GenLayer's unique **Intelligent Contracts** written in Python. These contracts can perform off-chain scraping and execute subjective Large Language Model (LLM) evaluations directly on-chain under standard consensus guarantees.

```
                  ┌──────────────────────────────────────────────┐
                  │                 GenLayer DApp                │
                  └──────────────┬────────────────┬──────────────┘
                                 │                │
            (Registers Profile)  │                │  (Registers Project & Bounty)
                                 ▼                ▼
                  ┌──────────────────────────────────────────────┐
                  │             Intelligent Contract             │
                  └──────────────────────┬───────────────────────┘
                                         │
                                         ▼ (evaluate_match)
                         ┌───────────────────────────────┐
                         │   run_nondet_unsafe consensus │
                         │                               │
                         │   1. render(soul_url)         │
                         │   2. render(listing_url)      │
                         │   3. exec_prompt(matchmaker)  │
                         └───────────────┬───────────────┘
                                         │
                                         ▼ (Consensus Achieved)
                  ┌──────────────────────────────────────────────┐
                  │     Deterministic State Updates & Payouts    │
                  └──────────────────────────────────────────────┘
```

For a comprehensive review of function schemas, state variables, and transaction flow diagrams, review the [Architecture Reference](file:///Users/peter/AI/GenSoulMatch/docs/ARCHITECTURE.md).

---

## 🧠 Why Solidity Can't Do This

Standard EVM/Solidity chains (such as Ethereum or Arbitrum) are fully deterministic environments:
1. **Isolated Sandbox:** Solidity smart contracts are entirely blind to the internet. To fetch a website, they require complex, centralized off-chain oracles (e.g., Chainlink) which are rigid, slow, and expensive.
2. **Subjective AI Processing:** Solidity cannot run natural-language processing or parse unstructured websites or profiles on-chain.
3. **Subjective Consensus:** GenLayer enables validators to run subjective calculations (such as an LLM evaluation comparing value alignment) and reach standard democratic consensus on the outcome, something completely impossible on Ethereum.

---

## 🛠️ Project Structure

```
/Users/peter/AI/GenSoulMatch/
├── README.md
├── contracts/
│   ├── storage_test.py        # Sanity check contract (deploy FIRST)
│   └── gensoulmatch.py        # Core Intelligent Contract
├── docs/
│   ├── ARCHITECTURE.md        # Technical data model and flow diagram
│   └── DEPLOY.md              # Live deploy procedure & cheatsheet
└── frontend/                  # React + Vite + TypeScript Client App
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── genlayer.ts        # Client SDK integration wrapper
        └── components/
            ├── RegisterSoul.tsx
            ├── CreateListing.tsx
            ├── RequestMatch.tsx
            └── ConnectionFeed.tsx
```

---

## 🚀 Deploying Intelligent Contracts

1. Launch [GenLayer Studio IDE](https://studio.genlayer.com/run-debug).
2. Go to **Settings** (gear icon) -> click **Reset Storage** -> **Confirm**.
3. **Hard Refresh** the browser (`Cmd + Shift + R` or `Ctrl + Shift + F5`).
4. Load [storage_test.py](file:///Users/peter/AI/GenSoulMatch/contracts/storage_test.py) and deploy it to verify that storage initialization works.
5. Deploy [gensoulmatch.py](file:///Users/peter/AI/GenSoulMatch/contracts/gensoulmatch.py) and copy its contract address.
6. Paste the contract address inside [genlayer.ts](file:///Users/peter/AI/GenSoulMatch/frontend/src/genlayer.ts) at the `CONTRACT_ADDRESS` constant.

Detailed deployment instructions and troubleshooting guidelines are available in the [Deployment Manual](file:///Users/peter/AI/GenSoulMatch/docs/DEPLOY.md).

---

## 💻 Running the DApp Frontend

### 1. Install Dependencies
Navigate into the `frontend` folder and install packages:
```bash
cd frontend
npm install
```

### 2. Startup Dev Server
```bash
npm run dev
```

### 3. Build Production Artifacts
To compile the TypeScript project and generate static files:
```bash
npm run build
```
The output will be created inside `frontend/dist/`.
