# Bandz Po3 v0.1.1 — visual maintenance candidate (2026-11-29)

Base: release/bandz-po3-v0.1-20261129, indicators/Bandz_Po3_v0.1.pine blob 6be1745bf353fb9fbba2301e7683a1163ce31b10.
Candidate: indicators/Bandz_Po3_v0.1.1.pine, blob 1bcaae2236f274d3dda472bb2e9e8382c4314837.

## Scope
- Auto / NY 4H clock on 15m: default last observed trading day; optional last five observed trading days, including the active trading day. Track time_tradingday even if a trading day has no matching separator yet. No synthetic bars or separators. Actual 4H boundaries and NY clock predicates unchanged.
- Auto / NY clock on 4H: retain existing 4/5 daily session-open count (default 5). Manual and other charts retain existing 1–15 count (default 12).
- Auto profile labels use the price extrema from earliest drawable retained separator through latest bar, with existing 7% upper / 2% lower padding. Manual and other chart modes keep previous 300-bar placement. No additional requests or historical series offsets.
- Draw separators after core overlays, newest first, only within remaining 500 line and label object limits. On crowded charts older separators or labels can be omitted; this avoids separator-induced garbage collection of core drawings. Existing 4000-bar anchor guard remains.
- Version title updated. No signal, lifecycle, alert identity, schema, dispatch, or receiver changes. v0.1 and live P2B source unchanged.

## Static verification
Read back both GitHub sources. Differences confined to version title and separator-specific settings, state, retention, drawing helper and render call. Protected V2 debug/registry through P2B dispatch tail byte-identical. Original v0.1 on candidate branch byte-identical to base. Nine synthetic model checks passed for Friday/weekend, shortened session, partial Monday, session before first marker, missing marker day, pruned extrema, live extrema, 4H count, manual count. These are model tests, not Pine compilation or feed tests.

## TradingView acceptance
1. Create a separate private script from v0.1.1. Compile and add to FOREXCOM:EURUSD and GBPUSD standard 15m charts. Alerts Off. Compare identical nonvisual settings with v0.1.
2. Auto: last day (normally six boundaries for complete 24h session), last week (normally 30 for five complete sessions), toggle labels and vertical opens.
3. NY 4H clock: verify 01/05/09/13/17/21 New York where bars exist. Test weekend, Sunday opening and DST with replay. Confirm shortened sessions do not invent markers.
4. 4H -> 1W: 4/5 daily boundaries with correct trading-day dates; labels aligned near retained recent price range, no collision with core visuals. Manual: verify chosen TF and old count, unchanged label positioning.
5. Compare C1–C4, CISD/PB, SMT, liquidity and T-Spot visuals; stress crowded chart with week mode. Review no runtime errors.
6. Keep P2B live alerts unchanged. No parallel webhook source, migration, merge or production tag until explicit acceptance. Native compilation, replay and live chart verification remain pending.
