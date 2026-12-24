"""Rebuild with Python 3.10+ from a local PokéAPI data/v2/csv directory."""
from pathlib import Path
from csv import DictReader
import json
import sys

HERE = Path(__file__).resolve().parent
SOURCE = Path(sys.argv[1])

def read(name):
    with (SOURCE / (name + '.csv')).open(encoding='utf8') as f:
        yield from DictReader(f)

def names(table):
    return {r['id']: r['identifier'].replace('-', ' ').title() for r in read(table)}

def save(name, data):
    (HERE / (name + '.json')).write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':'))+'\n',encoding='utf8')

species = json.loads((HERE/'species.json').read_text(encoding='utf8'))
save('slugs', [entry['slug'] for entry in species])
items, types, moves = map(names, ('items','types','moves'))
forms = {r['id']:r['form_identifier'] for r in read('pokemon_forms')}
# One representative route for each species. Some versions and regional forms differ.
special = {
    266:'Level 7 · random branch', 268:'Level 7 · random branch',
    292:'Evolve Nincada with a spare slot and Poké Ball',
    745:'Level 25 · time and ability determine form',
    849:'Level 30 · nature determines form', 855:'Cracked or Chipped Pot, based on form',
    869:'Spin while Milcery holds a Sweet', 892:'Scroll of Darkness or Waters',
    865:'Galarian form · 3 critical hits in one battle',
    867:'Galarian form · lose 49+ HP, then pass under the Dusty Bowl arch',
    899:'Use Agile Style Psyshield Bash 20 times',
    902:'White-striped form · 294 recoil damage without fainting, then level up',
    925:'Level 25+ in battle', 979:'Use Rage Fist 20 times, then level up',
    983:'Defeat 3 leader Bisharp, then level up', 1000:'Level up with 999 Gimmighoul Coins',
    809:'400 Meltan Candy in Pokémon GO',1013:'Unremarkable or Masterpiece Teacup',
    916:'Level 18',678:'Level 25', 413:'Female · level 20',
    901:'Peat Block · full moon', 904:'Hisuian form · level up knowing Barb Barrage'
}
def evolution(r):
    sid = int(r['evolved_species_id'])
    if sid in special: return special[sid]
    parts = []
    f = forms.get(r['required_pokemon_form_id'])
    if f in ('galar','hisui','alola','paldea'):
        parts.append({'galar':'Galarian','hisui':'Hisuian','alola':'Alolan','paldea':'Paldean'}[f]+' form')
    if r['gender_id']: parts.append('Female' if r['gender_id']=='1' else 'Male')
    if r['evolution_trigger_id']=='2': parts.append('Trade')
    if r['trigger_item_id']: parts.append(items[r['trigger_item_id']])
    if r['minimum_level']: parts.append('Level '+r['minimum_level'])
    elif r['evolution_trigger_id']=='1': parts.append('Level up')
    if r['trade_species_id']: parts.append('for '+species[int(r['trade_species_id'])-1]['name'])
    if r['held_item_id']: parts.append('holding '+items[r['held_item_id']])
    if r['minimum_happiness']: parts.append('high friendship')
    if r['known_move_id']: parts.append('knowing '+moves[r['known_move_id']])
    if r['known_move_type_id']: parts.append('knowing a '+types[r['known_move_type_id']]+' move')
    if r['time_of_day']: parts.append(r['time_of_day'])
    if r['relative_physical_stats']: parts.append('Attack '+{'-1':'<','0':'=','1':'>'}[r['relative_physical_stats']]+' Defense')
    if r['party_species_id']: parts.append(species[int(r['party_species_id'])-1]['name']+' in party')
    if r['party_type_id']: parts.append(types[r['party_type_id']]+' type in party')
    if r['needs_overworld_rain']=='1': parts.append('in rain')
    if r['turn_upside_down']=='1': parts.append('device upside down')
    if r['needs_multiplayer']=='1': parts.append('in Union Circle')
    if r['minimum_steps']: parts.append('after 1,000 steps in Let’s Go')
    return ' · '.join(parts)

routes = {}
for r in read('pokemon_evolution'):
    if r['is_default']=='1':
        routes.setdefault(int(r['evolved_species_id']),evolution(r))
assert all(routes.get(s['id']) for s in species if s['parent'])
save('evolution',routes)

# Scarlet and Violet share version group 25. Preserve multiple methods per move.
machines = {r['move_id']:r['machine_number'] for r in read('machines') if r['version_group_id']=='25'}
lookup = {r['id']:r for r in read('moves')}
catalog,learnsets={},{}
for r in read('pokemon_moves'):
    pid,mid,method=r['pokemon_id'],r['move_id'],r['pokemon_move_method_id']
    if r['version_group_id']!='25' or int(pid)>len(species): continue
    move = lookup[mid]
    catalog[mid]=[moves[mid],types[move['type_id']],move['power'],move['accuracy'],move['pp'],move['damage_class_id']]
    code={'1':r['level'],'2':'E','4':'T'+machines.get(mid,''),'6':'B','10':'F','13':'R'}[method]
    learnsets.setdefault(pid,[]).append(mid+'-'+code)
assert '53-30' in learnsets['6'] and '53-T125' in learnsets['6']
save('scarlet-violet',{'moves':catalog,'sets':{k:' '.join(v) for k,v in learnsets.items()}})
print(len(routes),'evolutions,',len(learnsets),'learnsets,',len(catalog),'moves')
