from pathlib import Path
old=Path('scripts/create_project_documentation.py').read_text()
renderer=old[old.index("ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main'"):]
renderer=renderer.replace('Project_Documentation_Academic.docx','Project_Documentation_Organized.docx')
# Use the same readable two/three-column proportions in both exports.
renderer=renderer.replace("widths=[2400,6626] if len(rows[0])==2 else [2900,5100,1026]", "widths=[2700,6326] if len(rows[0])==2 else [1800,4000,3226]")
content=r'''from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from xml.sax.saxutils import escape
import xml.etree.ElementTree as ET

pages = [
[
 ('Title','Knowledge-Based Diet Recommendation System'),
 ('Small','IT 405 - Logic Programming'),
 ('Small','Group: [Number]     Section: [Section]     Instructor: [Name]'),
 ('H1','1. Project Overview'),
 ('H2','1.1 Background and Purpose'),
 ('P','Meal selection requires users to consider affordability, ingredient restrictions, and preparation time. These conditions may conflict: an affordable meal may contain an ingredient associated with a declared allergy, while another option may require more time than the user allows.'),
 ('P','The Knowledge-Based Diet Recommendation System is a mobile application that uses SWI-Prolog to identify meal combinations satisfying the user\'s stated conditions. The application accepts a budget, servings, supported allergies, cuisine, food-group preferences, and an optional cooking-time limit. It produces daily or weekly meal plans from a stored knowledge base.'),
 ('H2','1.2 Objectives'),
 ('P','1. To represent meals, ingredients, and relevant allergy relationships as Prolog facts.'),
 ('P','2. To apply Prolog rules and search procedures for meal eligibility, ingredient screening, and budget checking.'),
 ('P','3. To provide a mobile interface for generating, reviewing, and locally saving meal plans.'),
 ('H2','1.3 Intended Users and Key Features'),
 ('P','The application is intended for students and other users exploring budget-based Filipino meal ideas. Its principal features are searchable allergy selection, daily and weekly planning, meal details, estimated costs, remaining-budget display, consolidated grocery quantities, saved plans, editable profiles, and optional local reminders.'),
 ('H2','1.4 Scope and Limitations'),
 ('P','The implemented knowledge base contains 150 meals: 88 manually defined demonstration records and 62 dataset-derived records. Fifty-two imported records have unreviewed component-screening flags and are excluded when any allergy is declared. Unsupported free-text allergies block generation.'),
 ('P','Prices are demonstration estimates. Screening applies only to modeled ingredients and cannot guarantee absence of cross-contact. The system does not assess nutritional adequacy or prescribe medical diets. BMI is optional, is displayed for information, and does not affect meal selection.'),
],
[
 ('H1','2. Implementation & Prolog Logic'),
 ('H2','2.1 Development Tools'),
 ('P','The mobile interface uses JavaScript, React Native, and Expo SDK 58. SWI-Prolog executes the recommendation rules and HTTP API. SQLite stores local profiles, preferences, history, and saved items. Python scripts prepare dataset records. Visual Studio Code and Expo Go support development and device testing.'),
 ('H2','2.2 System Architecture'),
 ('Code','Mobile preferences -> HTTP/JSON request -> SWI-Prolog\nFacts and rules -> Matching plan -> Mobile display\nOptional saving -> SQLite on the device'),
 ('P','The frontend maps form values into a request. The backend validates the options, filters candidate meals, and searches for a matching combination. It then returns the result to the mobile interface. SQLite stores application data; it does not select recommended meals.'),
 ('H2','2.3 Important Prolog Predicates'),
 ('Table',[
  ('Predicate','Purpose'),
  ('meal/8','Retrieves a meal record, including its price, category, recipe key, and food groups.'),
  ('screened/2','Checks declared allergies against modeled ingredients and screening restrictions.'),
  ('eligible/3','Checks category, cuisine, food groups, cooking time, and ingredient screening.'),
  ('plan_cost/3','Adds meal prices and multiplies the sum by the requested servings.'),
  ('recommend/3','Validates options and returns a daily/weekly plan, no match, or an input error.'),
 ]),
 ('H2','2.4 Representative Rule and Query'),
 ('Code','plan_cost(Ids,Servings,Total) :-\n    maplist(meal_price,Ids,Prices),\n    sum_list(Prices,PerServing),\n    Total is PerServing*Servings.'),
 ('Code','once(recommend(daily,\n    opts(300,1,[wheat],filipino,[],any),Result)).'),
 ('H2','2.5 Logic Programming Concepts'),
 ('P','Unification matches queries with facts. List processing collects meals and consolidates ingredients. Negation as failure rejects modeled conflicts. Backtracking explores alternative combinations. Recursion constructs weekly plans while tracking used meal IDs and remaining funds. Matching output is not a claim of optimality or nutritional completeness.'),
],
[
 ('H1','3. How to Run & Test Results'),
 ('H2','3.1 Requirements'),
 ('P','The application requires SWI-Prolog, npm, Expo Go, and a Node.js version supported by the installed dependencies. The current React Native package supports Node 22.13+, 24.3+, or 26+ within its declared engine ranges. The commands below use Windows Command Prompt (CMD). Laptop and phone must share an accessible local network.'),
 ('H2','3.2 Install and Configure'),
 ('P','Step 1. Obtain the project repository and open its folder. Replace the example path below with the actual project location.'),
 ('Code','cd C:\Diet-Recommendation-System\frontend\nnpm ci\ncopy .env.example .env'),
 ('P','Step 2. Run ipconfig and identify the laptop Wi-Fi IPv4 address. Set the following value in frontend/.env, replacing YOUR_LAPTOP_IP:'),
 ('Code','EXPO_PUBLIC_API_BASE_URL=http://YOUR_LAPTOP_IP:8080'),
 ('H2','3.3 Start the Backend'),
 ('P','Step 3. In the first terminal, run the following command from the project root. Paste the SWI-Prolog command as one line and leave it running.'),
 ('Code','cd C:\Diet-Recommendation-System\n"C:\Program Files\swipl\bin\swipl.exe" -q -s backend/server.pl -g "start_server(\'0.0.0.0\',8080),thread_get_message(stop)"'),
 ('P','Open http://YOUR_LAPTOP_IP:8080/api/health in the phone browser. A successful response includes status: ok.'),
 ('H2','3.4 Start the Mobile Application'),
 ('P','Step 4. In a second terminal, start Expo and scan its current QR code using Expo Go.'),
 ('Code','cd C:\Diet-Recommendation-System\frontend\nset REACT_NATIVE_PACKAGER_HOSTNAME=YOUR_LAPTOP_IP\nnpx expo start --go --lan'),
 ('H2','3.5 Run Direct Prolog Queries'),
 ('P','Step 5. Open the SWI-Prolog application and load the project. The query in Section 2.4 can then be executed directly.'),
 ('Code',"consult('C:/Diet-Recommendation-System/backend/main.pl')."),
 ('P','The application creates its local database automatically. Generated meal facts are included; downloading the datasets again is not required for ordinary execution.'),
],
[
 ('H2','3.6 Test Cases and Actual Results'),
 ('P','The following results were obtained from direct SWI-Prolog queries on December 8, 2026. Daily tests use Filipino cuisine, unrestricted food groups and cooking time, one serving, and a wheat allergy unless stated otherwise.'),
 ('Table',[
  ('Test','Input or condition','Actual result'),
  ('Daily plan','Budget PHP 300','ok([b01,l01,d02,s01]); cost PHP 235'),
  ('Allergy conflict','screened(l05,[wheat])','false'),
  ('Screening pass','screened(l01,[wheat])','true under modeled screening'),
  ('Servings','Sample daily IDs; 2 servings','Total PHP 470; exceeds PHP 300'),
  ('Weekly plan','Budget PHP 2500; 1 serving','7 days; 28 unique IDs; PHP 978'),
  ('No match','Daily budget PHP 1','no_matching_plan'),
  ('Invalid input','Daily budget PHP 0','error(invalid_options)'),
 ]),
 ('H2','3.7 Terminal Output Evidence'),
 ('Code','?- once(recommend(daily,\n   opts(300,1,[wheat],filipino,[],any),R)).\nR = ok([b01,l01,d02,s01]).\n\n?- budget:plan_cost([b01,l01,d02,s01],1,T),\n   Remaining is 300-T.\nT = 235, Remaining = 65.\n\n?- once(recommend(daily,\n   opts(1,1,[wheat],filipino,[],any),R)).\nR = no_matching_plan.'),
 ('P','The sample prices total 55 + 80 + 80 + 20 = PHP 235. A positive but insufficient budget returns no_matching_plan; a zero budget fails validation. Randomized mobile daily generation may return a different eligible combination.'),
 ('H2','3.8 Automated and Device Verification'),
 ('P','All 95 Prolog/API tests passed in the recorded run. Successful-choicepoint warnings were not failures. The suite can be executed from the project root using the following single-line command:'),
 ('Code','"C:\Program Files\swipl\bin\swipl.exe" -q -s tests/prolog_tests.pl -s tests/api_tests.pl -g run_tests -t halt'),
 ('P','Full evidence is stored in documentation-query-results.txt and documentation-test-results.txt under docs/. The team confirmed mobile operation and local reminders. Final device record: [model, Expo Go version, date]. A fresh-clone installation remains to be verified.'),
],
[
 ('H1','4. Team Contributions & Sources'),
 ('H2','4.1 Team Contributions'),
 ('P','The following table must be completed with actual member names and contributions. Assigned presentation roles alone do not establish implementation contributions.'),
 ('Table',[('Member','Actual task and supporting evidence')]+[(f'[Member {i}]','[Task; file, commit, review, or test]') for i in range(1,8)]),
 ('H2','4.2 Repository'),
 ('P','GitHub URL: [INSERT ACTUAL REPOSITORY URL]. The repository had not been published when this draft was prepared. The final documentation PDF is included in docs/.'),
 ('H2','4.3 References and Data Sources'),
 ('Small','SWI-Prolog. Reference manual. https://www.swi-prolog.org/pldoc/doc_for?object=manual'),
 ('Small','Expo. SDK 58 documentation. https://docs.expo.dev/versions/v58.0.0/ . Framework and library dependencies, including React Native, Expo Router, SQLite, and notifications, are listed in the package manifest and lock file.'),
 ('Small','Open Food Facts contributors. Allergens taxonomy. https://github.com/openfoodfacts/openfoodfacts-server/blob/main/taxonomies/allergens.txt . Snapshot and license notices are retained in data/raw/.'),
 ('Small','joackimagno. Filtered Filipino Recipes. https://huggingface.co/datasets/joackimagno/filtered-filipino-recipes . Of 141 source rows, 62 were activated. Downloaded metadata did not declare a license. Active facts omit source instructions and retain provenance; redistribution terms require review.'),
 ('Small','Project estimates and assets. Meal prices are demonstration estimates. AI-generated illustrations may be shared across related records. Source provenance is recorded in data/imported/manifest.json; conversion details are in docs/food-dataset-conversion.md.'),
 ('H2','4.4 AI Assistance Disclosure'),
 ('P','OpenAI ChatGPT/Codex assisted with code generation and editing, debugging, dataset preparation, tests, illustrative assets, presentation materials, and this report. The team is responsible for reviewing the work, verifying its results, and independently explaining the implemented Prolog logic.'),
],
]
'''
# Raw source uses escaped newline literals; Python will interpret these when run.
Path('scripts/create_organized_documentation.py').write_text(content+'\n'+renderer,encoding='utf-8')
p=Path('scripts/export_academic_pdf.py');s=p.read_text().replace('Project_Documentation_Academic.pdf','Project_Documentation_Organized.pdf');s=s.replace("widths=[125,326] if len(text[0])==2 else [145,260,46]", "widths=[135,316] if len(text[0])==2 else [90,200,161]");p=Path('scripts/export_organized_pdf.py');p.write_text(s)
