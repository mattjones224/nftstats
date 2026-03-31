// OpenSea API v2 client for MAYC (Mutant Ape Yacht Club)
// Collection slug: mutant-ape-yacht-club
// Contract: 0x60e4d786628fea6478f785a6d7e704777c86a7c6

const OPENSEA_BASE = 'https://api.opensea.io/api/v2';
const COLLECTION_SLUG = 'mutant-ape-yacht-club';
const CONTRACT_ADDRESS = '0x60e4d786628fea6478f785a6d7e704777c86a7c6';
const CHAIN = 'ethereum';

function getHeaders(): HeadersInit {
  const apiKey = import.meta.env.OPENSEA_API_KEY;
  return {
    accept: 'application/json',
    ...(apiKey && apiKey !== 'your_opensea_api_key_here' ? { 'x-api-key': apiKey } : {})
  };
}

async function fetchOS<T>(path: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(`${OPENSEA_BASE}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  }
  const res = await fetch(url.toString(), { headers: getHeaders() });
  if (!res.ok) {
    throw new Error(`OpenSea API error ${res.status}: ${await res.text()}`);
  }
  return res.json() as Promise<T>;
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CollectionStats {
  total_supply: number;
  num_owners: number;
  average_price: number;
  floor_price: number;
  floor_price_symbol: string;
  market_cap: number;
  one_day_volume: number;
  one_day_change: number;
  one_day_sales: number;
  one_day_average_price: number;
  seven_day_volume: number;
  seven_day_change: number;
  seven_day_sales: number;
  seven_day_average_price: number;
  thirty_day_volume: number;
  thirty_day_change: number;
  thirty_day_sales: number;
  thirty_day_average_price: number;
  total_volume: number;
  total_sales: number;
}

export interface CollectionInfo {
  name: string;
  description: string;
  image_url: string;
  banner_image_url: string;
  safelist_request_status: string;
  created_date: string;
  discord_url: string;
  twitter_username: string;
  instagram_username: string;
  wiki_url: string;
}

export interface SaleEvent {
  event_type: string;
  transaction: string;
  closing_date: string;
  nft: {
    identifier: string;
    name: string;
    image_url: string;
    display_image_url: string;
  };
  payment: {
    quantity: string;
    token_address: string;
    decimals: number;
    symbol: string;
  };
  seller: string;
  buyer: string;
}

export interface TraitStats {
  trait_type: string;
  values: Array<{
    value: string;
    count: number;
    rarity_percentage: number;
  }>;
}

export interface TopHolder {
  address: string;
  nft_count: number;
}

// ─── API calls ────────────────────────────────────────────────────────────────

export async function getCollectionStats(): Promise<CollectionStats> {
  const data = await fetchOS<{ total: CollectionStats }>(`/collections/${COLLECTION_SLUG}/stats`);

  return data.total;
}

export async function getCollectionInfo(): Promise<CollectionInfo> {
  return fetchOS<CollectionInfo>(`/collections/${COLLECTION_SLUG}`);
}

export async function getRecentSales(limit = 20): Promise<SaleEvent[]> {
  const data = await fetchOS<{ asset_events: SaleEvent[] }>(`/events/collection/${COLLECTION_SLUG}`, {
    event_type: 'sale',
    limit: String(limit)
  });
  return data.asset_events ?? [];
}

export async function getTraitStats(): Promise<TraitStats[]> {
  const data = await fetchOS<{ counts: Record<string, Record<string, number>> }>(`/traits/${COLLECTION_SLUG}`);
  const totalSupply = 19427; // Known MAYC supply
  const traits = data.counts ?? {};

  return Object.entries(traits).map(([trait_type, values]) => ({
    trait_type,
    values: Object.entries(values)
      .map(([value, count]) => ({
        value,
        count,
        rarity_percentage: (count / totalSupply) * 100
      }))
      .sort((a, b) => a.count - b.count)
  }));
}

export async function getTopHolders(limit = 20): Promise<TopHolder[]> {
  const apiKey = import.meta.env.ALCHEMY_API_KEY;
  if (!apiKey || apiKey === 'your_alchemy_api_key_here') {
    throw new Error('Alchemy API key required for holder data — add ALCHEMY_API_KEY to your .env');
  }

  // Alchemy getOwnersForContract returns all owners with their token balances
  const url = new URL(`https://eth-mainnet.g.alchemy.com/nft/v3/${apiKey}/getOwnersForContract`);
  url.searchParams.set('contractAddress', CONTRACT_ADDRESS);
  url.searchParams.set('withTokenBalances', 'true');

  const res = await fetch(url.toString(), { headers: { accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`Alchemy API error ${res.status}: ${await res.text()}`);
  }

  const data = await res.json() as {
    owners: Array<{ ownerAddress: string; tokenBalances: Array<unknown> }>;
  };

  return (data.owners ?? [])
    .map(o => ({ address: o.ownerAddress, nft_count: o.tokenBalances.length }))
    .sort((a, b) => b.nft_count - a.nft_count)
    .slice(0, limit);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function formatEth(wei: string, decimals = 18): string {
  const val = Number(wei) / Math.pow(10, decimals);
  return val.toFixed(4);
}

export function shortenAddress(addr: string): string {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toFixed(2);
}
