:- module(rules, [valid_options/1, eligible/3]).
:- use_module(foods).
:- use_module(allergens).

% opts(Budget, Servings, Allergens, Cuisine, FoodGroups, MaxMinutes).
valid_options(opts(Budget,Servings,Allergies,Cuisine,Groups,Max)) :-
    ground(opts(Budget,Servings,Allergies,Cuisine,Groups,Max)),
    number(Budget), Budget>0, integer(Servings), Servings>0,
    is_list(Allergies), maplist(supported_allergen,Allergies),
    memberchk(Cuisine,[any,filipino]), is_list(Groups),
    maplist(valid_group,Groups), (Max == any -> true ; integer(Max), Max>0).
valid_group(grain). valid_group(protein). valid_group(vegetable). valid_group(fruit). valid_group(starch).
eligible(Category, opts(_,_,Allergies,Cuisine,Groups,Max), Id) :-
    meal(Id,_,Category,MealCuisine,_,Minutes,_,MealGroups),
    (Cuisine == any -> true ; Cuisine == MealCuisine),
    (Max == any -> true ; Minutes =< Max),
    (Groups == [] -> true ; once((member(G,Groups), memberchk(G,MealGroups)))),
    screened(Id,Allergies).
