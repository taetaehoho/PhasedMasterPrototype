// Asset registry for the Markets page.
//
// Line colors match the Figma chart legend (node 4025:152 ellipse fills) and
// are NOT in the design-system token set — they are per-asset identity colors.
// NEEDS DECISION: promote asset line colors to tokens (see assets/icons/MANIFEST.md).

import coinBtc from "../assets/icons/coin-btc.png";
import coinEth from "../assets/icons/coin-eth.png";
import coinSol from "../assets/icons/coin-sol.png";
import assetUrl from "../utils/assetUrl.js";

export const ASSETS = [
  { id: "btc", symbol: "BTC", name: "Bitcoin", color: "#FFAC00", icon: assetUrl(coinBtc) },
  { id: "eth", symbol: "ETH", name: "Ethereum", color: "#00C5FF", icon: assetUrl(coinEth) },
  { id: "sol", symbol: "SOL", name: "Solana", color: "#C248FF", icon: assetUrl(coinSol) },
];

export const ASSET_IDS = ASSETS.map((a) => a.id);
export const ASSET_BY_ID = Object.fromEntries(ASSETS.map((a) => [a.id, a]));

// The asset filter: "Multi" (all three) plus each single asset.
export const MULTI = { id: "multi", symbol: "MULTI", name: "Multi" };

export const TIMEFRAMES = ["5 minutes", "15 minutes", "1 hour"];
