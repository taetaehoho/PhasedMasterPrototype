// Asset registry for the crypto module. Line colors are per-asset identity
// colors (from the Figma chart legend), not design-system tokens.
import coinBtc from "../assets/icons/coin-btc.png";
import coinEth from "../assets/icons/coin-eth.png";
import coinSol from "../assets/icons/coin-sol.png";
import { assetUrl } from "../lib/assetUrl.js";

export const ASSETS = [
  { id: "btc", symbol: "BTC", name: "Bitcoin", color: "#FFAC00", icon: assetUrl(coinBtc) },
  { id: "eth", symbol: "ETH", name: "Ethereum", color: "#00C5FF", icon: assetUrl(coinEth) },
  { id: "sol", symbol: "SOL", name: "Solana", color: "#C248FF", icon: assetUrl(coinSol) },
];

export const ASSET_IDS = ASSETS.map((a) => a.id);
export const ASSET_BY_ID = Object.fromEntries(ASSETS.map((a) => [a.id, a]));

// The "Multi" option: predict all three assets at once (a stacked-icon pill).
export const MULTI = { id: "multi", symbol: "MULTI", name: "Multi" };
