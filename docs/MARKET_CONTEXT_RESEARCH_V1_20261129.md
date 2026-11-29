# Market context research v1 — 2026-11-29

Purpose: evaluate whether a context layer improves the selection of existing
Po3 observations; do not redefine or filter the underlying detector. User's
reported EURUSD countertrend long is a motivating hypothesis, not verified
evidence of EMA effectiveness. No access to Cephxs required.

## Candidate dimensions (preliminary, not proven parameters)
- Trend: 1H and 4H EMA20/50 alignment, EMA50 slope (three completed HTF bars),
  close vs EMA50. 15m-to-4H intraday: 4H anchor, 1H local context. 4H-to-1W
  swing: 1D anchor, 4H local context, weekly structure separately. EMA200
  optional descriptive benchmark, not another vote.
- HTF structural bias: separately define closed-bar swing structure,
  liquidity targets and location in dealing range. Initially label unknown
  rather than infer from a developing C2 or retroactively selected pivot.
- DMI(14,14): +DI/-DI dominance and ADX (below 20 weak, above 25 stronger,
  middle transitional). ADX is directionless; thresholds are candidates.
- RSI14 at chart confirmation close: record continuous value, 50 midpoint;
  initially exploratory only. MACD 12/26/9 is an EMA-derived comparison,
  not an independent confirmation; defer until ablation justifies it.
- VWAP: if source supplies valid volume, record daily/session anchor and
  signed distance normalized by ATR. Volume may be tick updates rather than
  market-wide trades. Do not fabricate missing volume or treat as bearish.
  Relative volume should be matched by session/time-of-day before use.
- ATR14 and session/calendar labels are non-directional context. Track spread,
  major scheduled releases, rollover and market holidays when data permit.

## Initial classification hypothesis
For each completed HTF bar, bullish if EMA20 > EMA50, close > EMA50 and
EMA50 > EMA50 three bars ago; bearish symmetric; else mixed. Insufficient
warmup => unknown. For event direction compare anchor and intermediate
labels separately: both align, anchor aligns/local mixed or opposes,
anchor opposes, unknown. Do not use ADX as a direction vote. Store values
before classification. Context display only, not entry authorization.

## Data and testing
Freeze v0.1 and live P2B event generation. Companion indicator research
first; use closed chart candles and confirmed HTF snapshots. TradingView
recommended request.security HTF offset [1] + lookahead_on; capture the
exact HTF availability timestamp (at boundary this convention can use
the preceding completed bar until the next LTF bar; record this rather
than backfill a newly completed HTF candle into earlier events).
Preserve separate early and qualified observations; measure entry from
next executable quote/bar after notification, never a retrospective CISD
origin. Collect countertrend and rejected events too. No schema changes
until a separately versioned context payload/sidecar is designed;
existing schema is strict. Historical OHLC(V) reconstruction requires
adequate warmup, feed/session alignment, correct timezone, missing bars
and data provenance. FTMO MT5 is an approximation of FOREXCOM. No synthetic
Cephxs parity assumptions. Record ATR-normalized 4H/8H/24H MFE/MAE,
terminal movement and predefined stop/target first-hit using ordered lower
timeframe data; ambiguous same-bar touches explicit. Include spread,
commission, slippage; report candidate count, coverage, missed winners,
expectancy, distribution and uncertainty, not win rate alone.
Baseline all events vs HTF structure only, EMA only, EMA+DMI, then add
RSI and optional VWAP/volume independently. 30-50 distinct C2s pilot only;
expand across pairs and sessions, chronological development/holdout,
walk-forward and avoid overlapping-window leakage. No retuning on holdout.
A filter may exclude valid reversal setups; evaluate continuation and
reversal cohorts separately. No hard gate until incremental benefit is
demonstrated net of costs on unseen data.

## References
- https://doi.org/10.1016/j.jfineco.2011.11.003 (time-series momentum at
  materially longer horizons; not evidence for intraday EMA periods).
- https://www.sciencedirect.com/science/article/pii/S0275531922001659
  (currency technical-rule returns and momentum, cost sensitivity).
- https://fedinprint.org/item/fedlwp/10388/original (intraday technical rules,
  out-of-sample cost sensitivity).
- https://www.tradingview.com/support/solutions/43000502250-directional-movement-dmi/
- https://www.tradingview.com/support/solutions/43000589099-average-directional-index-adx/
- https://www.tradingview.com/support/solutions/43000502338-relative-strength-index-rsi/
- https://www.tradingview.com/support/solutions/43000502344-moving-average-convergence-divergence-macd-indicator/
- https://www.tradingview.com/support/solutions/43000481397-the-volume-indicator-on-my-chart-looks-odd-or-displays-zero-or-n-a-values/
- https://www.bis.org/publications/qr-202512/fx-trade-execution-landscape-through-prism-2025-bis-triennial-survey
- https://www.tradingview.com/pine-script-docs/faq/other-data-and-timeframes/

Status: research design, no validated predictive improvement, no new indicator
or live filters implemented here. Keep v0.1 release, market-context research,
CRT/DR development, receiver and trade reviews independently versioned.
