# Dataset download and import

Actual external source files are stored in `data/raw`, not just links or manually invented records.

## Sources and attribution

- Open Food Facts contributors: https://github.com/openfoodfacts/openfoodfacts-server/blob/main/taxonomies/allergens.txt . Original snapshot is `data/raw/off-allergens.txt`. The repository license and README are preserved as `off-LICENSE.txt` (AGPL-3.0 text) and `off-README.md`; retain these source notices. This is the taxonomy file, not the millions-row product database. Do not describe the imported term groups as medically exhaustive or as automatic ingredient equivalences.
- joackimagno, Filtered Filipino Recipes: https://huggingface.co/datasets/joackimagno/filtered-filipino-recipes . Original file is `data/raw/filtered_data.csv`; repository file listing and API metadata are saved beside it. Metadata revision: b74802ba1cca1a65b7c82c931e1ab249ba3fa39a. No README or license declaration was present in the downloaded listing/metadata. Original recipe URLs remain in each row. Do not assume the data is openly licensed merely because it can be downloaded.

## Results

- 27 English taxonomy records, including the non-food `none` record, with 149 terms imported into `backend/off_allergens.pl`. These are source classifications/aliases, not 149 distinct supported allergies. The file deliberately does not equate lactose with milk allergy or gluten with wheat allergy.
- 26 source-checked, specifically named foods added to the previous 25-choice project catalog: total **51 choices**. Existing manually curated entries remain distinguishable; new entries contain source URL, exact source term and original source category in `data/allergy_catalog.json`. New display groupings are project metadata where the source only names the food.
- Explicit identity facts feed `listed_allergen/2` in the real screening path. For example a banana allergy now excludes existing banana recipes, and chicken excludes existing chicken recipes. A food not present in the modeled recipes will not create new recommendations by itself. No automatic text-to-allergen equivalences are inferred from the full source alias list.
- All **141 recipe rows** are parsed to staging and factual Prolog metadata. A **62-recipe factual subset** is now active alongside the existing 88 demonstration meals (150 total); **79 remain pending**. Source instructions/descriptions are not copied into active facts. Prices for these 62 are separately recorded project demonstration estimates, not dataset or verified market prices. See [food-dataset-conversion.md](food-dataset-conversion.md) for exact scope, source units, assumptions and limitations.

`data/imported/manifest.json` records counts and SHA-256 hashes of raw source files. The source snapshots make offline reproduction possible even if remote main branches change.

## Reproduce offline

```powershell
python scripts/import_datasets.py
python scripts/generate_allergy_catalog.py
```

To deliberately refresh the remote snapshots first, run `python scripts/download_datasets.py`, review changes and source terms, then import. Snapshot refresh and activation are separate steps.

Backend/API and frontend validation share the generated supported IDs. Legacy broad selections keep their meaning. Unknown free text still blocks generation. The catalog is a prototype; source data is not a guarantee of recipe completeness or absence of cross-contact.

The latest 52 activated records have unresolved component-screening flags and are available only for requests without declared allergies; see food-dataset-conversion.md. Unknown quantities remain explicit.
