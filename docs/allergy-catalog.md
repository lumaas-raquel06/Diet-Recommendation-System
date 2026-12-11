# Specific-food allergy catalog

The prototype now has 51 food choices: 25 original curated entries and 26 source-checked additions from an actual downloaded Open Food Facts taxonomy snapshot. See [dataset-import.md](dataset-import.md) for source files, counts, licensing notes and the 141 downloaded recipes awaiting review. This is not medically verified allergy guidance.

## Source and provenance

Open Food Facts allergen taxonomy was inspected during development:
https://github.com/openfoodfacts/openfoodfacts-server/blob/main/taxonomies/allergens.txt

It supplies terminology for categories such as crustaceans, molluscs and nuts, and examples of food names. The selected subset, local-language search aliases and fish-species entries are project-maintained additions, not claimed to be verbatim imported or independently verified product records. No product labels, nutritional measurements or prices were imported. The actual downloaded taxonomy and generated source facts are documented in dataset-import.md. Source taxonomy categories are not evidence that every product is fully labeled.

## Updating

Edit `data/allergy_catalog.json`, then run `python scripts/generate_allergy_catalog.py`. This generates `backend/allergy_catalog.pl` and the marked catalog block in `frontend/src/database/repository.js`. Frontend choices, validation and backend supported IDs derive from that file. Review aliases as search aids, not automatic medical classification.

## Behavior

Users first answer Yes/No. Yes reveals a searchable field showing Food (Category), with Other allergies first when the search is empty. Selections remain specific IDs. Old broad selections (tree_nuts, fish, crustacean_shellfish) retain their meaning when reopening saved profiles; they are not silently converted to specific foods. Existing IDs eggs, peanuts, milk, soy, wheat and sesame remain compatible.

Rules match listed ingredient identities and existing component mappings (for example tofu to soy and soy sauce to soy/wheat). A specific shrimp selection does not become a crab selection. An unspecified `fish` recipe ingredient is excluded for specific fish selections because species information is unavailable; known fish species do not automatically exclude sibling species.

Existing recipes and ingredient coverage remain illustrative, not validated. Most new foods are not present in existing recipes. Catalog growth alone does not create new recipes, establish complete allergen coverage or make generated plans safe. Unknown free-text allergies still block generation. Cross-contact is not modeled. Full recipe dataset ingestion, sauce/seasoning verification and local price sourcing remain separate work.
