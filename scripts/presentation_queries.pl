% Run from project root: swipl -q -s scripts/presentation_queries.pl -g run_presentation -t halt
:- use_module('../backend/main').
:- use_module('../backend/foods').
:- use_module('../backend/ingredients').
:- use_module('../backend/allergens').
:- use_module('../backend/budget').
:- use_module('../backend/rules').
:- use_module(library(solution_sequences)).

show(Label,Goal) :- format('~n=== ~w ===~n',[Label]), (once(Goal) -> true ; writeln(false)).
run_presentation :-
 show('Q1: meal facts',(foods:meal(b01,Name,Category,Cuisine,Price,Minutes,Recipe,Groups),writeln(meal(b01,Name,Category,Cuisine,Price,Minutes,Recipe,Groups)))),
 show('Q2: count active meals',(findall(I,foods:meal(I,_,_,_,_,_,_,_),Is),length(Is,N),writeln(count(N)))),
 show('Q3: sauce allergens',(allergens:meal_allergens(l05,As),writeln(allergens(As)))),
 show('Q4: wheat allergy rejects adobo',(allergens:screened(l05,[wheat]),writeln(true))),
 show('Q5: modeled screening passes tinola',(allergens:screened(l01,[wheat]),writeln(true))),
 show('Q6: daily recommendation',(once(recommend(daily,opts(300,1,[wheat],filipino,[],any),ok(Plan))),writeln(plan(Plan)),findall(C-Na-P,(member(Id,Plan),foods:meal(Id,Na,C,_,P,_,_,_)),Meals),writeln(meals(Meals)),budget:plan_cost(Plan,1,Cost),Remaining is 300-Cost,writeln(cost(Cost)),writeln(remaining(Remaining)))),
 show('Q7: servings arithmetic',(budget:plan_cost([b01,l01,d02,s01],1,C1),budget:plan_cost([b01,l01,d02,s01],2,C2),writeln(cost_one(C1)),writeln(cost_two(C2)))),
 show('Q8: alternative plans',(findnsols(2,P,recommend(daily,opts(300,1,[wheat],filipino,[],any),ok(P)),Plans),writeln(Plans))),
 show('Q9: valid but insufficient budget',(once(recommend(daily,opts(1,1,[wheat],filipino,[],any),R)),writeln(R))),
 show('Q10: invalid budget',(recommend(daily,opts(0,1,[wheat],filipino,[],any),R0),writeln(R0))),
 show('Q11: weekly plan',(once(recommend(weekly,opts(2500,1,[wheat],filipino,[],any),ok(Days))),length(Days,DayCount),append(Days,Ids),sort(Ids,U),length(U,Unique),budget:plan_cost(Ids,1,Total),writeln(day_count(DayCount)),writeln(unique_meals(Unique)),writeln(cost(Total)))),
 show('Q12: grocery consolidation',(grocery_list([b01,b02],2,List),writeln(List))),
 show('Q13: explain selected plan',(explain_plan([b01,l01,d02,s01],opts(300,1,[wheat],filipino,[],any),E),writeln(E))).
