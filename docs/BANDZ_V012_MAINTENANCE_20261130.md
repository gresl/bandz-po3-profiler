# Bandz Po3 v0.1.2 — visual maintenance and comparison compatibility
Date: 2026-11-30. Candidate, not accepted or deployed.

## Baselines and files
- Visual: indicators/Bandz_Po3_v0.1.1.pine (1bcaae2236f274d3dda472bb2e9e8382c4314837) -> indicators/Bandz_Po3_v0.1.2.pine (8ef71db905d85a79f3dc9cfe9cf6642745366fe3).
- Alert: indicators/Bandz_Po3_P2B_Alerts.pine (6b2171b45ed24b80b9e8aed38a4b025cd2ace797) -> indicators/Bandz_Po3_P2B_Alerts_v0.1.2.pine (b71d9b71627ad72d1bdee6ce16470245274215b6).
- Old files unchanged; no receiver, DB, token, schema or existing TradingView alert changes. No merge or production tag.

## Changes common to both candidates
- November 30 diagnostic: normal price and RSI alerts passed, Bandz P2B failed until comparison asset defaults were replaced with FX symbols. Exact successful replacement tickers unavailable; chosen manual defaults are FOREXCOM:EURUSD, GBPUSD, AUDUSD, NZDUSD; fourth inverse default now false. Existing Auto mappings byte-identical (including OANDA FX peers and TVC:DXY); manual fallback / enabled manual asset selections may intentionally differ from baseline.
- Cross-asset analysis default On. Turning Off gates all four actual request.security call sites and external ticker construction, effective SMT/SSMT/PSP switches, and the SSMT bias filter. A comparison feed remains needed while ordinary SMT, PSP, or an explicitly selected PSP-only filter consumes it. PSP visibility alone is not a master analysis switch. With both SMT and PSP hidden and PSP-only false no peer requests run. Explicit PSP-only and strict T-Spot rules are not silently relaxed; they may fail to pass without comparison data. SSMT Off also disables its directional bias; use the independent sequence direction setting for manual direction. With legacy custom settings this can affect qualified event selection (poRecVisible); wire compatibility is not identical signals under different settings.
- Native active= controls and alert tooltips; greyed settings retain their stored values. Pine cannot control TradingView alert-dialog serialization of input.symbol fields or guarantee that restricted symbols are absent from platform metadata. New safe defaults plus runtime gating mitigate different layers; test on the Essential account. Manually entered restricted symbols or Auto mappings on non-FX charts may still cause entitlement restrictions.
- Existing P2B qualification smoke-test switch and Preview window retained in the alert companion. Master alert default Off and event defaults unchanged.
- Common detection / sequence code, Auto mapping and complete lifecycle/transport source after type PoP2Event verified byte-identical to respective baseline. Existing P2B protocol, event IDs, chart symbol and JSON schema unchanged. Do not equate transport compatibility with signal parity when analysis settings differ.

## Visual-only changes
- NY clock mode labels 5PM, 9PM, 1AM, 5AM, 9AM, 1PM using NY IANA timezone; native/manual labels and separator retention/predicates unchanged.
- Badge alignment: Follow candles (default) or Aligned (old behaviour). Follow uses visible lane high/low, offset 7% default, adjustable 1–30%, minimum tick / shared row range padding. Price-relative, not fixed pixels; overlap and zoom acceptance required.
- Conditional child styling/visibility controls. Keep core CISD settings editable even if its lines hidden. Shared profile open controls active if either HTF candles or chart levels visible.
- Performance: peer data avoided when unused; no drawing-object reuse, profiler optimization or 3m/5m removal in this release.

## Regression
- Run from repo root: node research/test_bandz_v012.mjs
- 68 original static/synthetic checks passed in JS tool; 2 added source checks for ticker construction passed on final readback. Final baseline blobs unchanged; detection and transport slices match. Not native Pine compilation or replay.
- Native acceptance:
  1. Save both as separate private scripts with fresh defaults; verify no old saved futures symbols inherited. Compile both on standard FOREXCOM:NZDUSD 15m; 4H source, V2, Chart slot.
  2. Compare visual v0.1.1 versus v0.1.2 on EURUSD/GBPUSD 15m and 4H with equivalent settings (master On, same peers, same effective SSMT bias). Check C1-C4, CISD/PB, SMT/PSP, T-Spot, liquidity, native/NY/manual separators, 1/5-day retention, 4/5 daily labels. Compare Aligned before Follow; zoom and adjust offset; check top/bottom/both and TF-only/full/% left.
  3. Verify master Off greys children; SSMT Off alone preserves ordinary SMT/PSP; PSP-only filter is explicit. Check strict T-Spot with cross assets Off does not fabricate qualification. Alert controls grey with mode Off; Preview controls enabled only Preview on alert build.
  4. Essential compatibility: temporary P2B candidate alert on FOREXCOM:NZDUSD 15m using fresh FX defaults, no webhook, no app notification; same test on GBPUSD if needed. Enable Live for creation; delete temporary alert after test. Repeat master Off (no peers needed) and optionally test custom restricted manual symbol in disabled row to distinguish platform metadata from runtime gating. Do not send synthetic production events or create duplicate production alerts. Never paste credentials or full browser request bodies. If blocked, record exact error text and sanitized symbol list.
  5. P2B Preview parity: same symbol, date window, history, detection/peer settings and event selections as frozen P2B. Compare event kind, IDs and payload values (except genuinely expected configuration differences). Then separately verify live delivery if migrating. Keep existing production P2B snapshots running until explicit acceptance and migration decision.
- See Pine docs: https://www.tradingview.com/pine-script-docs/concepts/inputs/ ; https://www.tradingview.com/pine-script-docs/concepts/other-timeframes-and-data/ ; https://www.tradingview.com/pine-script-docs/faq/alerts/ .
