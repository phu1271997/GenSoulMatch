# GenSoulMatch Architecture Specification

**GenSoulMatch** is a decentralized matchmaking protocol that bridges human values/mission profiles ("Souls") and project ideas/bounties ("Listings") using **GenLayer** Intelligent Contracts. It achieves subjectively calibrated consensus on-chain by running non-deterministic AI and web scrapers.

---

## 1. On-Chain Data Model

Storage in the `gensoulmatch` contract is organized into parallel, integer-keyed `TreeMap` structures to comply with GenLayer's storage types and schema constraints.

### Souls Directory
- `soul_owner: TreeMap[u256, Address]` — Wallet owner of the soul profile.
- `soul_profile: TreeMap[u256, str]` — High-level description of values, passion, and working style.
- `soul_url: TreeMap[u256, str]` — Optional personal site, X (Twitter), or GitHub URL.
- `soul_contact: TreeMap[u256, str]` — Contact coordinates (Telegram, email), only revealed on a successful match.

### Listings Directory
- `listing_owner: TreeMap[u256, Address]` — Wallet creator of the project listing.
- `listing_url: TreeMap[u256, str]` — Project website, whitepaper, or repository URL.
- `listing_desc: TreeMap[u256, str]` — Scope of work, mission description, and requirements.
- `listing_status: TreeMap[u256, str]` — `"OPEN"` or `"CLOSED"`.
- `listing_bounty: TreeMap[u256, u256]` — Locked reward in native GEN tokens (Wei).

### Matches Directory
- `match_soul: TreeMap[u256, u256]` — Reference to `soul_id`.
- `match_listing: TreeMap[u256, u256]` — Reference to `listing_id`.
- `match_score: TreeMap[u256, u256]` — Match score 0–100 calculated by LLM.
- `match_verdict: TreeMap[u256, str]` — Unaltered JSON payload containing sub-scores and reasoning.
- `match_status: TreeMap[u256, str]` — `"PENDING"`, `"MATCHED"`, or `"PASSED"`.

---

## 2. Matchmaking Consensus & Execution Flow

Below is the workflow showing how off-chain real-world web data is ingested, evaluated subjectively on-chain, and resolved via network consensus:

```mermaid
sequenceDiagram
    autonumber
    actor Soul as Soul Owner (User)
    actor Owner as Listing Owner (Creator)
    participant Contract as Intelligent Contract
    participant Lead as Leader Node
    participant Valid as Validator Nodes
    participant Web as Web Rendering Engine
    participant LLM as GenLayer LLM Endpoint

    Owner->>Contract: create_listing{value: bounty}(url, desc)
    Soul->>Contract: register_soul(profile, url, contact)
    Soul->>Contract: request_match(soul_id, listing_id)
    Note over Contract: Match status set to PENDING
    Soul->>Contract: evaluate_match(match_id)
    
    rect rgb(20, 16, 35)
        Note over Contract, Lead: Execution of leader_fn()
        Lead->>Web: Render soul_url (text mode)
        Web-->>Lead: Extracted text
        Lead->>Web: Render listing_url (text mode)
        Web-->>Lead: Extracted text
        Lead->>LLM: exec_prompt(Compare profile + scraped contexts)
        LLM-->>Lead: Structured JSON Verdict
    end

    rect rgb(25, 20, 45)
        Note over Contract, Valid: Execution of validator_fn()
        Contract->>Valid: Proposed Verdict
        Valid->>Valid: Verify JSON parseability & fields
        Valid-->>Contract: Consensus Approved (True)
    end

    Note over Contract: Deterministic execution & storage updates
    Contract->>Contract: Store verdict, status & score
    alt Score >= min_score or recommendation == 'CONNECT'
        Contract->>Contract: Set status to MATCHED
        Contract->>Soul: emit_transfer(bounty)
    else
        Contract->>Contract: Set status to PASSED
    end
```

---

## 3. Complete Function Reference

| Function Signature | Type | Access | Description |
| :--- | :--- | :--- | :--- |
| `register_soul(profile_text: str, profile_url: str, contact: str) -> u256` | `Write` | Public | Enrolls a new soul profile; returns the auto-incremented `soul_id`. |
| `create_listing(listing_url: str, description: str) -> u256` | `Write` (Payable) | Public | Publishes a project listing. Lock native tokens as bounty; returns `listing_id`. |
| `close_listing(listing_id: u256)` | `Write` | Listing Owner | Retires an active listing and halts matchmaking attempts. |
| `request_match(soul_id: u256, listing_id: u256) -> u256` | `Write` | Soul Owner | Pairs a soul and listing, creating a `"PENDING"` match. |
| `evaluate_match(match_id: u256) -> str` | `Write` | Public | Initiates the non-deterministic web render and LLM verdict pipeline. |
| `set_min_score(new_min: u256)` | `Write` | Admin | Modifies the matchmaking score threshold. |
| `get_match_status(match_id: u256) -> str` | `View` | Public | Returns `"PENDING"`, `"MATCHED"`, or `"PASSED"`. |
| `get_match_score(match_id: u256) -> u256` | `View` | Public | Returns the computed consensus score (0–100). |
| `get_match_verdict(match_id: u256) -> str` | `View` | Public | Returns the raw JSON response payload from the LLM. |
| `get_soul_owner(soul_id: u256) -> Address` | `View` | Public | Returns the registered owner of the soul profile. |
| `get_listing_status(listing_id: u256) -> str` | `View` | Public | Returns `"OPEN"` or `"CLOSED"`. |
| `get_listing_bounty(listing_id: u256) -> u256` | `View` | Public | Returns the active bounty locked in the listing. |

---

## 4. Why Ethereum/Solidity Cannot Replicate This
Standard EVM smart contracts are fully isolated sandboxes:
1. **No External Fetching:** solidity contracts cannot query the internet directly due to deterministic execution. They require centralized oracles (e.g., Chainlink), adding latency and counterparty risk.
2. **No Natural Language Processing:** Solidity cannot process or parse unstructured descriptions or websites using machine learning.
3. **No Subjective Judgment:** GenLayer allows validators to reach consensus on subjective LLM evaluations (e.g. destiny resonance, energy values) on-chain using an Optimistic Democracy consensus mechanism, something impossible in standard deterministic EVM networks.
