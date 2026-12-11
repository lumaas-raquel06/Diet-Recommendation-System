:- module(ingredients, [recipe/2, instructions/2, ingredient_allergen/2, complete_recipe/1, complete_ingredients/1]).
:- use_module(dataset_foods, [dataset_recipe/2, dataset_ingredient/1]).

% ingredient(Name, Quantity, Unit): quantities are per serving and illustrative.
recipe(chicken_rice,[i(rice,80,g),i(chicken,100,g),i(ginger,5,g),i(garlic,5,g)]).
recipe(ginger_rice,[i(rice,80,g),i(ginger,5,g),i(onion,20,g)]).
recipe(garlic_rice,[i(rice,80,g),i(garlic,5,g),i(oil,5,ml)]).
recipe(sweet_potato,[i(sweet_potato,150,g),i(banana,100,g)]).
recipe(banana_rice,[i(rice,80,g),i(banana,100,g)]).
recipe(egg_rice,[i(rice,80,g),i(egg,1,piece),i(tomato,50,g),i(oil,5,ml)]).
recipe(corn_egg,[i(corn,100,g),i(egg,1,piece)]).
recipe(mung_rice,[i(rice,80,g),i(mung_beans,60,g),i(onion,20,g),i(garlic,5,g)]).
recipe(squash_rice,[i(rice,80,g),i(squash,100,g),i(onion,20,g)]).
recipe(corn_rice,[i(rice,80,g),i(corn,80,g),i(onion,20,g)]).
recipe(vegetable_rice,[i(rice,80,g),i(squash,80,g),i(string_beans,50,g),i(garlic,5,g),i(oil,5,ml)]).
recipe(tinola,[i(rice,80,g),i(chicken,120,g),i(green_papaya,100,g),i(malunggay,20,g),i(ginger,5,g),i(onion,20,g)]).
recipe(squash_beans,[i(rice,80,g),i(squash,100,g),i(string_beans,80,g),i(garlic,5,g),i(oil,5,ml)]).
recipe(adobo,[i(rice,80,g),i(chicken,120,g),i(soy_sauce,15,ml),i(vinegar,15,ml),i(garlic,5,g)]).
recipe(fish_rice,[i(rice,80,g),i(fish,120,g),i(tomato,50,g),i(onion,20,g)]).
recipe(chicken_squash,[i(rice,80,g),i(chicken,100,g),i(squash,100,g),i(garlic,5,g)]).
recipe(mung_squash,[i(rice,80,g),i(mung_beans,60,g),i(squash,100,g),i(onion,20,g)]).
recipe(tofu_rice,[i(rice,80,g),i(tofu,100,g),i(string_beans,60,g),i(garlic,5,g),i(oil,5,ml)]).
recipe(chicken_tomato,[i(rice,80,g),i(chicken,100,g),i(tomato,80,g),i(onion,20,g)]).
recipe(banana,[i(banana,100,g)]).
recipe(mango,[i(mango,150,g)]).
recipe(kamote,[i(sweet_potato,150,g)]).
recipe(corn,[i(corn,150,g)]).
recipe(fruit_mix,[i(banana,100,g),i(mango,100,g)]).
recipe(egg,[i(egg,1,piece)]).
recipe(corn_banana,[i(corn,100,g),i(banana,100,g)]).

% Original demonstration ingredient lists; all quantities are per serving and require review.
recipe(tomato_garlic_bowl,[i(rice,80,g),i(tomato,80,g),i(garlic,5,g),i(oil,5,ml)]).
recipe(malunggay_porridge,[i(rice,80,g),i(malunggay,30,g),i(ginger,5,g),i(onion,20,g)]).
recipe(squash_corn_breakfast,[i(rice,80,g),i(squash,80,g),i(corn,60,g),i(oil,5,ml)]).
recipe(mung_tomato_porridge,[i(rice,60,g),i(mung_beans,40,g),i(tomato,60,g),i(onion,20,g)]).
recipe(kamote_malunggay,[i(sweet_potato,150,g),i(malunggay,30,g),i(garlic,5,g),i(oil,5,ml)]).
recipe(papaya_ginger_rice,[i(rice,80,g),i(green_papaya,100,g),i(ginger,5,g),i(onion,20,g)]).
recipe(bean_corn_breakfast,[i(rice,80,g),i(string_beans,80,g),i(corn,50,g),i(garlic,5,g),i(oil,5,ml)]).
recipe(mung_malunggay_lunch,[i(rice,80,g),i(mung_beans,60,g),i(malunggay,30,g),i(onion,20,g),i(garlic,5,g)]).
recipe(tomato_squash_lunch,[i(rice,80,g),i(tomato,80,g),i(squash,100,g),i(onion,20,g),i(oil,5,ml)]).
recipe(tofu_corn_lunch,[i(rice,80,g),i(tofu,100,g),i(corn,60,g),i(tomato,50,g),i(garlic,5,g),i(oil,5,ml)]).
recipe(chicken_malunggay_lunch,[i(rice,80,g),i(chicken,100,g),i(malunggay,30,g),i(ginger,5,g),i(onion,20,g)]).
recipe(egg_beans_lunch,[i(rice,80,g),i(egg,1,piece),i(string_beans,80,g),i(tomato,50,g),i(oil,5,ml)]).
recipe(papaya_mung_lunch,[i(rice,80,g),i(green_papaya,100,g),i(mung_beans,50,g),i(garlic,5,g),i(onion,20,g)]).
recipe(corn_malunggay_lunch,[i(rice,80,g),i(corn,100,g),i(malunggay,30,g),i(onion,20,g),i(oil,5,ml)]).
recipe(bean_tomato_dinner,[i(rice,80,g),i(string_beans,100,g),i(tomato,80,g),i(garlic,5,g),i(oil,5,ml)]).
recipe(squash_malunggay_dinner,[i(rice,80,g),i(squash,120,g),i(malunggay,30,g),i(onion,20,g)]).
recipe(tofu_papaya_dinner,[i(rice,80,g),i(tofu,100,g),i(green_papaya,100,g),i(garlic,5,g),i(oil,5,ml)]).
recipe(corn_mung_dinner,[i(rice,80,g),i(corn,60,g),i(mung_beans,50,g),i(tomato,50,g),i(onion,20,g)]).
recipe(chicken_beans_dinner,[i(rice,80,g),i(chicken,100,g),i(string_beans,80,g),i(garlic,5,g),i(oil,5,ml)]).
recipe(egg_malunggay_dinner,[i(rice,80,g),i(egg,1,piece),i(malunggay,30,g),i(tomato,50,g),i(oil,5,ml)]).
recipe(kamote_mung_dinner,[i(sweet_potato,150,g),i(mung_beans,50,g),i(squash,80,g),i(onion,20,g)]).
recipe(tomato_snack,[i(tomato,120,g)]).
recipe(squash_snack,[i(squash,150,g)]).
recipe(bean_snack,[i(string_beans,120,g)]).
recipe(corn_tomato_snack,[i(corn,100,g),i(tomato,60,g)]).
recipe(kamote_squash_snack,[i(sweet_potato,100,g),i(squash,80,g)]).
recipe(mung_tomato_snack,[i(mung_beans,40,g),i(tomato,60,g),i(onion,10,g)]).
recipe(squash_beans_snack,[i(squash,100,g),i(string_beans,60,g)]).

recipe(Key,Items) :- dataset_recipe(Key,Items).

% These are instructional placeholders, not validated recipes.
instructions(Key, ['Wash and prepare the listed ingredients.', 'Cook ingredients that require cooking thoroughly; serve together.']) :- recipe(Key,_).

% Explicit coverage for every ingredient. Sauces are included as ingredients.
ingredient_allergen(egg,eggs).
ingredient_allergen(evaporated_milk,milk).
ingredient_allergen(quickmelt_cheese,milk).
ingredient_allergen(wheat_flour,wheat).
ingredient_allergen(miswa,wheat).
ingredient_allergen(spaghetti,wheat).
ingredient_allergen(sesame_oil,sesame).
ingredient_allergen(chicken_liver,chicken).
ingredient_allergen(fish_sauce,fish).
ingredient_allergen(fish_paste,fish).
ingredient_allergen(sardine_product,sardine).
ingredient_allergen(sardine_product,fish).
ingredient_allergen(pompano,fish).
ingredient_allergen(smelt,fish).
ingredient_allergen(salay_salay,fish).
ingredient_allergen(shrimp_juice,shrimp).
ingredient_allergen(shrimp_paste,shrimp).
ingredient_allergen(corned_beef,beef).
ingredient_allergen(chicken_broth,chicken).
ingredient_allergen(oyster_sauce,oyster).

ingredient_allergen(butter,milk).
ingredient_allergen(cheddar_cheese,milk).
ingredient_allergen(condensed_milk,milk).
ingredient_allergen(fish,fish).
ingredient_allergen(tofu,soy).
ingredient_allergen(soy_sauce,soy).
ingredient_allergen(soy_sauce,wheat).
known(Name) :- (base_known(Name) -> true ; dataset_ingredient(Name)).
base_known(rice). base_known(chicken). base_known(ginger). base_known(garlic). base_known(onion).
base_known(sweet_potato). base_known(banana). base_known(egg). base_known(tomato). base_known(oil).
base_known(corn). base_known(mung_beans). base_known(squash). base_known(string_beans).
base_known(green_papaya). base_known(malunggay). base_known(soy_sauce). base_known(vinegar).
base_known(fish). base_known(tofu). base_known(mango).
complete_recipe(Key) :- recipe(Key,Items), complete_ingredients(Items).
complete_ingredients(Items) :- is_list(Items), Items \= [], maplist(valid_entry,Items).
valid_entry(i(Name,Q,Unit)) :- known(Name), atom(Unit), (number(Q),Q>0 ; Q==unknown,Unit==unspecified).
