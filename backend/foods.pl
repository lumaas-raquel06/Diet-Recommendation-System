:- module(foods, [meal/8]).
:- use_module(dataset_foods, [dataset_meal/8]).

% Demonstration recipes and prices, per serving. All records require review.
% meal(Id, Name, Category, Cuisine, Pesos, Minutes, RecipeKey, Groups).
meal(b01,'Arroz caldo',breakfast,filipino,55,35,chicken_rice,[grain,protein,vegetable]).
meal(b02,'Chicken lugaw',breakfast,filipino,50,30,chicken_rice,[grain,protein,vegetable]).
meal(b03,'Ginger rice porridge',breakfast,filipino,35,25,ginger_rice,[grain,vegetable]).
meal(b04,'Garlic fried rice',breakfast,filipino,38,20,garlic_rice,[grain,vegetable]).
meal(b05,'Sweet potato breakfast',breakfast,filipino,35,25,sweet_potato,[starch,fruit]).
meal(b06,'Banana and rice bowl',breakfast,filipino,38,20,banana_rice,[grain,fruit]).
meal(b07,'Boiled egg and rice',breakfast,filipino,45,20,egg_rice,[grain,protein]).
meal(b08,'Tomato egg rice',breakfast,filipino,48,20,egg_rice,[grain,protein,vegetable]).
meal(b09,'Corn and egg breakfast',breakfast,filipino,48,20,corn_egg,[grain,protein]).
meal(b10,'Mung bean rice breakfast',breakfast,filipino,48,35,mung_rice,[grain,protein]).
meal(b11,'Squash rice porridge',breakfast,filipino,42,25,squash_rice,[grain,vegetable]).
meal(b12,'Banana sweet potato bowl',breakfast,filipino,40,25,sweet_potato,[starch,fruit]).
meal(b13,'Ginger chicken breakfast rice',breakfast,filipino,58,30,chicken_rice,[grain,protein,vegetable]).
meal(b14,'Corn rice porridge',breakfast,filipino,42,25,corn_rice,[grain,vegetable]).
meal(b15,'Vegetable breakfast rice',breakfast,filipino,45,25,vegetable_rice,[grain,vegetable]).
meal(l01,'Chicken tinola with rice',lunch,filipino,80,40,tinola,[grain,protein,vegetable]).
meal(l02,'Chicken vegetable soup with rice',lunch,filipino,78,40,tinola,[grain,protein,vegetable]).
meal(l03,'Ginisang munggo with rice',lunch,filipino,60,45,mung_rice,[grain,protein,vegetable]).
meal(l04,'Squash and beans with rice',lunch,filipino,58,35,squash_beans,[grain,vegetable]).
meal(l05,'Chicken adobo with rice',lunch,filipino,85,40,adobo,[grain,protein]).
meal(l06,'Fish and tomato rice',lunch,filipino,80,30,fish_rice,[grain,protein,vegetable]).
meal(l07,'Egg and tomato rice',lunch,filipino,55,25,egg_rice,[grain,protein,vegetable]).
meal(l08,'Vegetable ginisa with rice',lunch,filipino,55,30,vegetable_rice,[grain,vegetable]).
meal(l09,'Chicken squash rice',lunch,filipino,75,35,chicken_squash,[grain,protein,vegetable]).
meal(l10,'Mung bean squash rice',lunch,filipino,62,40,mung_squash,[grain,protein,vegetable]).
meal(l11,'Garlic chicken rice',lunch,filipino,78,30,chicken_rice,[grain,protein,vegetable]).
meal(l12,'Fish vegetable soup with rice',lunch,filipino,85,35,fish_rice,[grain,protein,vegetable]).
meal(l13,'Corn and vegetable rice',lunch,filipino,58,30,corn_rice,[grain,vegetable]).
meal(l14,'Tofu and vegetable rice',lunch,filipino,65,30,tofu_rice,[grain,protein,vegetable]).
meal(l15,'Chicken tomato rice',lunch,filipino,80,35,chicken_tomato,[grain,protein,vegetable]).
meal(d01,'Chicken adobo dinner',dinner,filipino,85,40,adobo,[grain,protein]).
meal(d02,'Tinolang manok dinner',dinner,filipino,80,40,tinola,[grain,protein,vegetable]).
meal(d03,'Munggo and rice dinner',dinner,filipino,60,45,mung_rice,[grain,protein,vegetable]).
meal(d04,'Squash and beans dinner',dinner,filipino,58,35,squash_beans,[grain,vegetable]).
meal(d05,'Fish and tomato dinner',dinner,filipino,80,30,fish_rice,[grain,protein,vegetable]).
meal(d06,'Chicken squash dinner',dinner,filipino,75,35,chicken_squash,[grain,protein,vegetable]).
meal(d07,'Egg tomato dinner',dinner,filipino,55,25,egg_rice,[grain,protein,vegetable]).
meal(d08,'Tofu vegetable dinner',dinner,filipino,65,30,tofu_rice,[grain,protein,vegetable]).
meal(d09,'Ginisang gulay dinner',dinner,filipino,55,30,vegetable_rice,[grain,vegetable]).
meal(d10,'Chicken tomato dinner',dinner,filipino,80,35,chicken_tomato,[grain,protein,vegetable]).
meal(d11,'Corn vegetable dinner',dinner,filipino,58,30,corn_rice,[grain,vegetable]).
meal(d12,'Munggo squash dinner',dinner,filipino,62,40,mung_squash,[grain,protein,vegetable]).
meal(d13,'Garlic chicken dinner',dinner,filipino,78,30,chicken_rice,[grain,protein,vegetable]).
meal(d14,'Fish soup dinner',dinner,filipino,85,35,fish_rice,[grain,protein,vegetable]).
meal(d15,'Squash rice dinner',dinner,filipino,52,30,squash_rice,[grain,vegetable]).
meal(s01,'Fresh banana',snack,filipino,20,5,banana,[fruit]).
meal(s02,'Fresh mango',snack,filipino,30,5,mango,[fruit]).
meal(s03,'Boiled sweet potato',snack,filipino,25,25,kamote,[starch]).
meal(s04,'Boiled corn',snack,filipino,28,20,corn,[grain]).
meal(s05,'Banana and mango',snack,filipino,35,5,fruit_mix,[fruit]).
meal(s06,'Sweet potato and banana',snack,filipino,35,25,sweet_potato,[starch,fruit]).
meal(s07,'Boiled egg',snack,filipino,20,12,egg,[protein]).
meal(s08,'Corn and banana',snack,filipino,32,20,corn_banana,[grain,fruit]).
meal(s09,'Mango slices',snack,filipino,30,5,mango,[fruit]).
meal(s10,'Banana slices',snack,filipino,20,5,banana,[fruit]).
meal(s11,'Warm sweet potato',snack,filipino,25,25,kamote,[starch]).
meal(s12,'Corn cup',snack,filipino,28,20,corn,[grain]).
meal(s13,'Fruit bowl',snack,filipino,35,5,fruit_mix,[fruit]).
meal(s14,'Egg snack',snack,filipino,20,12,egg,[protein]).
meal(s15,'Banana corn cup',snack,filipino,32,20,corn_banana,[grain,fruit]).

% Original demonstration additions. PHP prices and quantities are illustrative, not sourced market data.
meal(b16,'Tomato garlic rice bowl',breakfast,filipino,30,20,tomato_garlic_bowl,[grain,vegetable]).
meal(b17,'Malunggay rice porridge',breakfast,filipino,32,25,malunggay_porridge,[grain,vegetable]).
meal(b18,'Squash corn breakfast rice',breakfast,filipino,35,25,squash_corn_breakfast,[grain,vegetable]).
meal(b19,'Mung bean tomato porridge',breakfast,filipino,38,40,mung_tomato_porridge,[grain,protein,vegetable]).
meal(b20,'Sweet potato malunggay bowl',breakfast,filipino,32,25,kamote_malunggay,[starch,vegetable]).
meal(b21,'Papaya ginger rice soup',breakfast,filipino,34,30,papaya_ginger_rice,[grain,vegetable]).
meal(b22,'String bean corn breakfast bowl',breakfast,filipino,36,25,bean_corn_breakfast,[grain,vegetable]).
meal(l16,'Mung bean malunggay rice',lunch,filipino,42,40,mung_malunggay_lunch,[grain,protein,vegetable]).
meal(l17,'Tomato squash rice stew',lunch,filipino,40,30,tomato_squash_lunch,[grain,vegetable]).
meal(l18,'Tofu corn rice bowl',lunch,filipino,48,25,tofu_corn_lunch,[grain,protein,vegetable]).
meal(l19,'Chicken malunggay rice soup',lunch,filipino,65,35,chicken_malunggay_lunch,[grain,protein,vegetable]).
meal(l20,'Egg string bean rice',lunch,filipino,45,25,egg_beans_lunch,[grain,protein,vegetable]).
meal(l21,'Papaya mung bean rice',lunch,filipino,44,40,papaya_mung_lunch,[grain,protein,vegetable]).
meal(l22,'Corn malunggay rice bowl',lunch,filipino,40,25,corn_malunggay_lunch,[grain,vegetable]).
meal(d16,'String bean tomato rice',dinner,filipino,40,25,bean_tomato_dinner,[grain,vegetable]).
meal(d17,'Squash malunggay rice soup',dinner,filipino,40,30,squash_malunggay_dinner,[grain,vegetable]).
meal(d18,'Tofu papaya rice bowl',dinner,filipino,48,30,tofu_papaya_dinner,[grain,protein,vegetable]).
meal(d19,'Corn mung bean rice stew',dinner,filipino,45,40,corn_mung_dinner,[grain,protein,vegetable]).
meal(d20,'Chicken string bean rice',dinner,filipino,65,35,chicken_beans_dinner,[grain,protein,vegetable]).
meal(d21,'Egg malunggay rice',dinner,filipino,44,25,egg_malunggay_dinner,[grain,protein,vegetable]).
meal(d22,'Sweet potato mung bean stew',dinner,filipino,42,40,kamote_mung_dinner,[starch,protein,vegetable]).
meal(s16,'Tomato snack cup',snack,filipino,15,5,tomato_snack,[vegetable]).
meal(s17,'Steamed squash bites',snack,filipino,18,20,squash_snack,[vegetable]).
meal(s18,'Steamed string bean snack',snack,filipino,20,15,bean_snack,[vegetable]).
meal(s19,'Corn tomato snack cup',snack,filipino,22,20,corn_tomato_snack,[grain,vegetable]).
meal(s20,'Sweet potato squash snack',snack,filipino,22,25,kamote_squash_snack,[starch,vegetable]).
meal(s21,'Mung bean tomato snack',snack,filipino,24,40,mung_tomato_snack,[protein,vegetable]).
meal(s22,'Steamed squash and beans',snack,filipino,22,20,squash_beans_snack,[vegetable]).

% Dataset-backed normalized subset; keep provenance in dataset_foods.pl.
meal(Id,Name,Category,Cuisine,Price,Minutes,Key,Groups) :- dataset_meal(Id,Name,Category,Cuisine,Price,Minutes,Key,Groups).
