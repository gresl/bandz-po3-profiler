# Bandz v0.1.2 — TradingView visual acceptance (2026-11-30)

Status: visual candidate accepted by user; alert compatibility candidate has passed initial alert creation checks, not full lifecycle parity or webhook migration.

## User-reported native TradingView checks
- PASS — Pine v6 compilation succeeds.
- PASS — EURUSD 15m → 4H renders correctly.
- PASS — EURUSD 4H → 1W renders correctly.
- PASS — NY clock displays 9PM, 1AM, 5AM and 9AM correctly.
- PASS — Follow candles badge alignment works.
- PASS — Badge offset responds to changes.
- PASS — Aligned mode reproduces old badge behaviour.
- PASS — Top / Bottom / Both badge positioning works.
- PASS — Daily and weekly separator retention remains correct.
- PASS — Disabled parent options grey out subordinate settings.
- PASS — Alert information tooltips are displayed.
- PASS — CISD, PB, C1–C4 and SMT match v0.1.1 with equivalent settings.

Screenshot and user report show active P2B 0.1.2 alerts on NZDUSD and BTCUSD 15m, plus existing GBPUSD, EURUSD and AUDUSD P2B 15m alerts. Alert creation succeeds for tested configurations. Exact asset inputs and alert delivery settings are not independently verified. An existing NZDUSD 4H alert is also visible; P2B dispatch is limited to the supported standard 15m / 4H anchor / Chart CISD profile, so Active status is not proof of dispatch on a 4H chart.

## Remaining work
- Keep the existing production P2B webhook snapshots unchanged; no receiver/schema changes or synthetic production events. New compatibility alerts do not establish end-to-end delivery or event parity.
- Continue disabled-parent dependency audit incrementally: distinguish greyed input controls, hidden visuals, stopped feature calculations and stopped external requests. Shared dependencies (SMT/SSMT/PSP, CISD/PO3) must not be silently removed or qualification rules relaxed. Platform alert metadata serialization remains outside Pine control.
- Verify disabled restricted-symbol row / master-Off alert creation matrix, then matched P2B Preview payload parity before any migration.
- Performance profiling and dead-code cleanup remain separate investigations.
- No Pine source change, merge, or tag as part of this acceptance record.
