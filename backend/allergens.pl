:- module(allergens, [supported_allergen/1, screened/2, meal_allergens/2]).
:- use_module(foods).
:- use_module(ingredients).
:- use_module(allergy_catalog).
:- use_module(off_allergens).
:- use_module(dataset_foods, [dataset_screening_unreviewed/1]).
% Keep old broad selections valid; new choices use specific food IDs.
supported_allergen(Id) :- allergy_food(Id,_).
supported_allergen(tree_nuts).
supported_allergen(fish).
supported_allergen(crustacean_shellfish).

% Specific ingredient identities do not imply allergy to sibling foods.
listed_allergen(Name, A) :- ingredient_allergen(Name,A).
listed_allergen(Name, A) :- source_identity(Name,A).
listed_allergen(Name, Name) :- allergy_food(Name,_).
listed_allergen(Name, Group) :- allergy_food(Name,Group), Name \= Group.

meal_allergens(Id, Allergens) :- meal(Id,_,_,_,_,_,Key,_), recipe(Key,Items), findall(A,(member(i(N,_,_),Items),listed_allergen(N,A)),As), sort(As,Allergens).
screened(Id, Declared) :- is_list(Declared), maplist(supported_allergen,Declared), meal(Id,_,_,_,_,_,Key,_), complete_recipe(Key), (Declared==[] -> true ; \+ dataset_screening_unreviewed(Key)), meal_allergens(Id,Found), \+ (member(A,Declared),conflicts(A,Found)), \+ unspecified_fish_conflict(Key,Declared).

conflicts(A,Found) :- memberchk(A,Found).
% An unspecified fish ingredient cannot be cleared for a specific fish allergy.
% This is incomplete ingredient detail, not a claim of sibling cross-reactivity.
unspecified_fish_conflict(Key,Declared) :- recipe(Key,Items), member(i(Name,_,_),Items), (Name==fish ; ingredient_allergen(Name,fish)), member(A,Declared), allergy_food(A,fish).
