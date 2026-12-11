:- begin_tests(diet_system).
:- use_module('../backend/main').
:- use_module('../backend/foods').
:- use_module('../backend/ingredients').
:- use_module('../backend/allergens').
:- use_module('../backend/budget').
:- use_module('../backend/rules').
:- use_module('../backend/meal_planner').

options(opts(300,1,[],any,[],any)).
test(dataset_counts) :- forall(member(C,[breakfast,lunch,dinner,snack]),(findall(I,meal(I,_,C,_,_,_,_,_),Ids),length(Ids,N),N>=22)).
test(unique_ids) :- findall(I,meal(I,_,_,_,_,_,_,_),Ids),sort(Ids,Unique),length(Ids,N),length(Unique,N).
test(all_recipes_complete) :- forall(meal(_,_,_,_,_,_,Key,_),complete_recipe(Key)).
test(successful_budget) :- options(O),once(recommend(daily,O,ok(Ids))),plan_cost(Ids,1,Cost),Cost=<300,length(Ids,4).
test(allergy_exclusion) :- once(recommend(daily,opts(400,1,[eggs,fish,soy,wheat],any,[],any),ok(Ids))),forall(member(I,Ids),screened(I,[eggs,fish,soy,wheat])).
test(sauce_allergen, [fail]) :- screened(l05,[wheat]).
test(combined_constraints) :- once(recommend(daily,opts(400,2,[eggs,fish],filipino,[grain,fruit],30),ok(Ids))),forall(member(I,Ids),eligible(_,opts(400,2,[eggs,fish],filipino,[grain,fruit],30),I)),plan_cost(Ids,2,C),C=<400.
test(alternatives, [nondet]) :- options(O),findnsols(2,P,recommend(daily,O,ok(P)),[A,B]),A\=B.
test(varied_daily_respects_constraints) :- O=opts(300,1,[eggs,fish,soy,wheat],filipino,[],any), varied_daily_plan(O,[],Ids), plan_cost(Ids,1,Cost), Cost=<300, forall(member(Id,Ids),screened(Id,[eggs,fish,soy,wheat])).
test(varied_daily_prefers_distinct_recipes) :- forall(between(1,20,_),(varied_daily_plan(opts(600,1,[],filipino,[],any),[],Ids),findall(Key,(member(Id,Ids),meal(Id,_,_,_,_,_,Key,_)),Keys),sort(Keys,Unique),length(Unique,4))).
test(varied_alternative_different_recipes) :- options(O),varied_daily_plan(O,[],First),varied_daily_plan(O,First,Second),First\=Second,forall((member(A,First),member(B,Second)),(meal(A,_,_,_,_,_,KA,_),meal(B,_,_,_,_,_,KB,_),KA\=KB)),plan_cost(Second,1,C),C=<300.
test(varied_insufficient_budget, [fail]) :- varied_daily_plan(opts(1,1,[],any,[],any),[],_).
test(insufficient_budget) :- recommend(daily,opts(1,1,[],any,[],any),no_matching_plan).
test(invalid_budget) :- recommend(daily,opts(0,1,[],any,[],any),error(invalid_options)).
test(unsupported_allergen) :- recommend(daily,opts(300,1,[unknown_food],any,[],any),error(invalid_options)).
test(incomplete_information, [fail]) :- complete_recipe(unknown_recipe).
test(incomplete_ingredient, [fail]) :- complete_ingredients([i(rice,80,g),i(unknown_sauce,10,ml)]).
test(unsupported_screening, [fail]) :- screened(b01,[unknown_food]).
test(weekly) :- once(recommend(weekly,opts(2500,1,[],any,[],any),ok(Days))),length(Days,7),append(Days,Ids),sort(Ids,Unique),length(Unique,28),plan_cost(Ids,1,C),C=<2500.
test(weekly_insufficient) :- recommend(weekly,opts(10,1,[],any,[],any),no_matching_plan).
test(servings) :- plan_cost([b01,s01],3,225).
test(grocery_consolidation) :- grocery_list([b01,b02],2,List),memberchk(item(rice,320,g),List),memberchk(item(chicken,400,g),List).
test(grocery_unknown_id, [fail]) :- grocery_list([b01,missing],1,_).
test(explanation) :- options(O),once(recommend(daily,O,ok(Ids))),explain_plan(Ids,O,explanation(C,300,1,[],any,[],any,_)),plan_cost(Ids,1,C).
test(specific_food_options) :- valid_options(opts(300,1,[shrimp,crab,cashew,tilapia],any,[],any)).
test(specific_fish_unknown_species, [fail]) :- screened(l06,[tilapia]).
test(specific_fish_allows_chicken) :- screened(l01,[tilapia]).
test(specific_food_not_whole_category) :- once(allergens:listed_allergen(shrimp,shrimp)), \+ allergens:listed_allergen(shrimp,crab).
test(specific_food_retains_legacy_group) :- allergens:listed_allergen(cashew,tree_nuts).
test(specific_allergy_plan) :- once(recommend(daily,opts(400,1,[tilapia,eggs,shrimp],any,[],any),ok(Ids))), forall(member(Id,Ids),screened(Id,[tilapia,eggs,shrimp])).
test(fish_species_not_siblings) :- \+ allergens:conflicts(tilapia,[salmon,fish]).
test(imported_banana_exclusion, [fail]) :- screened(s01,[banana]).
test(imported_chicken_exclusion, [fail]) :- screened(l01,[chicken]).
test(imported_banana_allows_other_food) :- screened(s02,[banana]).
test(imported_allergy_recommendation) :- once(recommend(daily,opts(400,1,[chicken,banana],any,[],any),ok(Ids))), forall(member(Id,Ids),screened(Id,[chicken,banana])).
test(imported_mustard_supported) :- valid_options(opts(400,1,[mustard,celery,lupin],any,[],any)).
test(vegetable_daily_two_servings) :- O=opts(350,2,[peanuts],filipino,[vegetable],any),varied_daily_plan(O,[],Ids),plan_cost(Ids,2,C),C=<350,forall(member(Id,Ids),eligible(_,O,Id)),grocery_list(Ids,2,[_|_]).
test(vegetable_week_has_snack_variety) :- O=opts(2500,1,[peanuts],filipino,[vegetable],any),once(weekly_plan(O,Days)),length(Days,7),append(Days,Ids),sort(Ids,U),length(U,28).
test(original_budget_still_enforced) :- recommend(daily,opts(150,2,[peanuts],filipino,[vegetable],any),no_matching_plan).
test(vegetable_snacks_have_distinct_recipes) :- findall(Key,(eligible(snack,opts(350,2,[peanuts],filipino,[vegetable],any),Id),meal(Id,_,_,_,_,_,Key,_)),Keys),sort(Keys,U),length(U,7).
test(new_egg_allergy, [fail]) :- screened(l20,[eggs]).
test(new_soy_allergy, [fail]) :- screened(d18,[soy]).
test(new_chicken_allergy, [fail]) :- screened(l19,[chicken]).
test(tight_weekly_budget_finishes) :- O=opts(1000,1,[],filipino,[],any),call_with_time_limit(2,once(recommend(weekly,O,ok(Days)))),length(Days,7),append(Days,Ids),sort(Ids,U),length(U,28),plan_cost(Ids,1,Cost),Cost=<1000,forall(member(Id,Ids),eligible(_,O,Id)).
test(tight_weekly_alternatives) :- O=opts(1000,1,[],filipino,[],any),call_with_time_limit(2,findnsols(2,P,recommend(weekly,O,ok(P)),[A,B])),A\=B.
test(weekly_below_minimum_finishes) :- call_with_time_limit(2,recommend(weekly,opts(10,1,[],filipino,[],any),no_matching_plan)).
test(dataset_recipes_loaded) :- findall(Id,dataset_foods:dataset_meal(Id,_,_,_,_,_,_,_),Ids),length(Ids,62),findall(Id,meal(Id,_,_,_,_,_,_,_),All),length(All,150).
test(dataset_egg_exclusion, [fail]) :- screened(ds079,[eggs]).
test(dataset_soy_exclusion, [fail]) :- screened(ds052,[soy]).
test(dataset_wheat_exclusion, [fail]) :- screened(ds052,[wheat]).
test(dataset_specific_fish_exclusion, [fail]) :- screened(ds046,[milkfish]).
test(dataset_specific_fish_not_sibling) :- screened(ds046,[tilapia]).
test(dataset_dairy_exclusion, [fail]) :- screened(ds125,[milk]).
test(coconut_milk_not_dairy) :- screened(ds101,[milk]).
test(dataset_pork_exclusion, [fail]) :- screened(ds082,[pork]).
test(dataset_grocery_scaling) :- grocery_list([ds046],4,Items),memberchk(item(milkfish,1.0,piece),Items),memberchk(item(vinegar,0.5,cup),Items).
test(dataset_eligible) :- eligible(breakfast,opts(300,1,[],filipino,[vegetable],15),ds079).
test(imported_mussel_exclusion, [fail]) :- screened(ds083,[mussel]).
test(imported_cheese_exclusion, [fail]) :- screened(ds083,[milk]).
test(imported_macaroon_egg_exclusion, [fail]) :- screened(ds128,[eggs]).
test(imported_macaroon_milk_exclusion, [fail]) :- screened(ds128,[milk]).
test(imported_macaroon_grocery) :- grocery_list([ds128],24,Items),memberchk(item(egg,Q,piece),Items),abs(Q-4)<0.000001.
test(expanded_record_no_allergy) :- screened(ds001,[]),eligible(dinner,opts(400,1,[],filipino,[],any),ds001).
test(unreviewed_components_rejected_for_allergy, [fail]) :- screened(ds001,[peanuts]).
test(source_unknown_quantity_preserved) :- recipe(recipe_ds013,Items),memberchk(i(oil,unknown,unspecified),Items).
test(unknown_grocery_quantity) :- grocery_list([ds013],1,Items),memberchk(item(oil,unknown,unspecified),Items).
test(expanded_unique_recipes) :- findall(Key,dataset_foods:dataset_meal(_,_,_,_,_,_,Key,_),Keys),sort(Keys,U),length(U,62).
test(all_new_records_screen_without_declared_allergy) :- forall(dataset_foods:dataset_meal(Id,_,_,_,_,_,_,_),screened(Id,[])).
test(all_unreviewed_records_excluded_for_declared_allergy) :- forall(dataset_foods:dataset_screening_unreviewed(Key),(dataset_foods:dataset_meal(Id,_,_,_,_,_,Key,_),\+screened(Id,[peanuts]))).
test(unknown_quantity_never_numeric) :- forall((dataset_foods:dataset_recipe(_,Items),member(i(_,unknown,U),Items)),U==unspecified).
test(expanded_dataset_meal_in_actual_plan) :- O=opts(500,1,[],filipino,[],any),call_with_time_limit(2,once(daily_plan(O,[ds014,L,D,S]))),plan_cost([ds014,L,D,S],1,C),C=<500.
:- end_tests(diet_system).

