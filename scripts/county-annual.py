"""Build Florida's county baselines from the original annual tables. Requires openpyxl."""
import csv
import json
import sys
import subprocess
from collections import Counter
from pathlib import Path
import openpyxl

folder = Path(sys.argv[1]).expanduser()
folder.mkdir(exist_ok=True, parents=True)
sources = {
    "population": ("co-est2025-alldata.csv", "https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/counties/totals/co-est2025-alldata.csv"),
    "housing": ("housing.xlsx", "https://www2.census.gov/programs-surveys/popest/tables/2020-2025/housing/totals/CO-EST2025-HU-12.xlsx"),
    "permits": ("permits.txt", "https://www2.census.gov/econ/bps/County/co2025a.txt"),
    "permitsPrior": ("per24.txt", "https://www2.census.gov/econ/bps/County/co2024a.txt"),
    "bridges": ("bridge25.txt", "https://www.fhwa.dot.gov/bridge/nbi/2025/delimited/FL25.txt"),
    "bridgesPrior": ("bridge24.txt", "https://www.fhwa.dot.gov/bridge/nbi/2024/delimited/FL24.txt")
}
for filename, url in sources.values():
    if not (folder/filename).exists():
        subprocess.run(["curl", "-fsSL", "--max-time", "90", "-o", str(folder/filename), url], check=True)

def table(key):
    return (folder / sources[key][0]).open(encoding="latin1", newline="")

def check(ok, reason):
    if not ok:
        raise ValueError(reason)

pop = [r for r in csv.DictReader(table("population")) if r["STATE"] == "12"]
names = {"12"+r["COUNTY"]: r["CTYNAME"].removesuffix(" County") for r in pop if r["COUNTY"] != "000"}
check(len(names) == 67 and len(pop) == 68, "Unexpected Florida population coverage")
housing = {}
for row in openpyxl.load_workbook(folder/"housing.xlsx", data_only=True, read_only=True).active.values:
    if str(row[0]).endswith(" County, Florida"):
        housing[row[0].lstrip(".").split(" County,")[0]] = row[-2:]
    if row[0] == "Florida":
        state = row[-2:]
check(set(names.values()) == set(housing), "Unmatched county housing estimates")
permits, bridges = {}, {}
for i, suffix in enumerate(["Prior", ""]):
    year = 2024+i
    permits[year] = {}
    for r in csv.reader(table("permits"+suffix)):
        if len(r)<18 or r[1]!="12":
            continue
        fips = r[1]+r[2]
        check(int(r[0]) == year and fips in names and fips not in permits[year], "Invalid permit row")
        # Estimated totals include imputed activity. Reporter-only columns would double count.
        permits[year][fips] = (sum(int(r[k]) for k in [7,10,13,16]), sum(int(r[k]) for k in [8,11,14,17]))
    check(permits[year].keys() == names.keys(), "County missing from permit data")
    records = list(csv.DictReader(table("bridges"+suffix)))
    check(len({r["STRUCTURE_NUMBER_008"] for r in records})==len(records), "Duplicate bridge")
    check(all(r["STATE_CODE_001"]=="12" and r["RECORD_TYPE_005A"]=="1" for r in records), "Unexpected bridge record")
    bridges[year] = Counter("12"+r["COUNTY_CODE_003"] for r in records)
    check(bridges[year].keys() == names.keys(), "Unassigned bridges")

data = []
for r in pop:
    key = "12"+r["COUNTY"]
    if key not in names:
        continue
    annual = []
    for i,y in enumerate([2024,2025]):
        units,value = permits[y][key]
        annual.append(dict(year=y, population=int(r[f"POPESTIMATE{y}"]), migration=int(r[f"NETMIG{y}"]),
                           housing=housing[names[key]][i], units=units, value=value, bridges=bridges[y][key]))
    data.append(dict(fips=key,name=names[key],annual=annual))
for i,y in enumerate([2024,2025]):
    total = next(r for r in pop if r["COUNTY"] == "000")
    for k,expected in [("population",int(total[f"POPESTIMATE{y}"])), ("housing",state[i])]:
        check(sum(r["annual"][i][k] for r in data)==expected, f"{k} fails state reconciliation")
out = dict(sources={k:v[1] for k,v in sources.items()},counties=data)
Path("public/data/county-annual.json").write_text(json.dumps(out,indent=2)+"\n")
print("Verified 67 counties, two years of population, migration, housing, permits and bridges.")
