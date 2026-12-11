# Phase 2: Prolog prototype

The backend is independently runnable in SWI-Prolog; no frontend or HTTP server is needed. All 60 food records and their recipe, allergen and price data are **unverified demonstration data**. Some entries deliberately share recipe templates and generic preparation steps; they are not distinct, validated recipes. Every record requires recipe, ingredient quantity, brand/component allergen and price verification before real-world use. No nutritional claims have been verified. Do not use this prototype to make health or allergy decisions. Cross-contact, substitutions and product labels are not represented.

`complete_recipe/1` means only that all currently listed ingredients and quantities are represented in this prototype. It does not establish that the recipe is actually complete or safe. Sauce components are simplified; soy sauce is modeled as containing soy and wheat, but real products vary. Unsupported allergens are rejected rather than silently ignored. There is no free-text allergy interpretation.

## Run

From the project root:

```powershell
swipl -q -s tests/prolog_tests.pl -g run_tests -t halt
swipl -s backend/main.pl
```

At the Prolog prompt:

```prolog
?- recommend(daily, opts(300, 1, [], any, [], any), Result).
Result = ok([b01, l01, d01, s01]) ;
...
?- recommend(daily, opts(1, 1, [], any, [], any), Result).
Result = no_matching_plan.
?- recommend(daily, opts(300, 1, [mustard], any, [], any), Result).
Result = error(invalid_options).
```

Options are `opts(TotalBudgetPHP, Servings, Allergens, Cuisine, PreferredGroups, MaxMinutes)`. Supported cuisines are `any` and `filipino`; maximum time can be `any`. A nonempty group list requires each meal to match at least one listed group. Supported groups are `grain`, `protein`, `vegetable`, `fruit`, and `starch`. Weekly budget is the total for seven days, not a per-day budget. Semicolon requests the next solution; `once/1` selects the first. `no_matching_plan` means all constraints remain in force.

The supported allergen atoms are `peanuts`, `tree_nuts`, `milk`, `eggs`, `fish`, `crustacean_shellfish`, `wheat`, `soy`, and `sesame`. Use an empty list for no declared allergies. Unknown allergens must be rejected until represented and reviewed.

`grocery_list([b01,b02],2,List)` adds matching ingredient quantities with the same unit; it does not convert units. It provides quantities only: ingredient-level costs have not been verified or allocated, so only whole-plan estimates are available. `explain_plan/3` returns the applied budget and preferences alongside the screening limitation.

## Test evidence

On SWI-Prolog 10.0.2, `swipl -q -s tests/prolog_tests.pl -g run_tests -t halt` passed all 20 tests. These cover dataset counts and unique IDs, listed-ingredient completeness, budget, exclusions including sauces, combined preferences, alternatives, invalid inputs, unknown ingredients, weekly generation, servings, grocery consolidation, and explanations. Tests verify the model's behavior, not real-world food safety or recipe correctness.

Facts and unification represent meals and ingredients. Rules use negation to exclude declared allergens, arithmetic for costs, list processing for grocery totals, recursion for weekly plans, and backtracking to enumerate alternatives. Weekly plans avoid reusing meal IDs, but different IDs can share a recipe template; meaningful culinary variety remains future work.

## Outstanding work

Replace the placeholder recipes with individually reviewed, complete recipes and meaningful steps; verify ingredient allergen information including all sauce components; validate or clearly source price estimates; add item-level expense data, meal image references and full per-meal explanations. The HTTP API is documented in [Phase 3](phase-3-api.md); mobile integration remains future work. Constrain search or add pagination for larger future datasets. The demonstration data must not be represented as medically reliable.
