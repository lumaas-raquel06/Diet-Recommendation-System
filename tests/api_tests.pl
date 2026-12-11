:- begin_tests(api, [setup(start_test_server), cleanup(stop_test_server)]).
:- use_module('../backend/server').
:- use_module(library(http/http_open)).
:- use_module(library(http/http_client)).
:- use_module(library(http/json)).
:- dynamic test_port/1.

start_test_server :- start_server(Port), assertz(test_port(Port)).
stop_test_server :- retract(test_port(Port)), stop_server(Port).
request(Path,Options,Status,Dict) :- test_port(Port),format(atom(URL),'http://127.0.0.1:~w~w',[Port,Path]),
    setup_call_cleanup(http_open(URL,Stream,[status_code(Status)|Options]),json_read_dict(Stream,Dict),close(Stream)).
post(Path,Body,Status,Dict) :- request(Path,[post(json(Body))],Status,Dict).
opts(_{budget:300,servings:1,allergies:[],cuisine:any,groups:[],max_minutes:any}).

test(health) :- request('/api/health',[],200,D), D.status == "ok".
test(meal_list) :- request('/api/meals?category=snack',[],200,D), length(D.meals,27).
test(bad_category) :- request('/api/meals?category=invalid',[],400,D), D.error.code == "invalid_category".
test(meal_detail) :- request('/api/meal?id=b01',[],200,D), D.meal.id == "b01", D.meal.verification_required == true.
test(dataset_meal_detail) :- request('/api/meal?id=ds046',[],200,D),D.meal.dataset_row=:=46,D.meal.verification_required==true,D.meal.cost_per_serving_php=:=65.
test(dataset_grocery_endpoint) :- post('/api/grocery',_{meal_ids:[ds079],servings:2},200,D),D.estimated_meal_total_php=:=70.
test(expanded_count) :- request('/api/meals',[],200,D),length(D.meals,150).
test(unknown_quantity_json) :- request('/api/meal?id=ds013',[],200,D),member(I,D.meal.ingredients),I.name=="oil",I.quantity==null.
test(unreviewed_screening_marker) :- request('/api/meal?id=ds001',[],200,D),D.meal.ingredient_screening_complete==false.
test(unknown_quantity_grocery_json) :- post('/api/grocery',_{meal_ids:[ds013],servings:1},200,D),member(I,D.items),I.name=="oil",I.quantity==null.
test(missing_meal) :- request('/api/meal?id=missing',[],404,D), D.error.code == "meal_not_found".
test(missing_parameter) :- request('/api/meal',[],400,D), D.error.code == "missing_parameter".
test(daily_plan) :- opts(O),post('/api/plans/daily',O,200,D),D.status == "ok",D.estimated_cost_php=<300,D.days=[Day],length(Day,4).
test(daily_plan_uses_previous) :- opts(O),put_dict(previous_ids,O,[b01,l01,d02,s01],B),post('/api/plans/daily',B,200,D),D.status == "ok",D.days=[Meals],maplist(meal_id,Meals,Ids),Ids \= [b01,l01,d02,s01],D.estimated_cost_php=<300.
test(daily_plan_rejects_unknown_previous) :- opts(O),put_dict(previous_ids,O,[bad,l01,d02,s01],B),post('/api/plans/daily',B,400,D),D.error.code == "invalid_previous_plan".
test(weekly_plan) :- opts(O),put_dict(budget,O,2500,W),post('/api/plans/weekly',W,200,D),D.status == "ok",length(D.days,7).
test(no_match) :- opts(O),put_dict(budget,O,1,B),post('/api/plans/daily',B,200,D),D.status == "no_matching_plan".
test(unsupported_allergen) :- opts(O),put_dict(allergies,O,[unknown_food],B),post('/api/plans/daily',B,400,D),D.error.code == "invalid_options".
test(alternative) :- opts(O),put_dict(_{kind:daily,offset:1},O,B),post('/api/plans/alternative',B,200,D),D.status == "ok".
test(varied_alternative) :- opts(O),post('/api/plans/daily',O,200,A),A.days=[Meals],maplist(meal_id,Meals,Ids),put_dict(_{kind:daily,offset:1,previous_ids:Ids},O,B),post('/api/plans/alternative',B,200,D),D.status == "ok",D.days=[NewMeals],maplist(meal_id,NewMeals,NewIds),Ids\=NewIds,D.estimated_cost_php=<300.
meal_id(Meal,Id) :- atom_string(Id,Meal.id).
test(grocery) :- post('/api/grocery',_{meal_ids:[b01,b02],servings:2},200,D),member(I,D.items),I.name == "rice",I.quantity=:=320,D.ingredient_prices_available == false.
test(grocery_invalid) :- post('/api/grocery',_{meal_ids:[b01,unknown],servings:1},400,D),D.error.code == "invalid_grocery_request".
test(wrong_method) :- request('/api/plans/daily',[],405,D),D.error.code == "method_not_allowed".
test(malformed_json) :- request('/api/plans/daily',[post(string('application/json','{bad'))],400,D),D.error.code == "invalid_json".

:- end_tests(api).
