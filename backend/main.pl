:- module(diet_system, [recommend/3, grocery_list/3, explain_plan/3]).
:- use_module(rules).
:- use_module(meal_planner).
:- use_module(explanations).

% Explicit result distinguishes invalid requests from unsatisfied constraints.
% On backtracking, returns different matching plans.
recommend(Kind,Options,Result) :-
    ( \+ memberchk(Kind,[daily,weekly]) -> Result=error(invalid_plan_type)
    ; \+ valid_options(Options) -> Result=error(invalid_options)
    ; ( Kind == daily -> (daily_plan(Options,Plan) *-> Result=ok(Plan) ; Result=no_matching_plan)
      ; (weekly_plan(Options,Plan) *-> Result=ok(Plan) ; Result=no_matching_plan) ) ).
