"""Build reviewed local candidates from the four original release files. Requires openpyxl."""
import csv
import io
import json
import sys
import zipfile
from pathlib import Path

import openpyxl

DATA = Path(__file__).resolve().parents[1] / "public" / "data"
CACHE = Path(sys.argv[1])
ROSTER = {"12000": "Florida", **{c["fips"]: c["name"] for c in json.loads(
    (DATA / "county-annual.json").read_text())["counties"]}}
RELEASE = "December 2, 2026"
YEARS = list(range(2025, 2020, -1))
SOURCES = {
    "gdp": "https://apps.bea.gov/regional/zip/CAGDP1.zip",
    "income": "https://apps.bea.gov/regional/zip/CAINC1.zip",
    "labor": "https://lmsresources.labormarketinfo.com/library/press/laus.xlsx",
}


def check(condition, message):
    if not condition:
        raise ValueError(message)


def bea(table, units):
    with zipfile.ZipFile(CACHE / (table + ".zip")) as archive:
        member, = [n for n in archive.namelist() if "_FL_" in n]
        text = archive.read(member).decode("latin1")
    check("Last updated: " + RELEASE in text, "Review new BEA vintage before use")
    rows = {}
    for r in csv.DictReader(io.StringIO(text), skipinitialspace=True):
        if not r.get("LineCode"):
            continue
        fips, line = r["GeoFIPS"], int(r["LineCode"])
        name = ROSTER[fips] + ("" if fips == "12000" else ", FL")
        check(r["GeoName"] == name and r["TableName"] == table, "BEA geography or table mismatch")
        check((fips, line) not in rows and r["Unit"] == units[line], "Duplicate row or wrong BEA unit")
        rows[fips, line] = r
    check(len(rows) == 204, "Incomplete BEA file")
    return rows


def accounts():
    gdp = bea("CAGDP1", {1: "Thousands of chained 2017 dollars", 2: "Quantity index", 3: "Thousands of dollars"})
    income = bea("CAINC1", {1: "Thousands of dollars", 2: "Number of persons", 3: "Dollars"})
    result = []
    for year in YEARS:
        y = str(year)
        # Chained dollars are not additive. Reconcile only current dollars and population.
        for table, line in ((gdp, 3), (income, 1), (income, 2)):
            residual = int(table["12000", line][y]) - sum(
                int(table[f, line][y]) for f in ROSTER if f != "12000")
            check(abs(residual) <= 34, f"BEA total mismatch in {year}")
        rows = {}
        for fips in ROSTER:
            real = int(gdp[fips, 1][y])
            prior = int(gdp[fips, 1][str(year - 1)])
            nominal = int(gdp[fips, 3][y]) * 1000
            pcpi = int(income[fips, 3][y])
            check(min(real, prior, nominal, pcpi) > 0, "Nonpositive BEA observation")
            rows[fips] = dict(gdp=nominal, realGDP=real * 1000, priorRealGDP=prior * 1000, income=pcpi)
        result.append(dict(year=y, rows=rows))
    return result


def labor():
    sheet = list(openpyxl.load_workbook(CACHE / "la.xlsx", data_only=True, read_only=True)["COUNTY"].values)
    check("NOT SEASONALLY ADJUSTED" in sheet[2][0], "County series must be unadjusted")
    areas = {name + " County": fips for fips, name in ROSTER.items() if fips != "12000"}
    areas["Florida (Not Seasonally Adjusted)"] = "12000"
    result = []
    for col in (1, 5):
        date = sheet[4][col].date()
        rows = {}
        for r in sheet:
            if r[0] not in areas:
                continue
            fips = areas[r[0]]
            force, working, unemployed, rate = r[col:col + 4]
            check(fips not in rows and force > 0 and 0 <= rate <= 1, "Invalid LAUS row")
            check(abs(force - working - unemployed) <= (1000 if fips == "12000" else 1)
                  and abs(unemployed / force - rate) <= .000501, "Unreconciled LAUS values")
            rows[fips] = round(rate * 100, 1)
        check(set(rows) == set(ROSTER), "Incomplete LAUS file")
        result.append(dict(date=date.isoformat(), rows=rows))
    current, prior = [sheet[4][col] for col in (1, 5)]
    check((current.year - prior.year) * 12 + current.month - prior.month == 1, "Nonconsecutive LAUS months")
    check(result[0]["date"][:7] == json.loads((DATA / "florida-economy.json").read_text())[
        "metrics"]["unemploymentRate"]["latest"]["date"][:7], "Check LAUS against the statewide month")
    return result


def forecasts():
    sheet = list(openpyxl.load_workbook(CACHE / "stw34.xlsx", data_only=True, read_only=True)["Occs"].values)
    check(sheet[2][0] == "FLORIDA" and sheet[6][:9] == (
        "SOC Code", "SOC Title", 2026, 2034, "Percent Growth", "Growth", "Exits", "Transfers", "Total"),
        "Review changed projections workbook")
    clusters = json.loads((DATA / "florida-economy.json").read_text())["talent"]["clusters"]
    socs = {c["demand"]["soc"] for c in clusters}
    rows = []
    for r in sheet:
        if r[0] in socs:
            check(r[3] - r[2] == r[5] and sum(r[5:8]) == r[8], "Openings mismatch for " + r[0])
            rows.append(dict(soc=r[0], occupation=r[1].strip(), base=r[2], projected=r[3],
                             growth=r[5], exits=r[6], transfers=r[7], total=r[8]))
    check({r["soc"] for r in rows} == socs and len(rows) == len(socs) == 7, "SOC roster mismatch")
    return dict(baseYear=2026, projectedYear=2034, rows=rows,
                url="https://lmsresources.labormarketinfo.com/library/ep/2026_2034/stw34.xlsx")


check(len(ROSTER) == 68, "Invalid county roster")
economy = dict(beaRelease=RELEASE, sources=SOURCES, annual=accounts(), labor=labor())
state = forecasts()
for name, obj in (("county-economy", economy), ("florida-projections", state)):
    (CACHE / (name + ".candidate.json")).write_text(json.dumps(obj, separators=(",", ":")) + "\n")
    print("Verified", name)
