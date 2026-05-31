import { createClient } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { TransactionStatus } from "genlayer-js/types";

// Dynamic resolver for deployed contract address with fallback to user's deployed address
export const CONTRACT_ADDRESS = ((import.meta as any).env.VITE_CONTRACT_ADDRESS || "0xf3b90B6901314D5043c11fe50Fb52039777CB871") as `0x${string}`;

// Default Chain configuration for the app (using studionet since the contract was deployed in the Studio IDE)
export const DEFAULT_CHAIN = studionet;

// Declare EIP-1193 interface window overlay
declare global {
  interface Window {
    ethereum?: any;
  }
}

/**
 * Gets the read-only client for fetching views without requiring wallet signatures.
 */
export function getReadClient() {
  return createClient({
    chain: DEFAULT_CHAIN,
  });
}

/**
 * Gets the write client connected to the user's browser wallet (e.g. MetaMask).
 */
export async function getWriteClient(accountAddress: string) {
  if (!window.ethereum) {
    throw new Error("No EIP-1193 wallet (MetaMask) found. Please install one.");
  }
  
  const client = createClient({
    chain: DEFAULT_CHAIN,
    account: accountAddress as `0x${string}`,
    provider: window.ethereum,
  });

  // Automatically request/confirm connection to correct chain
  try {
    await client.connect(DEFAULT_CHAIN.name as any);
  } catch (err) {
    console.warn("Chain connection switch failed, continuing with current wallet chain:", err);
  }

  return client;
}

/**
 * Requests the active wallet address from MetaMask.
 */
export async function connectWallet(): Promise<string> {
  if (!window.ethereum) {
    throw new Error("No browser wallet provider found. Please install MetaMask.");
  }
  const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
  if (!accounts || accounts.length === 0) {
    throw new Error("No accounts retrieved from wallet.");
  }
  return accounts[0];
}

// ==========================================
//          READ (VIEW) WRAPPERS
// ==========================================

export async function getSoulCount(): Promise<number> {
  if (!CONTRACT_ADDRESS) return 0;
  try {
    const client = getReadClient();
    const res = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_soul_count",
      args: [],
    });
    return Number(res);
  } catch (err) {
    console.error("Error reading soul count:", err);
    return 0;
  }
}

export async function getListingCount(): Promise<number> {
  if (!CONTRACT_ADDRESS) return 0;
  try {
    const client = getReadClient();
    const res = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_listing_count",
      args: [],
    });
    return Number(res);
  } catch (err) {
    console.error("Error reading listing count:", err);
    return 0;
  }
}

export async function getMatchCount(): Promise<number> {
  if (!CONTRACT_ADDRESS) return 0;
  try {
    const client = getReadClient();
    const res = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_match_count",
      args: [],
    });
    return Number(res);
  } catch (err) {
    console.error("Error reading match count:", err);
    return 0;
  }
}

export interface SoulProfile {
  id: number;
  owner: string;
  profileText: string;
  url: string;
  contact: string;
}

export async function getSoul(id: number): Promise<SoulProfile | null> {
  if (!CONTRACT_ADDRESS) return null;
  try {
    const client = getReadClient();
    const uId = BigInt(id);
    
    const owner = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_soul_owner",
      args: [uId],
    }) as string;

    const profileText = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_soul_profile",
      args: [uId],
    }) as string;

    const url = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_soul_url",
      args: [uId],
    }) as string;

    const contact = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_soul_contact",
      args: [uId],
    }) as string;

    return { id, owner, profileText, url, contact };
  } catch (err) {
    console.error(`Error loading soul ${id}:`, err);
    return null;
  }
}

export interface Listing {
  id: number;
  owner: string;
  url: string;
  description: string;
  status: string; // OPEN / CLOSED
  bounty: bigint; // in wei
}

export async function getListing(id: number): Promise<Listing | null> {
  if (!CONTRACT_ADDRESS) return null;
  try {
    const client = getReadClient();
    const uId = BigInt(id);

    const owner = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_listing_owner",
      args: [uId],
    }) as string;

    const url = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_listing_url",
      args: [uId],
    }) as string;

    const description = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_listing_desc",
      args: [uId],
    }) as string;

    const status = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_listing_status",
      args: [uId],
    }) as string;

    const bounty = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_listing_bounty",
      args: [uId],
    }) as bigint;

    return { id, owner, url, description, status, bounty };
  } catch (err) {
    console.error(`Error loading listing ${id}:`, err);
    return null;
  }
}

export interface MatchDetails {
  id: number;
  soulId: number;
  listingId: number;
  status: string; // PENDING / MATCHED / PASSED
  score: number;
  verdict: string; // JSON
}

export async function getMatch(id: number): Promise<MatchDetails | null> {
  if (!CONTRACT_ADDRESS) return null;
  try {
    const client = getReadClient();
    const uId = BigInt(id);

    const details = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_match_details",
      args: [uId],
    }) as bigint[]; // [soulId, listingId]

    const status = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_match_status",
      args: [uId],
    }) as string;

    const score = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_match_score",
      args: [uId],
    }) as bigint;

    const verdict = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_match_verdict",
      args: [uId],
    }) as string;

    return {
      id,
      soulId: Number(details[0]),
      listingId: Number(details[1]),
      status,
      score: Number(score),
      verdict,
    };
  } catch (err) {
    console.error(`Error loading match ${id}:`, err);
    return null;
  }
}

export async function getMinScore(): Promise<number> {
  if (!CONTRACT_ADDRESS) return 75;
  try {
    const client = getReadClient();
    const res = await client.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_min_score",
      args: [],
    });
    return Number(res);
  } catch (err) {
    console.error("Error reading min score:", err);
    return 75;
  }
}

// ==========================================
//          WRITE (TRANSACTION) WRAPPERS
// ==========================================

/**
 * Helper to wrap and monitor transaction receipts until they are finalized.
 */
async function sendTransaction(
  accountAddress: string,
  functionName: string,
  args: any[],
  value: bigint = BigInt(0)
): Promise<any> {
  if (!CONTRACT_ADDRESS) {
    throw new Error("Contract address is empty! Please deploy your contract first and update CONTRACT_ADDRESS in genlayer.ts.");
  }
  
  const client = await getWriteClient(accountAddress);
  
  const txHash = await client.writeContract({
    address: CONTRACT_ADDRESS,
    functionName,
    args,
    value,
  });

  console.log(`Transaction submitted: ${txHash}. Waiting for finalization...`);

  // Wait for the block to finalize in consensus
  const receipt = await client.waitForTransactionReceipt({
    hash: txHash,
    status: TransactionStatus.FINALIZED,
  });

  return receipt;
}

export async function registerSoul(
  accountAddress: string,
  profileText: string,
  profileUrl: string,
  contact: string
): Promise<number> {
  await sendTransaction(accountAddress, "register_soul", [profileText, profileUrl, contact]);
  // Fetch new count to determine assigned ID
  const count = await getSoulCount();
  return count - 1;
}

export async function createListing(
  accountAddress: string,
  listingUrl: string,
  description: string,
  bountyWei: bigint
): Promise<number> {
  await sendTransaction(accountAddress, "create_listing", [listingUrl, description], bountyWei);
  const count = await getListingCount();
  return count - 1;
}

export async function closeListing(accountAddress: string, listingId: number): Promise<void> {
  await sendTransaction(accountAddress, "close_listing", [BigInt(listingId)]);
}

export async function requestMatch(
  accountAddress: string,
  soulId: number,
  listingId: number
): Promise<number> {
  await sendTransaction(accountAddress, "request_match", [BigInt(soulId), BigInt(listingId)]);
  const count = await getMatchCount();
  return count - 1;
}

export async function evaluateMatch(accountAddress: string, matchId: number): Promise<string> {
  const receipt = await sendTransaction(accountAddress, "evaluate_match", [BigInt(matchId)]);
  console.log("Evaluation complete. Receipt:", receipt);
  
  // Retrieve the contract final state
  const client = getReadClient();
  const verdict = await client.readContract({
    address: CONTRACT_ADDRESS,
    functionName: "get_match_verdict",
    args: [BigInt(matchId)],
  }) as string;

  return verdict;
}
