:- module(budget, [plan_cost/3, within_budget/3]).
:- use_module(foods).
plan_cost(Ids, Servings, Total) :- maplist(meal_price,Ids,Prices), sum_list(Prices,PerServing), Total is PerServing*Servings.
% Meal IDs are unique across local and imported records. Avoid redundant lookup
% choicepoints for bound input IDs while preserving enumeration for variables.
meal_price(Id,Price) :- (ground(Id) -> once(meal(Id,_,_,_,Price,_,_,_)) ; meal(Id,_,_,_,Price,_,_,_)).
within_budget(Ids,Servings,Budget) :- plan_cost(Ids,Servings,Total), Total =< Budget.
