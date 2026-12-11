# Food data verification status

All 60 records in `backend/foods.pl` and all recipe templates in `backend/ingredients.pl` remain **unverified demonstration data**. No automated test or price-monitoring page verifies these recipes, quantities, allergens, prices, food groups, or cooking steps. Several meal IDs reuse the same template, some recipe names and ingredient lists require reconciliation, and preparation instructions are generic placeholders. Do not represent any of these records as allergy-safe or suitable for medical decisions.

For each meal ID, a reviewer should record the recipe source and date; confirm every ingredient and quantity including sauces and seasonings; review real product labels and cross-contact information; document the allergen evidence and remaining uncertainty; check cooking steps; and independently calculate a dated, location-specific cost per serving. Keep a reviewer's name and review date with the evidence. If evidence is missing, retain the unverified status. Seek qualified nutrition and allergy review before using records beyond demonstration.

Potential starting references (not verification of the current dataset):

* [Department of Agriculture price monitoring](https://www.da.gov.ph/price-monitoring/) publishes price reports for specified markets and dates. Prices vary by location, date and product; they are not automatically the cost of a prepared meal.
* [DOST-FNRI Philippine Food Composition Tables](https://i.fnri.dost.gov.ph/fct/library) contain food-composition information. Check the exact ingredient, preparation and serving basis before drawing conclusions.
* [Philippine FDA prepackaged-food labeling user manual](https://www.fda.gov.ph/wp-content/uploads/2022/04/CFRR-User-Manual-for-the-Modified-E-portal-V2.pdf) references allergen information where applicable. Review the actual brand and label; ingredients and cross-contact can vary.

No individual record has been upgraded to verified status by this change.
