# Bandz Po3 v0.1 — personal preliminary release (2026-11-29)

Based on P2B frozen indicator, blob 6b2171b45ed24b80b9e8aed38a4b025cd2ace797.
Separate release branch; no changes to live P2B snapshot, receiver, schema or main.
This is a structural indicator, not validated entry recommendations.

## Changes
- Removed P1 lifecycle audit UI, Preview mode and time-window inputs.
  Retained internal P1 collector, event queue and frozen detector predicates.
  Legacy/V2 optional research diagnostics were already fixed OFF; remain
  internal and unavailable in settings. Normal indicator controls preserved.
- Alerts Off by default, Live only. Qualified C2+CISD remains OFF by default;
  separate experimental qualification safety switch removed because master
  Live and qualification opt-in are still required. With equivalent live
  selections, existing event schema and IDs unchanged.
- Alerts still limited to standard 15m chart, actual 4H profile, Chart CISD.
  Swing visualization on 4H is not a validated alert profile.
- Default ladder now 4H/1H (was 6H/90m). Auto source chooses 4H on 15m
  and 1W on 4H using existing source picker. Keep manual choices available.
  Default difference is deliberate: compare only identical source settings.
- Vertical separators: Auto marks actual 4H boundary on 15m and actual
  daily session boundary on 4H. Other charts follow profile. NY 4H clock
  mode marks actual 15m bars opening at 01/05/09/13/17/21 New York
  time, DST-aware; does not change HTF candle construction or event identity.
  Manual mode restores user-chosen separator timeframe or profile fallback.
- On 15m default 12 retained separators; on 4H choose 4 or 5 (default 5)
  observed daily session opens including active trading day. Rolling count,
  not calendar days or current-week-only. Labels use trading-day date in UTC
  so FX Sunday-evening session is Monday. Native intraday labels use header
  timezone (NY default); NY clock mode labels NY even when header differs.
  Lines extend vertically. No bars invented on weekends or closures.

## Acceptance
1. Create separate private Pine script; compile v6 and add to standard
   FOREXCOM:GBPUSD / EURUSD 15m chart. Alerts Off; do not replace live P2B.
2. Auto HTF, 4H/1H ladder, Profile Auto, Chart CISD, V2. Verify recent
   native 4H separators vs HTF candles; on FOREXCOM expected NY 1/5/9
   cadence if feed aligned. Toggle NY clock only if needed; distinguish
   visual CRT clock from actual HTF boundaries. Change label timezone
   to UTC if desired; fixed NY mode remains NY.
3. Switch chart to 4H: verify profile 1W, rolling 5 actual trading day
   boundaries, correct weekdays through weekend; test 4-day option.
4. Check normal C1-C4, both engines and existing overlays remain usable.
   Compare visual parity with identical P2B settings; no new Replay log work.
5. Keep existing P2B server alert unchanged until release compile/visual
   acceptance and explicit migration decision. No duplicate webhook sources.
   Native Pine compilation, chart drawing/DST/feed parity not proven by CI.

No trend filters in this release. Market context work is a separate track.
