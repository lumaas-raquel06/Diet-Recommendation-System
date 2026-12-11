:- module(explanations, [explain_plan/3]).
:- use_module(budget).
explain_plan(Ids,opts(Budget,Servings,Allergies,Cuisine,Groups,Max),explanation(Cost,Budget,Servings,Allergies,Cuisine,Groups,Max,Notice)) :-
    plan_cost(Ids,Servings,Cost),
    Notice = 'Demonstration ingredient screening cannot guarantee absence of cross-contact; recipes and prices require verification.'.
