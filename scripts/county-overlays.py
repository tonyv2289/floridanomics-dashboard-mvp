"""Build a candidate in an external cache of public source files. Python 3.9+ and openpyxl."""
import csv
import io
import json
import math
import subprocess
import sys
import zipfile
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[1] / "public" / "data"
CACHE = Path(sys.argv[1])
CACHE.mkdir(parents=True, exist_ok=True)
FL = "12000"
NAMES = {c["fips"]: c["name"] for c in json.loads((ROOT / "county-annual.json").read_text())["counties"]}
FIPS = [FL, *NAMES]
IRS = "https://www.irs.gov/pub/irs-soi/"
ACS = "https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/"
BDS = "https://www2.census.gov/programs-surveys/bds/tables/time-series/2023/"
BFS = "https://www.census.gov/econ/bfs/xlsx/bfs_county_apps_annual.xlsx"
POP = "https://apps.bea.gov/regional/zip/CAINC1.zip"
SECTORS = {"manufacturing": "1013", "aerospace": "3364", "finance": "1023", "professional": "1024",
           "construction": "1012", "distribution": "1021", "educationHealth": "1025", "hospitality": "1026"}


def check(ok, detail):
    if not ok:
        raise ValueError(detail)


def source(url, name=None):
    file = CACHE / (name or url.split("/")[-1])
    if not file.exists():
        subprocess.run(["curl", "-fsSL", "--retry", "2", "--max-time", "150",
                        "--remove-on-error", url, "-o", str(file)], check=True)
    return file


def add(rows, code, data):
    check(code in FIPS and code not in rows, f"Unexpected or duplicate geography {code}")
    rows[code] = data


def full(rows):
    check(set(rows) == set(FIPS), f"Missing areas {set(FIPS) - set(rows)}")
    return rows


def tax(pair):
    def flow(direction):
        rows = {}
        for geography in ("state", "county"):
            path = source(f"{IRS}{geography}{direction}flow{pair}.csv")
            with path.open(encoding="latin1") as file:
                data = csv.reader(file)
                check(next(data)[0].endswith("y2_statefips" if direction == "in" else "y1_statefips"), path)
                for r in data:
                    if r[0] != "12" or r[1 if geography == "state" else 2] != "96":
                        continue
                    check(r[-4].endswith("Total Migration-US and Foreign"), r[-4])
                    code = FL if geography == "state" else "12" + r[1]
                    add(rows, code, (int(r[-3]), int(r[-1]) * 1000))
        return full(rows)
    incoming, outgoing = flow("in"), flow("out")
    rows = {}
    for f in FIPS:
        ni, ai = incoming[f]
        no, ao = outgoing[f]
        rows[f] = dict(returnsIn=ni, returnsOut=no, agiIn=ai, agiOut=ao)
    return dict(period=f"20{pair[:2]}–{pair[2:]}", pair=pair, rows=rows)


def household():
    def table(name):
        path = source(f"{ACS}acsdt5y2024-{name.lower()}.dat")
        rows = {}
        with path.open() as file:
            header = next(file).strip().split("|")
            check(header[1:3] == [name+"_E001", name+"_M001"], name)
            for line in file:
                if not line.startswith(("0500000US12", "0400000US12|")):
                    continue
                r = line.strip().split("|")
                add(rows, FL if r[0] == "0400000US12" else r[0][-5:], dict(zip(header[1:], map(int, r[1:]))))
        return full(rows)

    earnings, rent, cost = table("B20002"), table("B25064"), table("B25070")
    result = {}
    for f in FIPS:
        row = cost[f]
        estimates = [row[f"B25070_E{i:03}"] for i in range(1, 12)]
        check(min(estimates) >= 0 and estimates[0] == sum(estimates[1:]), f"Rent totals {f}")
        # Categories 7 through 10 spend at least 30%. Category 11 has no computable share.
        renters = sum(estimates[1:10])
        burdened = sum(estimates[6:10])
        p = burdened / renters
        # ACS handbook chapter 8. Sum category variances, then use the proportion
        # approximation, falling back to the ratio formula for a negative radicand.
        variances = [row[f"B25070_M{i:03}"] ** 2 for i in range(2, 11)]
        a, b = sum(variances[5:]), p*p*sum(variances)
        margin = 100 * math.sqrt(a-b if a >= b else a+b) / renters
        row = dict(earnings=earnings[f]["B20002_E001"], earningsMoe=earnings[f]["B20002_M001"],
                   rent=rent[f]["B25064_E001"], rentMoe=rent[f]["B25064_M001"],
                   renters=renters, burdened=burdened, burdenMoe=round(margin, 4))
        check(min(row.values()) >= 0 and 0 < p < 1, f"Unavailable ACS data {f}")
        result[f] = row
    return dict(period="2020–24", rows=result)


def annual():
    vintage = json.loads((ROOT / "county-economy.json").read_text())
    with zipfile.ZipFile(source(POP)) as archive:
        member, = [n for n in archive.namelist() if "_FL_" in n]
        text = archive.read(member).decode("latin1")
    check("Last updated: " + vintage["beaRelease"] in text, "Population and GDP vintages differ")
    pop = {}
    for r in csv.DictReader(io.StringIO(text), skipinitialspace=True):
        if r.get("LineCode") == "2":
            check(r["Unit"] == "Number of persons", "Population units")
            add(pop, r["GeoFIPS"], r)
    full(pop)
    sheet = openpyxl.load_workbook(source(BFS), read_only=True, data_only=True)["County Data"]
    records = list(sheet.values)
    header = records[2]
    check(header[2] == "County Code" and header[-1] == "BA2025", "Review new BFS schema or vintage")
    apps = {}
    for r in records[3:]:
        if r[0] == "FL":
            check(r[2] == r[3]+r[4] and r[2] != FL, "County FIPS mismatch")
            add(apps, r[2], dict(zip(header, r)))
    check(set(apps) == set(NAMES), "Missing BFS counties")
    result = []
    for g in vintage["annual"]:
        year = g["year"]
        counts = {f: int(r["BA"+year]) for f, r in apps.items()}
        prior = {f: int(r["BA"+str(int(year)-1)]) for f, r in apps.items()}
        counts[FL], prior[FL] = sum(counts.values()), sum(prior.values())
        rows = {f: dict(residents=int(pop[f][year]), applications=counts[f], previous=prior[f]) for f in FIPS}
        check(all(min(row.values()) > 0 for row in rows.values()), "Bad population or application count")
        check(sum(rows[f]["residents"] for f in NAMES) == rows[FL]["residents"], "Population total")
        result.append(dict(period=year, rows=rows))
    return result


def startups():
    result = {str(y): {} for y in range(2023, 2018, -1)}
    for filename in ("bds2023_st_cty_fac.csv", "bds2023_st_fa.csv"):
        with source(BDS + filename).open() as file:
            data = csv.DictReader(line for line in file if line.startswith("year,") or line[4:8] == ",12,")
            for r in data:
                if r["year"] not in result or r.get("fagecoarse", r.get("fage")) != "a) 0":
                    continue
                if r.get("cty") == "999":
                    continue
                number = int(r["firms"]) if r["firms"].isdigit() else None
                add(result[r["year"]], "12"+r.get("cty", "000"), number)
    return [dict(period=y, rows=full(rows)) for y, rows in result.items()]


def industry(year, quarter):
    base = f"https://data.bls.gov/cew/data/api/{year}/{quarter}/industry/"
    def data(code):
        item = source(f"{base}{code}.csv", f"q{quarter}{year%100}.csv" if code == "10" else f"{year}{quarter}-{code}.csv")
        rows = {}
        with item.open() as file:
            for r in csv.DictReader(file):
                f = r["area_fips"]
                if (f != "US000" and f not in NAMES and f != FL) or r["size_code"] != "0":
                    continue
                if r["own_code"] != ("0" if code == "10" else "5"):
                    continue
                check(f not in rows and r["industry_code"] == code and r["year"] == str(year)
                      and r["qtr"] == str(quarter), "Duplicate or wrong QCEW release")
                rows[f] = r
        return rows

    total = data("10")
    sectors = {}
    for key, naics in SECTORS.items():
        raw = data(naics)
        reference = int(raw["US000"]["month3_emplvl"]) / int(total["US000"]["month3_emplvl"])
        rows = {}
        for f in FIPS:
            r = raw.get(f)
            if not r or r["disclosure_code"].strip() or r["lq_disclosure_code"].strip():
                rows[f] = None
                continue
            count, lq = int(r["month3_emplvl"]), float(r["lq_month3_emplvl"])
            check(abs(count / int(total[f]["month3_emplvl"]) / reference - lq) < .0051, f"{key} {f} quotient")
            rows[f] = dict(jobs=count, lq=lq)
        check(rows[FL] and sum(v is not None for v in rows.values()) >= 2, f"No usable {key} records")
        sectors[key] = dict(url=f"{base}{naics}.csv", rows=rows)
    return dict(period=f"{['March','June','September','December'][quarter-1]} {year}", sectors=sectors)


check(len(NAMES) == 67, "Unexpected county roster")
quarter = json.loads((ROOT / "county-payrolls.json").read_text())[-1]["period"]
q, yr = int(quarter[1]), int(quarter[-4:])
snapshot = dict(tax=[tax(pair) for pair in ("2324", "2223")], survey=household(), annual=annual(),
                startups=startups(), industries=[industry(y, q) for y in (yr, yr-1)])
(CACHE / "county-overlays.candidate.json").write_text(json.dumps(snapshot, separators=(",", ":"))+"\n")
print("Verified Florida and all 67 counties. Counties with published private employment by sector")
for k, v in snapshot["industries"][0]["sectors"].items():
    print(k, sum(r is not None for r in v["rows"].values())-1)
