# Arrears · First experiments

[Read the design brief](DESIGN.md)

## Vocabulary

These are proposed jobs across the pool, including roles beyond the six samples. A dash marks an open slot. The table distinguishes effects that merely remove something from those that spend it to get something else.

| Noun | Enters | Leaves | While present | Quantity matters | Spent on |
| --- | --- | --- | --- | --- | --- |
| Lot | Dawn | Purchase | Available stock | Price | Buy |
| Crate | Purchase | Deliver or lien | Contract input | Warehouse limit | Deliver |
| Contract | Dawn | Delivery | Creates demand | Reputation | Deliver |
| Note | Buy | Call or cancel | Collection threat | Face value | Endorsement |
| Maturity | Two dawns | Grace Day | Interest due | Two-coin premium | Call |
| Cash | Deliver | Repay | Prevents lien | Solvency | Pay |
| Warehouse | Sale frees space | Buy fills slots | Clerk access | Four slots | Hold crates |
| Lien | Short payment | Take crate | Denial threat | Shortfall | Seize |
| Reputation | Delivery | Final debt | Public lead | Race to 16 | Empty default |

A lien is an event. Keep it in the ledger rather than add a permanent lien track. The first test is whether a large default effectively mints money.

## Six ways to mix factions

| Pair | Plan to try |
| --- | --- |
| Factors + Bailiffs | Force small collections before a big consignment. |
| Factors + Bankers | Finance one large purchase with paper that can be netted. |
| Factors + Carriers | Fill the last contract before a call. |
| Bailiffs + Bankers | Time a lien after delaying a different debt. |
| Bailiffs + Carriers | Seize the last crate required by a rival and cash it in. |
| Bankers + Carriers | Rush a sale to keep a near-mature note intact. |

## Questions before writing the engine

What if the seized crate cannot be delivered? Does the netting rule encourage trading debt just before 16? Can an empty debtor repeatedly buy more than they can repay?

## Test the defining restriction

Require cash purchases, give both sides a public bank that advances the same shortfall, and settle it automatically at closing. Translate call effects to scheduled repayment. Count interrupted orders and decisions that depend on another player’s liquidity.

Test for intentional default before tuning prices. Track the unpaid amount forgiven per lien, late buying sprees and deals struck while insolvent. If large notes erase their own cost, carry the shortfall forward in a separate trial.

## Trial protocol

**First deal** — Write down setup, ties, costs, exhaustion and all legal targets. Start with about twenty simple pieces, drawing from all four factions. Give the human and rival the same legal moves and observation rules. Keep unknown facts out of legal highlights and search inputs.

**Rivals** — Compare random play, immediate gain and two increasing search budgets. Sample hidden information consistent with the public history. Run an equal-budget match with the rival’s habit switched off. Measure latency separately on a phone.

**Matched trials** — For each version, pair all six faction combinations against each other and themselves. Start with ten independent seeds per pairing and swap seats for each seed. That gives 21 pairings × 10 seeds × 2 seats = 420 games per version. Replay identical deals across one-rule changes. Keep a fresh seed block for the final check.

**Decision quality** — Record the options offered, the chosen use, the best immediate alternative, lead changes, repeated actions, time to finish and recoveries from a deficit halfway through. Count each piece’s uses and nonuse. Record fuel use only where fuel exists. Compare longer searches within this game, including uncertainty across deals.

**Failure signals** — Investigate a pair outside 40–60% overall, a single use above 80%, or fuel use at 60% or more. Look for a piece in over half the winning sets, compare its base inclusion rate and rerun without it. Treat these as prompts to inspect matches. Report ties separately.

**Review** — Read at least one whole match and record where the decisions stopped changing. Log one change, reason, before and after, and whether it stayed. Keep failed changes. On a plain phone screen ask the player what was fun, what dragged and which missing fact would have changed a hard choice.

## Design log

| Version | Change | Reason | Evidence | Next |
| --- | --- | --- | --- | --- |
| 0 | Propose the rule “Every purchase must be paid for with a promise. The rival chooses when to collect.” | Test whether the same piece changes value with the rival’s options. | Desk review only. No game trials yet. | Would you still call if Pell had one more coin? |
