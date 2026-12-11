:- module(meal_planner, [daily_plan/2, weekly_plan/2, varied_daily_plan/3, grocery_list/3]).
:- use_module(foods).
:- use_module(ingredients).
:- use_module(rules).
:- use_module(budget).
:- use_module(library(pairs)).
:- use_module(library(random)).

daily_plan(Options,Ids) :- valid_options(Options), day(Options,[],Ids), Options=opts(Budget,Servings,_,_,_,_), within_budget(Ids,Servings,Budget).
day(Options,Used,[B,L,D,S]) :-
    eligible(breakfast,Options,B), \+ memberchk(B,Used),
    partial_cost_ok([B],Options),
    eligible(lunch,Options,L), \+ memberchk(L,Used),
    partial_cost_ok([B,L],Options),
    eligible(dinner,Options,D), \+ memberchk(D,Used),
    partial_cost_ok([B,L,D],Options),
    eligible(snack,Options,S), \+ memberchk(S,Used).
partial_cost_ok(Ids,opts(Budget,Servings,_,_,_,_)) :- within_budget(Ids,Servings,Budget).

% Randomize candidate order, but keep all constraint checks in Prolog.
% When Previous is supplied, prefer plans with no repeated recipe templates.
varied_daily_plan(Options,Previous,Plan) :-
    valid_options(Options), is_list(Previous),
    maplist(random_candidates(Options),[breakfast,lunch,dinner,snack],Lists),
    ( Previous == [] ->
        (once((candidate_day(Lists,Options,Plan),unique_recipes(Plan))) -> true
        ; once(candidate_day(Lists,Options,Plan)))
    ; once((candidate_day(Lists,Options,Plan),unique_recipes(Plan),distinct_recipes(Previous,Plan))) -> true
    ; once((candidate_day(Lists,Options,Plan),unique_recipes(Plan),Plan \= Previous)) -> true
    ; once((candidate_day(Lists,Options,Plan),Plan \= Previous)) ).
random_candidates(Options,Category,Shuffled) :- findall(Id,eligible(Category,Options,Id),Ids), random_permutation(Ids,Shuffled).
candidate_day([Bs,Ls,Ds,Ss],Options,[B,L,D,S]) :-
    member(B,Bs),partial_cost_ok([B],Options),member(L,Ls),partial_cost_ok([B,L],Options),
    member(D,Ds),partial_cost_ok([B,L,D],Options),member(S,Ss),
    Options=opts(Budget,Servings,_,_,_,_),within_budget([B,L,D,S],Servings,Budget).
distinct_recipes(Previous,Plan) :-
    findall(Key,(member(Id,Previous),meal(Id,_,_,_,_,_,Key,_)),OldKeys),
    forall(member(Id,Plan),(meal(Id,_,_,_,_,_,Key,_),\+ memberchk(Key,OldKeys))).
unique_recipes(Plan) :- maplist(recipe_key,Plan,Keys), sort(Keys,Unique), length(Keys,N), length(Unique,N).
recipe_key(Id,Key) :- meal(Id,_,_,_,_,_,Key,_).

weekly_plan(Options,Days) :- valid_options(Options), Options=opts(Budget,Servings,_,_,_,_), week(7,Options,[],Budget,Servings,Days).
week(0,_,_,_,_,[]).
week(N,Options,Used,Remaining,Servings,[Day|Days]) :- N>0,
    minimum_remaining(N,Options,Used,Servings,Min), Min=<Remaining,
    weekly_day(Options,Used,Day), plan_cost(Day,Servings,Cost), Cost=<Remaining,
    Left is Remaining-Cost, append(Day,Used,NextUsed), N1 is N-1,
    week(N1,Options,NextUsed,Left,Servings,Days).

% Explore inexpensive candidates first instead of exhausting expensive prefixes.
% Backtracking still enumerates other plans; constraints and ID uniqueness remain.
weekly_day(Options,Used,[B,L,D,S]) :-
    maplist(ordered_candidates(Options,Used),[breakfast,lunch,dinner,snack],[Bs,Ls,Ds,Ss]),
    member(B,Bs), member(L,Ls), member(D,Ds), member(S,Ss).
ordered_candidates(Options,Used,Category,Ids) :-
    findall(Price-Id,(eligible(Category,Options,Id),\+ memberchk(Id,Used),
                     meal(Id,_,_,_,Price,_,_,_)),Pairs),
    keysort(Pairs,Sorted), pairs_values(Sorted,Ids).
minimum_remaining(N,Options,Used,Servings,Total) :-
    findall(Sum,(member(Category,[breakfast,lunch,dinner,snack]),
        findall(P,(eligible(Category,Options,Id),\+ memberchk(Id,Used),meal(Id,_,_,_,P,_,_,_)),Prices),
        msort(Prices,Sorted), length(Cheapest,N), append(Cheapest,_,Sorted), sum_list(Cheapest,Sum)),Sums),
    length(Sums,4), sum_list(Sums,PerServing), Total is PerServing*Servings.

% Consolidate only matching names and units; costs remain plan-level estimates.
grocery_list(Ids,Servings,List) :- is_list(Ids), maplist(known_meal,Ids), integer(Servings), Servings>0,
    findall((Name-Unit)-Scaled,(member(Id,Ids),meal(Id,_,_,_,_,_,Key,_),recipe(Key,Items),member(i(Name,Q,Unit),Items),scale_quantity(Q,Servings,Scaled)),Pairs),
    keysort(Pairs,Sorted), group_pairs_by_key(Sorted,Grouped), maplist(total_item,Grouped,List).
scale_quantity(unknown,_,unknown) :- !.
scale_quantity(Q,Servings,Scaled) :- Scaled is Q*Servings.
total_item((Name-Unit)-Amounts, item(Name,Total,Unit)) :- (memberchk(unknown,Amounts) -> Total=unknown ; sum_list(Amounts,Total)).
known_meal(Id) :- ground(Id), meal(Id,_,_,_,_,_,_,_).
