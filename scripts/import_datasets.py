"""Import downloaded source records offline, preserving provenance and review status.
Run before generate_allergy_catalog.py. Does not invent prices or recipe safety.
"""
import csv
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / 'data/raw'
OUT = ROOT / 'data/imported'
OUT.mkdir(exist_ok=True)
SOURCE = 'https://github.com/openfoodfacts/openfoodfacts-server/blob/main/taxonomies/allergens.txt'

def atom(value):
    return "'" + value.replace("\\", "\\\\").replace("'", "\\'") + "'"

records = []
for line in (RAW / 'off-allergens.txt').read_text(encoding='utf-8').splitlines():
    if line.startswith('en: '):
        terms = [term.strip() for term in line[4:].split(',')]
        records.append({'category': terms[0], 'terms': terms})
(OUT / 'off_allergen_terms.json').write_text(json.dumps(records, indent=2)+'\n')
lines = [':- module(off_allergens, [source_term/2, source_identity/2]).',
         '% Imported from Open Food Facts; see data/raw/off-LICENSE.txt and docs/dataset-import.md.',
         '% Source grouping is metadata, NOT automatic allergy equivalence.']
for record in records:
    for term in record['terms']:
        lines.append('source_term(%s,%s).' % (atom(term), atom(record['category'])))

# Explicit food identities only. Exclude ambiguous aliases such as lactose/dairy
# and gluten-as-wheat. Local search translations stay in the project catalog.
additions = [
 ('crayfish','Crayfish','Crustaceans','crayfish','crustacean_shellfish'),
 ('cuttlefish','Cuttlefish','Molluscs','cuttlefish','molluscs'),
 ('scallop','Scallop','Molluscs','scallop','molluscs'),
 ('cod','Cod','Fish','cod','fish'),('mackerel','Mackerel','Fish','mackerel','fish'),
 ('flounder','Flounder','Fish','flounder','fish'),('halibut','Halibut','Fish','halibut','fish'),
 ('turbot','Turbot','Fish','turbot','fish'),('haddock','Haddock','Fish','haddock','fish'),
 ('sole','Sole','Fish','sole','fish'),('trout','Trout','Fish','trout','fish'),
 ('sardine','Sardine','Fish','sardine','fish'),
 ('celery','Celery','Celery','celery','celery'),
 ('mustard','Mustard','Mustard','mustard','mustard'),
 ('lupin','Lupin','Legumes','lupin','lupin'),
 ('orange','Orange','Fruit','orange','orange'),('kiwi','Kiwi','Fruit','kiwi','kiwi'),
 ('banana','Banana','Fruit','banana','banana'),('peach','Peach','Fruit','peach','peach'),
 ('apple','Apple','Fruit','apple','apple'),('beef','Beef','Meat','beef','beef'),
 ('pork','Pork','Meat','pork','pork'),('chicken','Chicken','Meat','chicken','chicken'),
 ('gelatin','Gelatin','Gelatin','gelatin','gelatin'),
 ('yamaimo','Yamaimo','Yams','yamaimo','yamaimo'),
 ('matsutake','Matsutake','Mushrooms','matsutake','matsutake')]
lookup = {term: r['category'] for r in records for term in r['terms']}
catalog_path = ROOT / 'data/allergy_catalog.json'
catalog = json.loads(catalog_path.read_text())
by_id = {item['id']: item for item in catalog['items']}
identities = []
for ident, label, category, term, parent in additions:
    if term not in lookup:
        raise ValueError('Source term absent: ' + term)
    item = {'id':ident, 'label':label, 'category':category, 'aliases':[],
            'parent':parent, 'source':SOURCE, 'source_term':term,
            'source_category':lookup[term]}
    by_id[ident] = item
    identities.append('source_identity(%s,%s).' % (atom(ident),atom(ident)))
lines += identities
(ROOT / 'backend/off_allergens.pl').write_text('\n'.join(lines)+'\n', encoding='utf-8')
catalog['description'] = 'Project catalog with source-checked Open Food Facts additions; see docs/dataset-import.md.'
catalog['items'] = list(by_id.values())
catalog_path.write_text(json.dumps(catalog,indent=2)+'\n')

rows = list(csv.DictReader((RAW / 'filtered_data.csv').open(encoding='utf-8-sig',newline='')))
staged = []
for number, row in enumerate(rows, 1):
    staged.append({'source_row':number,'record':row,'status':'needs_review',
      'blockers':['No license declaration in source metadata',
                  'No Philippine price field', 'No verified ingredient-allergen mappings',
                  'Ingredient quantities/units and meal categories need normalization']})
(OUT / 'filipino_recipes_staging.json').write_text(json.dumps(staged,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
manifest = {'allergen_source':SOURCE, 'taxonomy_english_groups':len(records),
            'taxonomy_terms':sum(len(r['terms']) for r in records),
            'source_checked_specific_additions':len(additions),
            'catalog_foods':len(by_id), 'recipe_rows_downloaded':len(rows),
            'recipe_rows_activated':0,
            'recipe_source':'https://huggingface.co/datasets/joackimagno/filtered-filipino-recipes',
            'recipe_license_status':'not declared in downloaded metadata',
            'sha256':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(RAW.iterdir()) if p.is_file()}}
(OUT / 'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')


# Reapply the normalized factual recipe subset after rebuilding staging.
from convert_food_dataset import build
build()

print(json.dumps({k:v for k,v in json.loads((OUT / 'manifest.json').read_text()).items() if k!='sha256'},indent=2))
