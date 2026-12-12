# Data Refresh Runbook

## One-command refresh

```bash
npm run data:refresh
```

Output:

- `public/data/florida-economy.json`

For production updates, prefer the GitHub Actions **Refresh Data** workflow. It passes configured repository secrets when available; do not assume an API key has been configured or remains valid. Missing keys and failed feeds must remain visible in the source status. A keyless local refresh is useful for development, but may mark optional federal feeds as `needs_key`.

## Release checks and editorial review

The workflow checks each weekday at 18:17 UTC, after usual morning releases. It reads the official BLS release calendar, rather than assuming that every release follows a fixed day of the month. Scheduled checks prepare review artifacts and never publish automatically.

```bash
npm run data:calendar
npm run data:regions
npm run data:review
```

- The calendar covers state labor, metropolitan labor and county employment/wages. An observation becomes overdue two days after its scheduled release. Age-based backstops also flag old data if a calendar has not been maintained.
- County benchmarks use BLS QCEW total covered employment in the quarter's third month and average weekly wages for that quarter. The 19 selected counties are reference points, not complete regional aggregates. Quarterly figures lag monthly labor statistics; preserve their distinct periods.
- Source failures retain the last valid regional/calendar file and its retrieval date. Failed checks prevent staging an update.
- BLS may reject a hosted runner's calendar request (HTTP 403). A refusal never produces a new calendar: the runner keeps the verified file and its date. If a person verified that file within the last 45 days, the check passes and the run carries a notice. If the file is older, the check fails until someone runs `npm run data:calendar` from a workstation and commits the result through a pull request. The review raises its calendar alert at the same 45 days. Do not work around an access restriction or relabel cached dates as freshly checked.
- `data:review` compares committed data with refreshed candidates, ignoring only build/retrieval timestamps. It assesses committed observations against the checked calendar so unpublished updates cannot hide stale published data.
- The workflow maintains one bot-owned GitHub issue, **Floridanomics: data review needed**, for changed observations, stale data, failed checks or overdue editorial review. It updates that issue instead of adding duplicate alerts and closes it when resolved.
- TJ's Read is flagged after 45 days; institutional/project profiles after 90 days. Dates remain attached to their claims. A refreshed economic JSON file does not silently rewrite either editorial section.
- Annual trade benchmarks remain labeled annual until the monthly source is independently verified. An annual fallback is a review item, not permission to invent a monthly value.

The workflow's manual `publish=true` option **only stages a review branch**. Inspect the artifact and source changes, review interpretations, then merge or fast-forward after protected CI and dependency checks pass. Production publication remains a separate `main`-branch deployment. Repository issue notifications follow the owner's GitHub notification preferences.

## What the refresh now does

### Rebuilds the dynamic core

- latest statewide labor readings
- 1Y / 3Y / 5Y deltas
- industry growth and laggards
- metro snapshots
- peer-state BLS benchmarks for the Strategy tab
- innovation metrics
- federal feed status for BLS, Census, BEA, EIA, and IRS
- generated statewide and innovation narratives
- headline metric vintages and expected release dates
- source classifications, methodology version, and corrections policy

### Preserves the curated product sections

- `scorecard2030`
- `brainNotes`
- `strategy` curated copy, benchmark examples, clusters, talent pipeline, and scenarios
- `competition`
- `terminal`
- `distinctives`
- `trade`
- existing curated source links

This is the critical guardrail for the current product. The differentiated Florida-specific sections should not disappear during a routine metric refresh.

## Preconditions

- Keep `public/data/florida-economy.json` in the repo before running refresh
- If you have somehow removed the dataset file, restore it from git first

The refresh script uses the existing dataset as the curated base and then layers fresh metric data on top.

## Validation checklist

After refresh, verify:

1. `generatedAt`, `asOfLaborMarket`, and `asOfPopulation` updated correctly
2. core metrics and metro series still render
3. `scorecard2030`, `brainNotes`, `strategy`, `distinctives`, and `trade` still exist in the dataset
4. `federal.signals` includes live BLS records plus clear status for Census, BEA, EIA, and IRS
5. source links remain present on the curated sections
6. `strategy.peerStates` includes FL, TX, GA, NC, TN, AZ, UT, and CA
7. `trust.metricVintages` matches the current headline observations and releases
8. `trust.releaseCalendar` distinguishes a scheduled wait from a failed pipeline
9. every top-level source has an allowed evidence classification
10. When a new month of state data is staged, read the BLS State Employment and Unemployment release for that month, then set its date as `latestReleaseDate` on the `florida-labor` entry of `trust.releaseCalendar` and as `releaseDate` on the four labor rows of `trust.metricVintages`. The refresh keeps that date until the next month arrives. Until it is set, the Sources tab shows "Not recorded," because a scheduled date is not proof of release.
11. Update `trust.review` when you review the sources, and date each claim in it by when it was last checked. A data refresh carries the old review forward unchanged.

## Validation commands

```bash
npm run data:validate
npm run lint
npm run build
```

Launch-ready combined check:

```bash
npm run qa:full
```

## When you are editing curated sections

If you need to change:

- source notes
- Florida Brain notes
- Strategy tab copy and source models
- verified stat copy
- Florida-specific section framing
- trade release framing

edit `public/data/florida-economy.json` intentionally, then run:

```bash
npm run data:validate
```

## Operational notes

- BLS request chunking and retry logic are built in
- If the BLS daily threshold is exhausted, refresh falls back to cached BLS series from the existing dataset
- Weekday GitHub Actions checks use the official release calendar and a two-day grace period to distinguish a scheduled wait from overdue observations.
- `CENSUS_API_KEY`, `BEA_API_KEY`, and `EIA_API_KEY` are optional locally; missing keys are surfaced in `federal.missingKeys`
- `CENSUS_API_KEY` activates the Census state export API. Florida business applications intentionally remain on the Census BFS FRED bridge until a state-level Census API or official CSV ingest is confirmed
- EIA registration verification links are activation URLs, not API keys. Only set `EIA_API_KEY` after the EIA API accepts the actual key
- GitHub Actions must pass these secrets into refresh steps explicitly; repository secrets are not automatically available to shell commands
- Direct API calls belong in refresh scripts, not browser components
- The validator now checks the full v3 product contract, not just the older MVP metric shell

## County profiles and Ask Floridanomics

The 19 regional benchmarks and all 67 county profiles share the same QCEW release. Running `npm run data:regions` updates both files, including same-quarter revisions. Keep the Florida row supplied by BLS. County sums exclude unassigned jobs. Gaps, backdating, duplicate rows, and missing employment or wages fail validation. A suppressed annual change stays unavailable.

To reconstruct the series, run `npx tsx scripts/backfill-counties.ts /path/to/cache`. The script reads the quarter roster in `county-payrolls.json`, accepts prior extracts named like `q226.csv`, and fetches missing files directly from BLS. Use a new directory for current revisions. Compare the candidate with the checked-in version, confirm retrieval dates for cached files, and reconcile the 19 benchmarks before updating either file.

Annual data uses Census estimates, the Building Permits Survey, and the FHWA bridge inventory. Run `python3 scripts/county-annual.py /path/to/cache` with Python 3.9+ and openpyxl to rebuild 2024 and 2025. The next annual vintage requires an explicit review of source URLs, field definitions, periods, and state checks. Round permit valuations only for display. They measure authorized private residential construction. The two indices use Florida as 100 and compare weekly wages and permitted homes per resident. Dated capital project examples stay separate.

### County output, income, unemployment, and Florida projections

Save these four source files in a fresh working directory outside the repository. The public files do not need an API key.

- [BEA county GDP](https://apps.bea.gov/regional/zip/CAGDP1.zip) as `CAGDP1.zip` and [personal income](https://apps.bea.gov/regional/zip/CAINC1.zip) as `CAINC1.zip`. Use the same December 2, 2026 vintage for the entire 2021–25 series and the prior year for each growth rate. Check the release stamp, year range, units, and tests when the next vintage arrives.
- [FloridaCommerce county LAUS](https://lmsresources.labormarketinfo.com/library/press/laus.xlsx) as `la.xlsx` each month. Both periods use the unadjusted Florida row. The statewide headline is adjusted. Keep unavailable year-ago figures missing.
- [FloridaCommerce occupational projections](https://floridajobs.org/economic-data/employment-projections) as `stw34.xlsx` from the statewide 2026–34 workbook. Recheck the horizon, SOC matches, and worksheet headers when replaced. Sum growth, exits, and transfers to check the total. Dividing by eight gives an annual average. Keep O*NET on its own horizon for degree coverage.

Run `python3 scripts/county-economy.py /path/to/cache` with Python 3.9+ and openpyxl. Review both candidate files against the originals, then copy to `public/data/county-economy.json` and `public/data/florida-projections.json`. The script checks all 67 FIPS codes plus Florida, reconciles nominal totals, and matches the LAUS month against the statewide dataset. Current-dollar GDP uses line 3 in thousands multiplied by 1,000. Real growth uses line 1 in chained 2017 dollars divided by the same line one year earlier, less one, times 100. Use the state line directly. Per capita personal income is CAINC1 line 3 in dollars.

The [QCEW files](https://www.bls.gov/cew/questions-and-answers.htm) include county reclassifications. Use `oty_avg_wkly_wage_pct_chg` for the all-county wage comparison. The adjusted large-county news release can differ. Keep source periods visible and check the example in the wage growth note. Run the data validation, tests, and build before publication. The review script flags a lag in LAUS and reminds reviewers to check annual releases in December. It does not fetch workbooks or publish changes.

Ask runs in the browser. It answers supported questions from these tables, with periods and agency links. Review the examples and unsupported questions in `src/counties/counties.test.ts` when changing matching rules. Test directory, comparison links, CSV, charts, and all profiles on both static and interactive builds.
