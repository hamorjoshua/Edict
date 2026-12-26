# Edict · First experiments

[Read the design brief](DESIGN.md)

## Vocabulary

These are proposed jobs across the pool, including roles beyond the six samples. A dash marks an open slot. The table distinguishes effects that merely remove something from those that spend it to get something else.

| Noun | Enters | Leaves | While present | Quantity matters | Spent on |
| --- | --- | --- | --- | --- | --- |
| District | Map | — | Local eligibility | Worker density | — |
| Worker | Start or transfer | Move out | Earn coins | Strike size | Sponsor |
| Coin | Staffed action | Campaign or bill | First-use threat | Matching Funds | Petition |
| Vote | Campaign | Poll Tax or bell | Seat lead | Eligibility | — |
| Law | Pass | Displace | Applies to both | Two slots | Use allowance |
| Petition | File | Bell | Election threat | Two ring bell | Trigger election |
| Seat | Election | — | Lead | Four wins | — |
| Bell | Schedule or petition | Resolve | Resets allowances | Actions left | — |

Seats are a scoreboard. The bench must make a bill worth keeping after its first use. Track whether parties pass legislation merely to push an older law out.

## Six ways to mix factions

| Pair | Plan to try |
| --- | --- |
| Labor + Merchants | Turn wages into votes after a worker exodus. |
| Labor + Reformers | Organize workers for an election that can be called early. |
| Labor + Whips | Gather workers, then empty a district for votes. |
| Merchants + Reformers | Tax a rival’s lead before the second petition. |
| Merchants + Whips | Lure a rival into funding a district workers can leave. |
| Reformers + Whips | Move two workers into the district that is about to inherit a petition. |

## Questions before writing the engine

Can the opposition freeze a law by declining it? Are coalition sponsors paid before first use? How often does the sixth action decide the seat regardless of earlier play?

## Test the defining restriction

Keep the two-slot bench and normal turn order. Only the sponsor may use a law. Measure bills held while the opponent has inputs, first-use reversals and displacement for denial alone.

Test automatic refusal to legislate against an opportunist. Then isolate priority. Keep laws shared and let either side use them immediately on their own turn. Flag elections won by repeating basic campaigns without engaging the bench.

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
| 0 | Propose the rule “Every law binds both parties. The opposition gets first refusal.” | Test whether the same piece changes value with the rival’s options. | Desk review only. No game trials yet. | What would Finch need to spend before you would be happy to introduce this bill? |
