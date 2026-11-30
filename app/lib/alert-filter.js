// Decides whether an Alchemy "Address Activity" event is a real outgoing
// transfer that should trigger an alert.
//
// Why: anyone can deploy a token contract that emits fake Transfer events
// "from" any address, without that address signing anything (address
// poisoning). Alchemy relays those events like real transfers. Only native
// ETH and tokens from a known contract address can be trusted. Never trust a
// token's name or symbol: fake tokens copy them (e.g. "USDC" with look-alike
// or invisible characters).
//
// See docs/alert-filtering.md.

// Known token contracts per Alchemy network, lowercase.
// To add a token: put its official contract address here (check it on the
// issuer's website and on the block explorer).
export const TRUSTED_TOKENS = {
  ETH_MAINNET: {
    "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48": "USDC",
    "0xdac17f958d2ee523a2206206994597c13d831ec7": "USDT",
    "0x6b175474e89094c44da98b954eedeac495271d0f": "DAI",
    "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2": "WETH",
    "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599": "WBTC",
    "0x514910771af9ca656af840dff83e8264ecf986ca": "LINK",
    "0xae7ab96520de3a18e5e111b5eaab095312d7fe84": "stETH",
    "0x7f39c581f595b53c5cb19bd0b3f8da6c935e2ca0": "wstETH",
  },
}

// Native ETH moves. "internal" covers ETH sent by a smart contract wallet
// (e.g. a Safe), which cannot be faked either.
const NATIVE_CATEGORIES = ["external", "internal"]

function isPositive(activity) {
  const raw = activity?.rawContract?.rawValue
  if (typeof raw === "string" && /^0x[0-9a-f]*$/i.test(raw)) {
    try { return BigInt(raw === "0x" ? "0x0" : raw) > 0n } catch { /* fall through */ }
  }
  const value = Number(activity?.value)
  return Number.isFinite(value) && value > 0
}

// Returns { alert: true } or { alert: false, reason }.
export function classifyActivity(activity, network) {
  const net = network || "ETH_MAINNET"
  const category = activity?.category
  const contract = (activity?.rawContract?.address || "").toLowerCase()

  // Native ETH: always real (it needs the wallet's own transaction), even at
  // zero value, since a 0 ETH transaction can be an approval signed under duress.
  if (NATIVE_CATEGORIES.includes(category)) {
    return { alert: true }
  }

  const trusted = TRUSTED_TOKENS[net] || {}
  if (contract && trusted[contract]) {
    return isPositive(activity) ? { alert: true } : { alert: false, reason: "zero-value transfer of " + trusted[contract] }
  }

  return { alert: false, reason: "untrusted token contract " + (contract || "(none)") + " on " + net }
}
