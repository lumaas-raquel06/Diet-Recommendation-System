"""Expand source rows with explicit unknown quantity and unresolved-screening flags.
No missing source quantity is replaced by an invented numerical amount.
"""
import csv, hashlib, json, re
from fractions import Fraction
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
# Ordered patterns distinguish sauces/processed products before raw foods.
RULES=[
('soy_sauce',r'soy sauce'),('fish_sauce',r'fish sauce'),('oyster_sauce',r'oyster sauce'),
('worcestershire_sauce',r'worcestershire'),('chili_garlic_sauce',r'chili garlic sauce'),
('tomato_sauce',r'tomato sauce'),('spaghetti_sauce',r'spaghetti sauce'),
('seasoning_mix',r'magic sarap|seasoning'),('tamarind_mix',r'tamarind.*powder|tamarind.*base'),
('chicken_liver',r'chicken liver'),('corned_beef',r'corned beef'),('chicken_broth',r'chicken broth'),
('shrimp_juice',r'shrimp juice'),('shrimp_paste',r'shrimp paste'),('fish_paste',r'bagoong monamon'),
('evaporated_milk',r'evaporated milk'),('coconut_milk',r'coconut milk'),('coconut_cream',r'coconut cream'),
('young_coconut',r'young coconut'),('breadcrumbs',r'panko|bread crumbs'),('wheat_flour',r'flour'),
('cornstarch',r'corn ?starch'),('miswa',r'miswa'),('sotanghon',r'sotanghon'),('spaghetti',r'spaghetti'),
('salted_black_beans',r'salted black beans'),('sesame_oil',r'sesame oil'),('butter',r'butter'),
('quickmelt_cheese',r'quick.?melt'),('dry_sherry',r'sherry'),('soft_drink',r'7-up|sprite'),
('pork',r'pork|lechon kawali'),('beef',r'beef|sirloin|ribeye|carabao'),('chicken',r'chicken|boneless'),
('frog',r'frog'),('shrimp',r'shrimp'),('mussel',r'mussel'),('squid',r'squid'),('oyster',r'oyster'),
('tilapia',r'tilapia'),('salmon',r'salmon'),('sardine_product',r'sardine'),('pompano',r'pompano'),
('smelt',r'smelt'),('salay_salay',r'salay-salay'),('egg',r'egg white|egg yolk|eggs?'),
('green_onion',r'green onion'),('onion',r'onion|shallot'),('garlic',r'garlic'),('ginger',r'ginger'),
('tomato',r'tomato'),('carrot',r'carrot'),('cabbage',r'cabbage'),('chayote',r'chayote|sayote'),
('bottle_gourd',r'upo'),('bitter_gourd',r'ampalaya'),('water_spinach',r'kangkong'),
('spinach',r'spinach'),('bamboo_shoot',r'labong'),('jute_leaf',r'saluyot'),('eggplant',r'eggplant'),
('string_beans',r'green beans|yard long beans'),('tofu',r'tofu'),('shiitake',r'shiitake'),
('broccoli',r'broccoli'),('bell_pepper',r'bell pepper'),('chili',r'chili|jalapeno'),
('bean_sprouts',r'bean sprouts'),('potato',r'potato'),('pechay',r'pechay'),('patola',r'patola'),
('peas',r'sweet peas'),('calamansi_juice',r'calamansi'),('lemon',r'lemon'),('bay_leaf',r'bay lea'),
('brown_sugar',r'brown sugar'),('sugar',r'sugar'),('salt_pepper',r'salt and.*pepper|salt.*pepper'),
('pepper',r'pepper'),('salt',r'salt'),('vinegar',r'vinegar'),('water',r'water'),('oil',r'oil')]
UNCERTAIN={'fish_sauce','oyster_sauce','worcestershire_sauce','chili_garlic_sauce','tomato_sauce',
'spaghetti_sauce','seasoning_mix','tamarind_mix','corned_beef','chicken_broth','shrimp_paste',
'fish_paste','breadcrumbs','salted_black_beans','quickmelt_cheese','dry_sherry','soft_drink',
'sardine_product','sotanghon'}
UNITS={'tablespoons':'tbsp','tablespoon':'tbsp','teaspoons':'tsp','teaspoon':'tsp','cups':'cup','cup':'cup',
'pounds':'lb','pound':'lb','ounces':'oz','ounce':'oz','pieces':'piece','piece':'piece',
'cloves':'clove','clove':'clove','heads':'head','head':'head','bunch':'bunch','thumb':'thumb',
'pinch':'pinch','stalks':'stalk','stalk':'stalk','grams':'g','gram':'g'}
def identify(line):
    for name,pattern in RULES:
        if re.search(pattern,line,re.I):return name
    return 'unresolved_'+re.sub('[^a-z]+','_',line.lower()).strip('_')
def quantity(line):
    # Ranges, parenthetical package weights and to-taste amounts remain unknown.
    if re.search(r'\d\s*(?:to|-)\s*\d|\([^)]*\d|to taste|optional',line,re.I):return None,'unspecified'
    match=re.match(r'^\s*(\d+\s+\d+/\d+|\d+/\d+|\d+(?:\.\d+)?)\s*([a-zA-Z]+)?',line)
    if not match:return None,'unspecified'
    number=sum(float(Fraction(x)) for x in match[1].split())
    token=(match[2] or '').lower()
    return number,UNITS.get(token,'piece')
def build():
    rows=list(csv.DictReader((ROOT/'data/raw/filtered_data.csv').open(encoding='utf-8-sig')))
    path=ROOT/'data/recipe_normalizations.json';data=json.loads(path.read_text())
    existing={m['source_row'] for m in data['records']}
    for n in range(1,54):
        if n in existing:continue
        r=rows[n-1];items=[];uncertain=False
        for line in r['full_ingredients'].splitlines():
            if not line.strip():continue
            name=identify(line);q,u=quantity(line)
            uncertain |= name in UNCERTAIN or name.startswith('unresolved_')
            items.append(dict(name=name,quantity=q,unit=u,source_line=line.strip()))
        # Any recipe with potential incomplete component identification is unavailable
        # to requests with declared allergies until reviewed, even if some are known.
        cat='breakfast' if n in [2,4,7,13,14,42,45,52] else ('dinner' if n%2 else 'lunch')
        protein=any(i['name'] in ['pork','beef','chicken','chicken_liver','egg','tofu','frog','shrimp','mussel','squid','oyster','tilapia','salmon','pompano','smelt','salay_salay','corned_beef','sardine_product'] for i in items)
        vegetable=any(i['name'] in ['carrot','cabbage','chayote','bottle_gourd','bitter_gourd','water_spinach','spinach','bamboo_shoot','jute_leaf','eggplant','string_beans','broccoli','pechay','patola','bean_sprouts','tomato'] for i in items)
        groups=(['protein'] if protein else [])+(['vegetable'] if vegetable else [])
        if any(i['name'] in ['miswa','sotanghon','spaghetti'] for i in items):groups.append('grain')
        price=80 if any(i['name'] in ['beef','shrimp','salmon','oyster'] for i in items) else (65 if protein else 45)
        data['records'].append(dict(source_row=n,id=f'ds{n:03}',category=cat,estimated_php_per_serving=price,
          batch_yield=int(r['servings']),groups=groups or ['protein'],batch_ingredients=items,
          conversion_notes=['Unspecified source quantities stay unknown, not zero or one.',
          'Category and price are project demonstration assignments, not supplied by dataset.',
          'Unreviewed compound components block all declared-allergy requests.' ],
          screening_unreviewed=True,price_basis='project demonstration estimate; not supplied by dataset',
          expected_name=r['recipe_name'],ingredient_text_sha256=hashlib.sha256(r['full_ingredients'].replace('\r\n','\n').encode()).hexdigest()))
    path.write_text(json.dumps(data,indent=2)+'\n')
    print('Normalized mappings:',len(data['records']))
if __name__=='__main__':build()
