:- module(diet_server, [start_server/1, start_server/2, stop_server/1]).
:- use_module(library(http/thread_httpd)).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_json)).
:- use_module(library(http/http_parameters)).
:- use_module(library(solution_sequences)).
:- use_module(library(time)).
:- use_module(foods).
:- use_module(dataset_foods, [dataset_origin/4, dataset_screening_unreviewed/1]).
:- use_module(ingredients).
:- use_module(allergens).
:- use_module(allergy_catalog).
:- use_module(budget).
:- use_module(rules).
:- use_module(main).
:- use_module(meal_planner, [varied_daily_plan/3]).

:- http_handler(root(api/health), handle(health), []).
:- http_handler(root(api/meals), handle(meals), []).
:- http_handler(root(api/meal), handle(meal_detail), []).
:- http_handler(root(api/plans/daily), handle(plan(daily)), []).
:- http_handler(root(api/plans/weekly), handle(plan(weekly)), []).
:- http_handler(root(api/plans/alternative), handle(alternative), []).
:- http_handler(root(api/grocery), handle(grocery), []).

% Loopback by default. Explicitly pass a private LAN address to allow phones.
start_server(Port) :- start_server('127.0.0.1',Port).
start_server(Host,Port) :- http_server(http_dispatch,[port(Host:Port),workers(4)]).
stop_server(Port) :- http_stop_server(Port,[]).

handle(Action,Request) :-
    catch(call_with_time_limit(10,dispatch(Action,Request)),Error,respond_error(Error)).

dispatch(health,Request) :- require_method(Request,get),
    reply_json_dict(_{status:ok, data_type:demonstration, message:'Recipes, prices and allergen information are unverified.'}).
dispatch(meals,Request) :- require_method(Request,get),
    http_parameters(Request,[category(Category,[optional(true),atom])]),
    (var(Category) -> findall(M,meal_json(_,M),Meals)
    ; valid_category(Category) -> findall(M,(meal(Id,_,Category,_,_,_,_,_),meal_json(Id,M)),Meals)
    ; throw(api_error(400,invalid_category,'Unknown meal category.'))),
    reply_json_dict(_{meals:Meals, data_type:demonstration}).
dispatch(meal_detail,Request) :- require_method(Request,get),
    http_parameters(Request,[id(Id,[atom])]),
    (meal_json(Id,Meal) -> reply_json_dict(_{meal:Meal}) ; throw(api_error(404,meal_not_found,'Meal ID was not found.'))).
dispatch(plan(Kind),Request) :- require_method(Request,post), read_body(Request,Body), request_options(Body,Options),
    (get_dict(previous_ids,Body,Previous) ->
      (Kind==daily,is_list(Previous),length(Previous,4),maplist(known_id,Previous)
       -> generate_initial_varied(Options,Previous,Response)
       ; throw(api_error(400,invalid_previous_plan,'Provide four known meal IDs for a daily plan.')))
    ; generate(Kind,Options,0,Response)), reply_json_dict(Response).
dispatch(alternative,Request) :- require_method(Request,post), read_body(Request,Body), request_options(Body,Options),
    (get_dict(kind,Body,Kind),memberchk(Kind,[daily,weekly]),get_dict(offset,Body,Offset),integer(Offset),between(1,10,Offset)
    -> true ; throw(api_error(400,invalid_alternative,'Provide kind daily or weekly and offset from 1 to 10.'))),
    (get_dict(previous_ids,Body,Previous) ->
      (Kind==daily,is_list(Previous),length(Previous,4),maplist(known_id,Previous)
       -> generate_varied(Options,Previous,Response)
       ; throw(api_error(400,invalid_previous_plan,'Provide four known meal IDs for a daily plan.')))
    ; generate(Kind,Options,Offset,Response)), reply_json_dict(Response).
dispatch(grocery,Request) :- require_method(Request,post), read_body(Request,Body),
    (get_dict(meal_ids,Body,Ids),is_list(Ids),Ids\=[],length(Ids,N),N=<28,maplist(atom,Ids),
     get_dict(servings,Body,Servings),integer(Servings),between(1,20,Servings),grocery_list(Ids,Servings,Items)
    -> maplist(item_json,Items,Groceries),plan_cost(Ids,Servings,Total),
       reply_json_dict(_{items:Groceries,estimated_meal_total_php:Total,ingredient_prices_available:false,data_type:demonstration})
    ; throw(api_error(400,invalid_grocery_request,'Provide 1 to 28 known meal IDs and servings from 1 to 20.'))).

valid_category(breakfast). valid_category(lunch). valid_category(dinner). valid_category(snack).
require_method(Request,Method) :- memberchk(method(Actual),Request),
    (Actual == Method -> true ; throw(api_error(405,method_not_allowed,'HTTP method is not supported for this endpoint.'))).
read_body(Request,Body) :-
    catch(http_read_json_dict(Request,Body,[value_string_as(atom)]),_,throw(api_error(400,invalid_json,'Expected a JSON object.'))),
    (is_dict(Body) -> true ; throw(api_error(400,invalid_json,'Expected a JSON object.'))).

request_options(Body,Options) :-
    ( get_dict(budget,Body,Budget),get_dict(servings,Body,Servings),get_dict(allergies,Body,Allergies),
      get_dict(cuisine,Body,Cuisine),get_dict(groups,Body,Groups),get_dict(max_minutes,Body,Max),
      Options=opts(Budget,Servings,Allergies,Cuisine,Groups,Max),
      valid_options(Options),Budget=<1000000,Servings=<20,length(Allergies,NA),findall(A,supported_allergen(A),Supported),length(Supported,Limit),NA=<Limit,length(Groups,NG),NG=<5
    -> true
    ; throw(api_error(400,invalid_options,'Provide valid budget, servings, allergies, cuisine, groups and max_minutes. Unsupported allergies cannot be screened.')) ).

known_id(Id) :- atom(Id), meal(Id,_,_,_,_,_,_,_).
generate(daily,Options,0,Response) :- !, generate_varied(Options,[],Response).
generate(Kind,Options,Offset,Response) :-
    findnsols(1,Plan,offset(Offset,diet_system:recommend(Kind,Options,ok(Plan))),Plans),
    (Plans=[Plan] -> plan_response(Kind,Options,Plan,Response)
    ; Response=_{status:no_matching_plan,message:'No matching meal plan was found for these constraints and alternative offset.'}).
generate_varied(Options,Previous,Response) :-
    (varied_daily_plan(Options,Previous,Plan) -> plan_response(daily,Options,Plan,Response)
    ; Response=_{status:no_matching_plan,message:'No matching meal plan or distinct alternative was found for these constraints.'}).
generate_initial_varied(Options,Previous,Response) :-
    (varied_daily_plan(Options,Previous,Plan) -> plan_response(daily,Options,Plan,Response)
    ; generate_varied(Options,[],Response)).
plan_response(Kind,opts(Budget,Servings,Allergies,Cuisine,Groups,Max),Plan,Response) :-
    (Kind == daily -> Days=[Plan] ; Days=Plan), append(Days,Ids),plan_cost(Ids,Servings,Cost),
    maplist(day_json,Days,DayJson),Remaining is Budget-Cost,
    Response=_{status:ok,kind:Kind,days:DayJson,budget_php:Budget,estimated_cost_php:Cost,remaining_php:Remaining,
      servings:Servings,allergies:Allergies,cuisine:Cuisine,groups:Groups,max_minutes:Max,data_type:demonstration,
      explanation:'All listed meals matched the selected constraints and the total estimated cost fits the budget.',
      notice:'Ingredient screening cannot guarantee absence of cross-contact. All recipes and prices are unverified demonstration data.'}.
day_json(Ids,Meals) :- maplist(meal_json,Ids,Meals).
meal_json(Id,Json) :- meal(Id,Name,Category,Cuisine,Price,Minutes,Key,Groups),recipe(Key,Ingredients),
    maplist(ingredient_json,Ingredients,IngredientJson),ingredients:instructions(Key,Steps),meal_allergens(Id,Allergens),
    (dataset_screening_unreviewed(Key) -> ScreeningComplete=false ; ScreeningComplete=true),
    Base=_{id:Id,name:Name,category:Category,cuisine:Cuisine,cost_per_serving_php:Price,minutes:Minutes,
           ingredients:IngredientJson,instructions:Steps,food_groups:Groups,known_allergens:Allergens,
           data_type:demonstration,verification_required:true,ingredient_screening_complete:ScreeningComplete},
    (dataset_origin(Id,Row,Url,Basis) -> put_dict(_{recipe_source_url:Url,dataset_row:Row,cost_basis:Basis},Base,Json) ; Json=Base).
ingredient_json(i(Name,Quantity,Unit),_{name:Name,quantity:JsonQuantity,unit:Unit}) :- json_quantity(Quantity,JsonQuantity).
item_json(item(Name,Quantity,Unit),_{name:Name,quantity:JsonQuantity,unit:Unit}) :- json_quantity(Quantity,JsonQuantity).
json_quantity(unknown,null) :- !.
json_quantity(Q,Q).

respond_error(api_error(Status,Code,Message)) :- !, reply_json_dict(_{error:_{code:Code,message:Message}},[status(Status)]).
respond_error(time_limit_exceeded) :- !, reply_json_dict(_{error:_{code:search_timeout,message:'The search took too long; try less restrictive options.'}},[status(503)]).
respond_error(error(existence_error(http_parameter,_),_)) :- !, reply_json_dict(_{error:_{code:missing_parameter,message:'A required query parameter is missing.'}},[status(400)]).
respond_error(Error) :- print_message(error,Error), reply_json_dict(_{error:_{code:internal_error,message:'The server could not complete the request.'}},[status(500)]).
