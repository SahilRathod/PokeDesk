"""Build or verify the field guide from a pinned PokéAPI CSV checkout."""
import argparse
import csv
import hashlib
import json
import re
from collections import defaultdict
from pathlib import Path

SOURCE = "acf7a9d3a061c6865648e8dc6ce970ae664962fc"
HERE = Path(__file__).parent
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument("csv", type=Path, help="PokéAPI data/v2/csv directory")
cli.add_argument("--write", action="store_true", help="Replace snapshots after verification")
cli.add_argument("--repin", action="store_true", help="Record digests after reviewing a new source commit")
args = cli.parse_args()
manifest = HERE / "guide-source.json"
expected = json.loads(manifest.read_text()) if manifest.exists() else {}
if not args.repin and expected.get("revision") != SOURCE:
    raise ValueError("The manifest and importer reference different source revisions")
digests = {}


def read(name):
    path = args.csv / (name + ".csv")
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if not args.repin and expected.get("files", {}).get(name) != digest:
        raise ValueError(f"Unexpected input {path.name}. Check out PokéAPI at {SOURCE}.")
    digests[name] = digest
    with path.open(encoding="utf8", newline="") as f:
        yield from csv.DictReader(f)


def table(name, key="id"):
    return {int(row[key]): row for row in read(name)}


def english(name, column="name"):
    return {int(next(iter(r.values()))): r[column].strip() for r in read(name)
            if r["local_language_id"] == "9" and r[column].strip()}


def pretty(s):
    return s.replace("-", " ").title()


def index(name, key="id"):
    return {int(r[key]): pretty(r["identifier"]) for r in read(name)}


pokemon = table("pokemon")
types = index("types")
abilities = english("ability_names")
a_effects = english("ability_prose", "short_effect")
ability_list = [dict(id=i, slug=r["identifier"], name=abilities[i], gen=int(r["generation_id"]),
                     effect=a_effects.get(i, "")) for i, r in table("abilities").items()
                if r["is_main_series"] == "1" and i in abilities]

versions = table("versions")
v_names = english("version_names")
groups = table("version_groups")
regions = index("regions")
v_regions = defaultdict(list)
for r in read("version_group_regions"):
    v_regions[r["version_group_id"]].append(regions[int(r["region_id"])])
games = []
for i, row in versions.items():
    group = row["version_group_id"]
    title = v_names.get(i, pretty(row["identifier"]))
    if row["identifier"].endswith("-japan"):
        title += " (Japan)"
    games.append(dict(id=i, slug=row["identifier"], name=title, gen=int(groups[int(group)]["generation_id"]),
                      regions=v_regions[group], group=int(group)))


stats = defaultdict(dict)
typing = defaultdict(dict)
traits = defaultdict(list)
for r in read("pokemon_stats"):
    stats[int(r["pokemon_id"])][int(r["stat_id"])] = int(r["base_stat"])
for r in read("pokemon_types"):
    typing[int(r["pokemon_id"])][int(r["slot"])] = types[int(r["type_id"])]
for r in read("pokemon_abilities"):
    traits[int(r["pokemon_id"])].append((r["is_hidden"] == "1", abilities[int(r["ability_id"])]))
f_names = english("pokemon_form_names", "pokemon_name")
forms = []
for i, f in table("pokemon_forms").items():
    pid = int(f["pokemon_id"])
    code = f["form_identifier"]
    group = "Mega" if f["is_mega"] == "1" else {
        "galar": "Galar", "hisui": "Hisui", "paldea": "Paldea", "alola": "Alola"
    }.get(code.split("-")[0])
    if not group or f["is_default"] != "1" or code == "alola-cap":
        continue
    p = pokemon[pid]
    label = f_names.get(i, pretty(f["identifier"]))
    if "meowstic" in f["identifier"]:
        label += " (Female)" if "female" in code else " (Male)"
    forms.append(dict(id=pid, base=int(p["species_id"]), slug=p["identifier"], name=label, group=group,
                      types=[v for _, v in sorted(typing[pid].items())],
                      stats=[stats[pid][k] for k in range(1, 7)],
                      abilities=[v for h, v in traits[pid] if not h], hidden=[v for h, v in traits[pid] if h],
                      height=int(p["height"] or 0), weight=int(p["weight"] or 0),
                      introduced=int(f["introduced_in_version_group_id"])))

# Cross-checked with https://www.serebii.net/legendsz-a/megastones.shtml .
# A stone can cover multiple forms of one species. X, Y and Z have distinct stones.
stones = {
    "abomasnow": "abomasite",
    "absol": "absolite",
    "absol-z": "absolite-z",
    "aerodactyl": "aerodactylite",
    "aggron": "aggronite",
    "alakazam": "alakazite",
    "altaria": "altarianite",
    "ampharos": "ampharosite",
    "audino": "audinite",
    "banette": "banettite",
    "barbaracle": "barbaracite",
    "baxcalibur": "baxcalibrite",
    "beedrill": "beedrillite",
    "blastoise": "blastoisinite",
    "blaziken": "blazikenite",
    "camerupt": "cameruptite",
    "chandelure": "chandelurite",
    "charizard-x": "charizardite-x",
    "charizard-y": "charizardite-y",
    "chesnaught": "chesnaughtite",
    "chimecho": "chimechite",
    "clefable": "clefablite",
    "crabominable": "crabominite",
    "darkrai": "darkranite",
    "delphox": "delphoxite",
    "diancie": "diancite",
    "dragalge": "dragalgite",
    "dragonite": "dragoninite",
    "drampa": "drampanite",
    "eelektross": "eelektrossite",
    "emboar": "emboarite",
    "excadrill": "excadrite",
    "falinks": "falinksite",
    "feraligatr": "feraligite",
    "floette": "floettite",
    "froslass": "froslassite",
    "gallade": "galladite",
    "garchomp": "garchompite",
    "garchomp-z": "garchompite-z",
    "gardevoir": "gardevoirite",
    "gengar": "gengarite",
    "glalie": "glalitite",
    "glimmora": "glimmoranite",
    "golisopod": "golisopite",
    "golurk": "golurkite",
    "greninja": "greninjite",
    "gyarados": "gyaradosite",
    "hawlucha": "hawluchanite",
    "heatran": "heatranite",
    "heracross": "heracronite",
    "houndoom": "houndoominite",
    "kangaskhan": "kangaskhanite",
    "latias": "latiasite",
    "latios": "latiosite",
    "lopunny": "lopunnite",
    "lucario": "lucarionite",
    "lucario-z": "lucarionite-z",
    "magearna": "magearnite",
    "malamar": "malamarite",
    "manectric": "manectite",
    "mawile": "mawilite",
    "medicham": "medichamite",
    "meganium": "meganiumite",
    "meowstic": "meowsticite",
    "metagross": "metagrossite",
    "mewtwo-x": "mewtwonite-x",
    "mewtwo-y": "mewtwonite-y",
    "pidgeot": "pidgeotite",
    "pinsir": "pinsirite",
    "pyroar": "pyroarite",
    "raichu-x": "raichunite-x",
    "raichu-y": "raichunite-y",
    "sableye": "sablenite",
    "salamence": "salamencite",
    "sceptile": "sceptilite",
    "scizor": "scizorite",
    "scolipede": "scolipite",
    "scovillain": "scovillainite",
    "scrafty": "scraftinite",
    "sharpedo": "sharpedonite",
    "skarmory": "skarmorite",
    "slowbro": "slowbronite",
    "staraptor": "staraptite",
    "starmie": "starminite",
    "steelix": "steelixite",
    "swampert": "swampertite",
    "tatsugiri": "tatsugirinite",
    "tyranitar": "tyranitarite",
    "venusaur": "venusaurite",
    "victreebel": "victreebelite",
    "zeraora": "zeraorite",
    "zygarde": "zygardite"
}
for form in forms:
    source = form["slug"]
    suffix = re.search(r"-[xyz]$", source)
    key = source.split("-")[0] + (suffix[0] if suffix else "")
    form["stone"] = stones.get(key, "") if form["group"] == "Mega" else ""
    if form["group"] == "Mega" and source != "rayquaza-mega":
        assert form["stone"], source

# Preserve the game-specific TM or TR number. Blank machine data stays explicit.
item_names = english("item_names")
raw_items = table("items")
machines = {}
machine_moves = defaultdict(list)
for r in read("machines"):
    group, mid, iid = (int(r[k]) for k in ("version_group_id", "move_id", "item_id"))
    if group in (18, 20, 23, 25):
        machine = item_names.get(iid, raw_items[iid]["identifier"].upper())
        if group == 25:
            machine = "TM" + r["machine_number"].zfill(3)
        machines[group, mid] = machine
        machine_moves[iid].append([group, mid, machine])
sets = {i: defaultdict(list) for i in (25, 20, 23, 18)}
move_ids = set()
for r in read("pokemon_moves"):
    group, pid, mid = (int(r[k]) for k in ("version_group_id", "pokemon_id", "move_id"))
    if group not in sets or pid > 1025:
        continue
    method = {"1": r["level"], "2": "E", "3": "U", "4": machines.get((group, mid), "M"),
              "6": "B", "10": "F", "11": "Z", "13": "R"}[r["pokemon_move_method_id"]]
    sets[group][pid].append(f"{mid}-{method}")
    move_ids.add(mid)
assert set().union(*sets.values()) == set(range(1, 1026))
move_names = english("move_names")
move_effects = english("move_effect_prose", "short_effect")
moves = []
for i, r in table("moves").items():
    if i not in move_ids:
        continue
    moves.append(dict(id=i, name=move_names.get(i, pretty(r["identifier"])), slug=r["identifier"],
                      type=types[int(r["type_id"])], power=r["power"], accuracy=r["accuracy"], pp=r["pp"],
                      kind=["", "Status", "Physical", "Special"][int(r["damage_class_id"])],
                      effect=move_effects.get(int(r["effect_id"] or 0), "")))

i_effects = english("item_prose", "short_effect")
category = index("item_categories")
held = defaultdict(set)
evolves = defaultdict(set)
for r in read("pokemon_items"):
    pid = int(r["pokemon_id"])
    if pid <= 1025:
        held[int(r["item_id"])].add((pid, int(r["version_id"])))
for r in read("pokemon_evolution"):
    for k in ("held_item_id", "trigger_item_id"):
        if r[k]:
            evolves[int(r[k])].add(int(r["evolved_species_id"]))
items = []
for i, r in raw_items.items():
    linked = [m for m in machine_moves[i] if m[1] in move_ids]
    if r["category_id"] == "37" and not linked:
        continue
    if not (linked or i in i_effects or held[i] or evolves[i] or r["category_id"] == "44"):
        continue
    items.append(dict(id=i, slug=r["identifier"], name=item_names.get(i, pretty(r["identifier"])),
                      group=category[int(r["category_id"])], effect="" if linked else i_effects.get(i, ""),
                      moves=linked, held=sorted(held[i]), targets=sorted(evolves[i])))

# Each aggregate describes a level span within one version, subarea and encounter method.
locations = table("locations")
l_names = english("location_names")
areas = {}
for i, r in table("location_areas").items():
    lid = int(r["location_id"])
    loc = locations[lid]
    area = l_names.get(lid, pretty(loc["identifier"]))
    if r["identifier"]:
        area += " · " + pretty(r["identifier"])
    areas[i] = [area, regions.get(int(loc["region_id"] or 0), "")]
slots = table("encounter_slots")
methods = index("encounter_methods")
conditions = {r["encounter_id"] for r in read("encounter_condition_value_map")}
spans = {}
for r in read("encounters"):
    pid = int(r["pokemon_id"])
    if pid > 1025:
        continue
    key = (int(r["version_id"]), pid, int(r["location_area_id"]),
           int(slots[int(r["encounter_slot_id"])]["encounter_method_id"]))
    lo, hi = int(r["min_level"]), int(r["max_level"])
    a, b, c = spans.get(key, (lo, hi, 0))
    spans[key] = (min(a, lo), max(b, hi), int(c or r["id"] in conditions))
records = defaultdict(list)
for (version, pid, area, method), levels in sorted(spans.items()):
    records[version].append(",".join(map(str, [pid, area, method, *levels])))
assert all(x[2] in areas and x[3] in methods for x in spans)
for rows in (moves, items, forms, ability_list, games):
    assert len(set(x["slug"] for x in rows)) == len(rows)
counts = dict(forms=len(forms), abilities=len(ability_list), items=len(items), moves=len(moves),
              games=len(games), encounterGames=len(records), encounters=len(spans),
              learnMethods=sum(len(r) for s in sets.values() for r in s.values()))
print("Previous", expected.get("counts"))
print("Candidate", counts)
outputs = {
    "guide.json": dict(forms=forms, abilities=ability_list, items=items, moves=moves,
                       games=games, regions=list(regions.values())),
    "methods.json": {group: {pid: " ".join(values) for pid, values in s.items()} for group, s in sets.items()},
    "encounters.json": dict(areas=areas, methods=methods, versions={k: ";".join(v) for k, v in records.items()}),
    "guide-source.json": dict(revision=SOURCE, files=digests, counts=counts)
}
changed = []
for filename, obj in outputs.items():
    path = HERE / filename
    content = (json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n").encode()
    if not path.exists() or path.read_bytes() != content:
        changed.append(filename)
        if args.write:
            path.write_bytes(content)
print("Changed", changed)
if changed and not args.write:
    raise SystemExit("Snapshot difference. Inspect the source and run with --write to accept.")
