# Alert filtering

Wallert raises an alert when funds leave a watched address. The blockchain
events come from Alchemy's Address Activity webhook. Before alerting, each
event goes through `classifyActivity()` in `app/lib/alert-filter.js`.

## Why filtering is needed

Anyone can deploy a token contract that emits `Transfer` events with any
`from` address, without that address signing anything. Scammers use this for
**address poisoning**: their fake token "sends" funds from a victim's wallet to
a look-alike address, so that the look-alike shows up in the victim's history.

Alchemy reports these events like real transfers, so without filtering every
poisoning campaign that targets a watched wallet triggers a false emergency
alert. Fake tokens copy real names and symbols, sometimes with look-alike or
invisible characters (e.g. `U⁯S⁯Dꓚ` for USDC), so **the token name is never
trusted**. Only the contract address is.

## Rules

| Activity | Result |
| --- | --- |
| Native ETH (`external` or `internal`, any amount) | Alert |
| Token from a trusted contract, amount > 0 | Alert |
| Token from a trusted contract, amount = 0 | Ignored |
| Token from any other contract | Ignored |

Native ETH cannot be faked: it requires a transaction from the wallet itself
(`external`) or from the smart contract wallet itself, e.g. a Safe
(`internal`). A 0 ETH transaction still alerts, since it can be an approval
signed under duress.

Ignored events are logged with their transaction hash and the reason
(`Alchemy webhook: ignored activity ...`).

## Trusted tokens

The list lives in `TRUSTED_TOKENS` in `app/lib/alert-filter.js`, per Alchemy
network. Ethereum mainnet currently includes USDC, USDT, DAI, WETH, WBTC,
LINK, stETH and wstETH.

To add a token, add its **official contract address** (lowercase) under the
right network. Check the address on the issuer's website and on the block
explorer before adding it.

Known limitation: an outgoing transfer of a token that is not on the list does
not trigger an alert. NFT transfers are not alerted either.

## Other networks

Only `ETH_MAINNET` is configured. The same token has a different contract
address on each network, so supporting another network (e.g. Arbitrum)
requires adding a list for it. Events from a network without a list are
ignored, except native transfers.
