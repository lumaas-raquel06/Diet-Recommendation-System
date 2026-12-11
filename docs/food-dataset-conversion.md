# Food dataset conversion

## Active scope

`scripts/convert_food_dataset.py` reads the actual 141-row `data/raw/filtered_data.csv` and writes `backend/dataset_foods.pl`. All 141 rows have factual source metadata (row number, title, time, yield, source URL). Eight explicitly mapped factual records also have active `dataset_meal/8`, `dataset_recipe/2`, `dataset_ingredient/1` and `dataset_origin/4` facts. No original recipe instructions or descriptions are copied into the active backend.

Active IDs: ds046 Paksiw na Bangus; ds079 Basic Tortang Talong; ds082 Upo Guisado; ds095 Tulapho; ds101 Ginataang Mais at Monggo; ds125 Avocado Shake; ds129 Mango Shake; ds133 Inday Inday rice cake. Existing 88 meals remain, for **96 active meal records**. The other **133 dataset records remain pending**, particularly records with unspecified quantities, unclear yields, prepared subrecipes and incompletely identified sauces/seasonings. This is not a claim to have activated the entire dataset.

## Source, estimates and assumptions

Source: joackimagno/filtered-filipino-recipes on Hugging Face. Original source URLs are preserved when supplied; otherwise the dataset URL and row identify the record. The source metadata does not declare a dataset license. This conversion uses normalized factual fields; retaining attribution does not establish permission to republish source recipe prose or photos.

`data/recipe_normalizations.json` contains explicit per-batch ingredient quantities, source-unit names, yield, category/group assignments, original-name and ingredient-text hash checks, conversion notes and a separately tagged per-serving PHP project estimate. The CSV provides no prices. These estimates are unverified demonstration values, not current Philippine market prices. Ingredient quantities and groups are not nutritional validation. The converter stops if a mapped row's source name or ingredient text changes rather than silently applying stale mappings.

Per-serving quantities are batch quantities divided by batch yield. Cups, tablespoons, teaspoons, ounces, pounds, cloves, thumbs and pieces are preserved as separate units; no unsupported conversions to grams are guessed. Source ds133 says 11/2 cups; its explicit mapping interprets that as 1 1/2 cups. For ds046, 4 garlic is explicitly mapped to 4 cloves. Each cake piece or shake glass is one serving where the source yield uses that unit; neither a drink nor a rice cake is claimed to be a complete nutritional meal. Dataset ds129's stated yield and unusually large fruit quantities are retained, not silently corrected.

Cooking oil in these demonstration adaptations is modeled as plain canola oil. Coconut milk is modeled as pure coconut milk, not dairy. Real brands, substitutes and component allergens remain unverified. Soy sauce retains soy/wheat mapping; egg, milkfish, milk and pork use existing specific screening facts. Specific milkfish is not treated as tilapia; broad legacy fish exclusions still work. This supports the prototype's constraints, not medically reliable allergy decisions.

Generic project preparation guidance remains in use. All 8 have independently generated illustrative photos, not scraped dataset images. API meal details expose `recipe_source_url`, `dataset_row`, and `cost_basis` for these records. Users see that costs are project estimates.

## Reproduce

```powershell
python scripts/convert_food_dataset.py
```

Or `python scripts/import_datasets.py` rebuilds source staging and automatically reapplies this factual subset. The food conversion report records 141 metadata rows, 8 active and 133 pending. The shared manifest/staging are updated accordingly. To add a record, inspect its full ingredient text and component coverage, add an explicit mapping with evidence/assumptions and estimate provenance, regenerate, then run backend/API checks. No record is activated merely because it has a name.

## Subsequent activation

Two more source records (83 Baked Tahong and 128 Coconut Macaroons) are normalized and active: 10 imported meals, 98 total, 131 pending. Explicit cheddar selection, plain canola oil adaptation and per-piece snack yield are recorded in normalization notes. Butter, cheddar and condensed milk map to milk; mussel and egg exclusions remain enforced. Generated photos are illustrative. Prices remain project estimates. Earlier eight-record counts above describe the initial batch.

## Expansion to 150 active meals

Current authoritative counts: **88 local demonstration meals + 62 dataset-derived meals = 150 active records**. Of the 141 source recipes, 79 remain pending. The next 52 records are dataset rows 1?53 excluding row 46, which was already active. They use unique ds IDs and recipe keys, not duplicated local IDs.

`expand_food_normalizations.py` creates explicit normalization records with source name and ingredient-text hashes, original ingredient line evidence, category/group assignments and separately labeled project PHP estimates. It recognizes source quantities where unambiguous and leaves missing, range and package quantities as `unknown`/`unspecified`; these are not fabricated numeric defaults. Per-serving known quantities are divided by source yield. Grocery consolidation preserves unknown amounts and JSON exposes these as null; screens show ?quantity unspecified.? Known and unspecified units remain separate.

All 52 new records deliberately have `screening_unreviewed=true` pending a detailed component review. They are available in Food Library and recommendations with **no declared allergies**, but are excluded for **any declared allergy**. This avoids interpreting missing sauce or seasoning components as absence of an allergen. The previous 98 meals retain their existing modeled screening. Increasing catalog size does not guarantee a matching plan for every budget, preference or allergy combination. No nutritional adequacy is inferred from food groups.

12 generated dish-family images cover the 52 new records. They are representative illustrations shared by related dishes, not exact source photographs or evidence of recipe components. The mapping is recorded in `data/imported/meal_image_families.json`. All 150 IDs have bundled image mappings.

The import remains a factual prototype: source recipe prose is not republished into active Prolog recipes, source/license limitations remain, prices are unverified project estimates, generic preparation steps remain, and food safety/cross-contact are not established. The generator preserves unresolved review flags instead of clearing them when only a source ingredient name was parsed.

Offline rebuild:

```powershell
python scripts/expand_food_normalizations.py
python scripts/import_datasets.py
python scripts/generate_allergy_catalog.py
```

The earlier batch counts describe history only; `data/imported/food_conversion_report.json` and `manifest.json` contain current counts.

Verification queries in SWI-Prolog after consulting `backend/main.pl`:

```prolog
findall(Id, foods:meal(Id,_,_,_,_,_,_,_), Ids), length(Ids, Count).
% Count = 150.
allergens:screened(ds001, []).
% true (no declared allergy; source component review is still pending).
allergens:screened(ds001, [peanuts]).
% false (conservative unresolved-component exclusion).
meal_planner:grocery_list([ds013], 1, Items).
% Includes item(oil, unknown, unspecified), not an invented oil amount.
```
