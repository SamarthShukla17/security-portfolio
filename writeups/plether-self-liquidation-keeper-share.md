---
title: "Plether Perps — Self-Liquidation Keeps the Keeper's Share of the Penalty"
date: "2026-11-02"
protocol: "Plether (Perps)"
severity: "Medium"
status: "Confirmed"
summary: "In an audit competition on Plether's perpetuals engine, a permissionless liquidation entrypoint credited the keeper's share of the liquidation charge to whoever called it, with no check that the caller differs from the account being liquidated. A liquidatable trader could liquidate themselves and recover exactly the keeper share of their own penalty: 50% of the charge at the deployed parameters. Confirmed by the program at Medium."
---

Published after the competition's results were published, as the program's rules allow. Severity is the program's.

## Engagement

- **Program:** Plether audit competition on Immunefi, November 2026 (perpetuals engine on Arbitrum, USDG settlement)
- **Scope:** `packages/perps/src`, pinned at commit `a82d4fef` of the competition repository (`immunefi-team/audit-comp-plether`)
- **Affected contracts:** `MarginClearinghouse`, `CfdEngine` and the router's liquidation batch logic
- **Related:** the program's [published competition report](https://github.com/Plether-Fi/plether-core/blob/master/audits/plether-immunefi-audit-competition-report-2026-11-16.pdf)

## The shape

Liquidation here is a payment to a third party: the account pays a charge, and a share of that charge goes to whoever performs the liquidation (the keeper) as the incentive to do it promptly. The charge is also the deterrent against letting a position become undercollateralised.

The recipient of the keeper share is whoever calls the permissionless entrypoint. Nothing along the call chain compares that caller with the account being liquidated. So an account that is already liquidatable can call the entrypoint on itself, pay the full charge, and be credited the keeper share back.

## Capability delta

- **Before:** a liquidatable account pays the full liquidation charge, and a third party earns the keeper share.
- **Using the gap:** the same account liquidates itself and its net loss is smaller by exactly the keeper share. At the deployed parameters (keeper share 50%, protocol share 0%), that is half the charge, every time, for every account. No special market state, governance change or privileged role is needed.

## Where it lands

The full charge is debited from the account in the clearinghouse's liquidation settlement step, and the keeper's portion is then credited to the keeper address passed down from the entrypoint, with no identity check against the account. The charge arithmetic itself is correct and bounded; the missing piece is only the comparison between who is paid and who is being liquidated.

I searched the in-scope source for any guard of that shape and found none. The only caller-equals-account checks in the engine belong to unrelated functions.

## Proof

A Foundry test added to the repository's own suite, with no in-scope contract modified. It builds one liquidatable position, snapshots state, executes the liquidation once through an honest third-party keeper, restores the snapshot, then executes the identical liquidation with the account as the caller.

| | Result |
|---|---|
| Liquidation charge (keeper + protocol + LP shares) | 100.00 USDG |
| Keeper share | 50.00 USDG |
| Account's net loss, third-party keeper | 1,600.000015 USDG |
| Account's net loss, liquidating itself | 1,550.000015 USDG |
| Difference | exactly the keeper share (50.00 USDG) |

The test passes on a fresh clone of the pinned commit with only that one file added, and the existing liquidation regression suite (69 tests) still passes unchanged.

## Severity and its limits

I rated it Medium and argued it against the lower categories rather than up. It does not take funds from the LP pool or the treasury: the LP and protocol shares are collected identically whoever the keeper is. The cost falls on the liquidation-incentive design and on the keeper ecosystem it relies on, which loses the bounty whenever the account beats it to the call, as an account watching its own health always can.

One limit matters as much as the finding. A trader who controls a second address can liquidate from it and obtain the same economics, so an identity check removes the need for a second address rather than closing the underlying incentive gap. That is why I classified it as failing to deliver the promised penalty, not as theft or insolvency.

## Recommendation

Reject `keeper == account` in the clearinghouse's liquidation settlement step (or earlier, before any state change), and route a would-be self-liquidator's keeper share to the treasury or the LP pool instead of crediting it.

I have not verified whether the project has changed this behavior since the competition.
