from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from xml.sax.saxutils import escape
import xml.etree.ElementTree as ET
# Five content pages, with exactly four numbered main sections.
pages=[[
('Title','Knowledge-Based Diet Recommendation System'),
('Small','IT 405 - Logic Programming | Group [number] | [Course/Section]'),
('Small','Documentation draft - December 8, 2026 | Instructor: [name]'),
('H1','1. Project Overview'),
('H2','Problem and purpose'),
('P','Planning meals requires considering several conditions together. A meal may be affordable but contain an ingredient that conflicts with a declared allergy, while another may exceed the available cooking time. This project demonstrates how a knowledge base and explicit Prolog rules can search for meal combinations that satisfy these conditions.'),
('P','The Knowledge-Based Diet Recommendation System is a mobile application built with React Native and Expo. Users enter a budget, servings, supported food allergies, cuisine, preferred food groups, and an optional cooking-time limit. SWI-Prolog evaluates these inputs and returns a daily or weekly meal plan. The interface displays meal details, estimated costs, remaining budget, and a consolidated grocery list.'),
('H2','Objectives'),
('P','1. Represent meals, modeled ingredients, and allergy relationships as Prolog facts, including normalized dataset records.'),
('P','2. Apply validation, eligibility, ingredient-screening, and budget rules to search for matching daily and weekly meal combinations.'),
('P','3. Provide a mobile interface for reviewing recommendations and managing locally stored profiles, history, bookmarks, saved plans, and optional reminders.'),
('H2','Features and intended users'),
('P','The intended users are students and other users exploring budget-based Filipino meal ideas, as well as instructors evaluating logic-programming concepts. Features include a searchable multi-select allergy list, daily and weekly planning, meal details and illustrative images, grocery quantities scaled by servings, alternative daily plans, save/unsave confirmations, editable personal information, and a full local-data reset.'),
('H2','Scope and limitations'),
('P','The current knowledge base contains 150 meal records: 88 manual demonstration meals and 62 dataset-derived meals. Of the dataset-derived records, 52 have unreviewed component-screening flags and are excluded whenever any allergy is declared. Unsupported free-text allergies block generation. No matching result is returned when the available facts cannot satisfy the constraints.'),
('P','Prices are project demonstration estimates, not verified market prices. BMI is optional and informational; it does not influence recommendations. The system does not assess nutritional adequacy, prescribe medical diets, or guarantee absence of cross-contact. Recipe information and images require interpretation as demonstration material.'),
], [
('H1','2. Implementation & Prolog Logic'),
('H2','Tools and architecture'),
('P','Languages: Prolog for reasoning, JavaScript for the mobile interface, SQL for local storage, and Python for dataset preparation. Tools/libraries: SWI-Prolog; React Native 0.88.1; Expo SDK 58; Expo Router; expo-sqlite; expo-notifications; Visual Studio Code; and Expo Go for device testing. The database is created locally by the application.'),
('Code','Mobile form -> api.js -> HTTP/JSON -> backend/server.pl\n-> Prolog facts + rules + search -> JSON result -> mobile display\nSQLite on device: profile, preferences, history, and saved items'),
('P','optionsFromProfile() validates/maps form values; generatePlan() selects the API request. server.pl converts JSON to opts(Budget,Servings,Allergies,Cuisine,Groups,Max). The backend performs the selection. SQLite stores results but does not decide which meals qualify.'),
('H2','Five important predicates'),
('P','meal/8 - foods.pl: retrieves meal ID, name, category, cuisine, price per serving, minutes, recipe key, and food groups. Dataset-derived records are exposed through the same predicate.'),
('P','screened/2 - allergens.pl: checks supported declarations and recipe information, rejects modeled conflicts, and excludes unreviewed imported components when allergies are declared.'),
('P','eligible/3 - rules.pl: combines category, cuisine, cooking-time, food-group, and screening checks. Empty groups mean unrestricted; nonempty groups require at least one overlap.'),
('P','plan_cost/3 - budget.pl: retrieves prices, sums them, and multiplies by servings. within_budget/3 checks that the result does not exceed the total budget.'),
('P','recommend/3 - main.pl: validates options and invokes daily or weekly planning. It distinguishes ok(...), no_matching_plan, and error(invalid_options).'),
('H2','Representative rule and query'),
('Code','plan_cost(Ids,Servings,Total) :-\n    maplist(meal_price,Ids,Prices),\n    sum_list(Prices,PerServing),\n    Total is PerServing*Servings.'),
('Code','once(recommend(daily,\n    opts(300,1,[wheat],filipino,[],any),Result)).\n% Actual result: Result = ok([b01,l01,d02,s01]).'),
('P','Unification binds variables to facts. List processing handles meals and groceries. Negation as failure rejects modeled allergy conflicts. Backtracking explores alternative combinations. The recursive week/6 builds seven days, deducts costs, and tracks used meal IDs. Daily mobile candidates are randomized; weekly candidates are price-ordered with lower-bound pruning. Matching output is not a claim of global optimality or balanced nutrition.'),
], [
('H1','3. How to Run & Test Results'),
('H2','Requirements and setup (Windows CMD)'),
('P','Install Git, SWI-Prolog, Expo Go on an Android phone, and a supported Node.js release. The installed React Native package specifies Node ^22.13.0, ^24.3.0, or >=26.0.0; Node 24.3+ within the 24.x line is a suitable setup target. Use the committed package-lock.json with npm ci. Python is optional unless rebuilding datasets or running Python checks.'),
('P','After the repository is published, clone its actual URL. The example below assumes the project is at C:\\Diet-Recommendation-System; adjust the path if necessary. Before submission, verify a fresh clone; that installation check has not yet been completed.'),
('Code','cd C:\\Diet-Recommendation-System\\frontend\nnpm ci\ncopy .env.example .env'),
('P','Run ipconfig and find the laptop Wi-Fi IPv4. In frontend/.env set EXPO_PUBLIC_API_BASE_URL=http://YOUR_LAPTOP_IP:8080. Use the same network for laptop and phone. The IP is machine-specific and must not be copied unchanged from another computer.'),
('H2','Start the backend - Terminal 1'),
('Code','cd C:\\Diet-Recommendation-System\n"C:\\Program Files\\swipl\\bin\\swipl.exe" -q -s backend/server.pl -g "start_server(\'0.0.0.0\',8080),thread_get_message(stop)"'),
('P','Paste the SWI-Prolog command as one line and leave it running. On the phone, open http://YOUR_LAPTOP_IP:8080/api/health and confirm status: ok. Permit the server on the trusted private network if Windows prompts.'),
('H2','Start Expo - Terminal 2'),
('Code','cd C:\\Diet-Recommendation-System\\frontend\nset REACT_NATIVE_PACKAGER_HOSTNAME=YOUR_LAPTOP_IP\nnpx expo start --go --lan'),
('P','Scan the current QR in Expo Go and wait for bundling to finish. Metro uses port 8081; backend health on 8080 does not verify Expo connectivity. The app creates its own SQLite database. Existing generated facts are ready to load; dataset download is not needed for ordinary execution.'),
('H2','Direct Prolog verification'),
('Code',"% In the SWI-Prolog application:\nconsult('C:/Diet-Recommendation-System/backend/main.pl').\n% Run the sample query in Section 2.\n\n% In CMD, from the project root:\n\"C:\\Program Files\\swipl\\bin\\swipl.exe\" -q -s tests/prolog_tests.pl -s tests/api_tests.pl -g run_tests -t halt"),
('P','Run the test command on one line. The API suite starts its own loopback test server. Detailed captured query output and suite logs are saved as docs/documentation-query-results.txt and docs/documentation-test-results.txt.'),
], [
('H2','Test results - Section 3 continued'),
('P','The following actual backend results were captured on December 8, 2026. The Prolog/API suite completed all 95 tests successfully. Some tests reported successful-choicepoint warnings; these were not test failures. Outputs below apply to the current facts and direct console queries. Randomized mobile daily plans can return different eligible combinations.'),
('Table',[
('Test / input','Expected and actual result','Status'),
('1. Daily: PHP 300, 1 serving, [wheat], Filipino, no group/time restriction','ok([b01,l01,d02,s01]); cost PHP 235; remaining PHP 65','Pass'),
('2. screened(l05,[wheat]) - chicken adobo','false; modeled soy sauce contributes wheat','Pass'),
('3. screened(l01,[wheat]) - chicken tinola','true under modeled recipe screening','Pass'),
('4. plan_cost([b01,l01,d02,s01],2,T)','T = 470; does not fit total budget PHP 300','Pass'),
('5. Weekly: PHP 2500, 1 serving, [wheat]','7 days; 28 unique meal IDs; cost PHP 978','Pass'),
('6. Daily budget PHP 1 (other options as test 1)','no_matching_plan','Pass'),
('7. Daily budget PHP 0 (other options as test 1)','error(invalid_options)','Pass'),
]),
('H2','Captured terminal outputs (evidence excerpts)'),
('Code','?- once(recommend(daily,\n     opts(300,1,[wheat],filipino,[],any),R)).\nR = ok([b01,l01,d02,s01]).\n\n?- budget:plan_cost([b01,l01,d02,s01],1,T),\n   Remaining is 300-T.\nT = 235, Remaining = 65.'),
('Code','?- once(recommend(daily,\n     opts(1,1,[wheat],filipino,[],any),R)).\nR = no_matching_plan.\n\n?- recommend(daily,\n     opts(0,1,[wheat],filipino,[],any),R).\nR = error(invalid_options).'),
('P','Reasoning: a positive but insufficient budget is valid input with no matching combination. A zero budget fails option validation. The daily sample IDs resolve to Arroz caldo (55), Chicken tinola with rice (80), Tinolang manok dinner (80), and Fresh banana (20). Total = 55 + 80 + 80 + 20 = 235.'),
('P','Device evidence: the team reported successful mobile operation and local reminders during development. These reports are separate from the automated backend results above. Before submission, add or confirm the final device model, Expo Go version, and recording evidence: [device / version / date]. A clean-clone installation remains to be checked.'),
], [
('H1','4. Team Contributions & Sources'),
('H2','Team contributions'),
('P','Complete the table with real names and actual work. Presentation assignments alone do not establish implementation contributions. The seven-member group was approved by the instructor, as reported by the team.'),
('Table',[
('Member','Actual contribution / task','Evidence'),
('[Member 1 name]','[Describe actual work]','[File / commit / review / test]'),
('[Member 2 name]','[Describe actual work]','[File / commit / review / test]'),
('[Member 3 name]','[Describe actual work]','[File / commit / review / test]'),
('[Member 4 name]','[Describe actual work]','[File / commit / review / test]'),
('[Member 5 name]','[Describe actual work]','[File / commit / review / test]'),
('[Member 6 name]','[Describe actual work]','[File / commit / review / test]'),
('[Member 7 name]','[Describe actual work]','[File / commit / review / test]'),
]),
('P','GitHub repository: [INSERT ACTUAL REPOSITORY URL AFTER PUBLICATION]. No repository URL has been supplied at the time of drafting. Save this PDF in docs/ and commit it with the project. Submit the video according to the instructor\'s instructions.'),
('H2','Sources, libraries, reused material, and assistance'),
('Small','1. SWI-Prolog Reference Manual: https://www.swi-prolog.org/pldoc/doc_for?object=manual - predicates, modules, HTTP support, and tests.'),
('Small','2. Expo SDK 58: https://docs.expo.dev/versions/v58.0.0/ ; Expo SQLite: https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/ ; Expo Notifications: https://docs.expo.dev/versions/v58.0.0/sdk/notifications/ . React Native, React, Expo Router, and @expo/vector-icons are framework/library dependencies listed in frontend/package.json and the lock file.'),
('Small','3. Open Food Facts contributors, allergens taxonomy: https://github.com/openfoodfacts/openfoodfacts-server/blob/main/taxonomies/allergens.txt . Raw snapshot and repository license notices are retained in data/raw/. Source classifications and aliases are not an exhaustive medical allergy model.'),
('Small','4. joackimagno, Filtered Filipino Recipes: https://huggingface.co/datasets/joackimagno/filtered-filipino-recipes . Snapshot: 141 rows; 62 normalized records activated, 79 pending. Downloaded metadata did not declare a license; no open-license claim is made. Active facts omit source recipe instructions/descriptions and retain provenance. Preserve source notices and review redistribution terms before publication.'),
('Small','5. Project data and images: prices are project demonstration estimates. Meal illustrations include AI-generated assets; related records can share illustrations. They do not establish ingredient identity or safety. Conversion notes: docs/food-dataset-conversion.md; provenance: data/imported/manifest.json; image notes: frontend/assets/meal-images.md.'),
('Small','6. AI assistance: OpenAI ChatGPT/Codex assisted with code generation and editing, debugging, dataset-normalization scripts, tests, illustrative assets, presentation materials, and this documentation draft. The team must review the implementation, verify the claims, and explain the Prolog logic independently.'),
]]

# Academic revision: concise formal prose, editable contribution placeholders.
pages[0]=[(kind,text) for kind,text in pages[0] if not(kind=='Small' and text.startswith('Documentation draft'))]
pages[0][1]=('Small','IT 405 - Logic Programming | [Group / Course / Section] | [Instructor]')
pages[0]=[(k,t.replace('This project demonstrates how','The project investigates how').replace('The current knowledge base contains','The implemented knowledge base contains')) for k,t in pages[0]]
pages[1]=[(k,t.replace('The frontend performs','The mobile interface performs')) for k,t in pages[1]]
pages[3]=[(k,t) for k,t in pages[3] if not(k=='P' and t.startswith('Device evidence:'))]
pages[3].append(('P','Mobile operation and local reminders were confirmed by the team during development. Automated results in this section concern the Prolog/API suite and do not constitute exhaustive device testing. Final device record: [model, Expo Go version, date]. Installation from a fresh clone remains subject to verification.'))
pages[4]=[
 ('H1','4. Team Contributions & Sources'),
 ('H2','Team contributions'),
 ('P','Table 2 records the seven members and their actual project responsibilities. Names, tasks, and supporting evidence must be completed by the team. Presentation roles should not be substituted for implementation contributions.'),
 ('Table',[('Member','Actual contribution and evidence')]+[(f'[Member {n} name]','[Task; file, commit, review, or test]') for n in range(1,8)]),
 ('P','GitHub repository: [INSERT ACTUAL REPOSITORY URL]. The repository had not been published when this draft was prepared. The final PDF is stored in docs/ for inclusion in the repository.'),
 ('H2','References and attribution'),
 ('Small','SWI-Prolog. Reference manual. https://www.swi-prolog.org/pldoc/doc_for?object=manual'),
 ('Small','Expo. SDK 58 documentation. https://docs.expo.dev/versions/v58.0.0/ . SQLite and notification modules are documented under sdk/sqlite/ and sdk/notifications/. React Native, React, Expo Router, and @expo/vector-icons are identified in the package manifest and lock file.'),
 ('Small','Open Food Facts contributors. Allergens taxonomy. https://github.com/openfoodfacts/openfoodfacts-server/blob/main/taxonomies/allergens.txt . Snapshot and repository license notices are retained in data/raw/.'),
 ('Small','joackimagno. Filtered Filipino Recipes. https://huggingface.co/datasets/joackimagno/filtered-filipino-recipes . Of 141 source rows, 62 were activated. Downloaded metadata did not declare a license; active facts omit source instructions and retain provenance. Redistribution terms require review.'),
 ('Small','Project estimates and illustrations. Prices are demonstration estimates. AI-generated illustrations may be shared across related records. Conversion details and provenance are recorded in docs/food-dataset-conversion.md and data/imported/manifest.json.'),
 ('H2','Disclosure of AI assistance'),
 ('P','OpenAI ChatGPT/Codex assisted with code generation and revision, debugging, dataset preparation, tests, illustrative assets, presentation materials, and this documentation draft. The team is responsible for reviewing the implementation, verifying the results, and independently explaining the Prolog logic.'),
]
pages[3]=[(k,('A positive but insufficient budget returns no_matching_plan; a zero budget fails validation. The sample meal prices total 55 + 80 + 80 + 20 = PHP 235.' if k=='P' and t.startswith('Reasoning:') else t)) for k,t in pages[3]]
pages=[[(kind, text.replace(chr(92)*2,chr(92)) if isinstance(text,str) else text) for kind,text in page] for page in pages]
ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main'
def para(text,style='P'):
 return '<w:p><w:pPr><w:pStyle w:val="'+style+'"/></w:pPr>'+''.join(('<w:r><w:br/></w:r>' if i else '')+'<w:r><w:t xml:space="preserve">'+escape(line)+'</w:t></w:r>' for i,line in enumerate(text.split('\n')))+'</w:p>'
def table(rows):
 widths=[2400,6626] if len(rows[0])==2 else [2900,5100,1026]
 return '<w:tbl><w:tblPr><w:tblW w:w="9026" w:type="dxa"/><w:tblBorders>'+''.join('<w:'+x+' w:val="single" w:sz="4" w:color="000000"/>' for x in ['top','bottom','left','right','insideH','insideV'])+'</w:tblBorders></w:tblPr>'+''.join('<w:tr><w:trPr><w:cantSplit/></w:trPr>'+''.join('<w:tc><w:tcPr><w:tcW w:w="'+str(w)+'" w:type="dxa"/></w:tcPr>'+para(text,'CellHead' if i==0 else 'Cell')+'</w:tc>' for text,w in zip(row,widths))+'</w:tr>' for i,row in enumerate(rows))+'</w:tbl>'
body=[]
for i,page in enumerate(pages):
 if i:body.append('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
 for kind,text in page:body.append(table(text) if kind=='Table' else para(text,kind))
style_specs={name:('24','000000',name in ['Title','H1','H2','CellHead']) for name in ['P','Title','H1','H2','Small','Code','Cell','CellHead']}
styles='<w:styles xmlns:w="'+ns+'"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'
for name,(size,color,bold) in style_specs.items():
 ppr=''
 if name in ['Title','H1','H2']:ppr+='<w:keepNext/><w:spacing w:before="100" w:after="100"/>'
 if name=='Title':ppr+='<w:jc w:val="center"/>'
 if name in ['P','Small']:ppr+='<w:jc w:val="both"/>'
 if name=='Code':ppr+='<w:keepLines/><w:spacing w:after="100" w:line="240" w:lineRule="auto"/>'
 if name in ['Cell','CellHead']:ppr+='<w:spacing w:after="40" w:before="40" w:line="240" w:lineRule="auto"/>'
 styles+='<w:style w:type="paragraph" w:styleId="'+name+'"><w:name w:val="'+name+'"/><w:pPr>'+ppr+'</w:pPr><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:color w:val="000000"/>'+('<w:b/>' if bold else '')+'</w:rPr></w:style>'
styles+='</w:styles>'

document='<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="'+ns+'" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>'+''.join(body)+'<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:bottom="1440" w:left="1440" w:right="1440"/></w:sectPr></w:body></w:document>'
footer='<w:ftr xmlns:w="'+ns+'"><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:sz w:val="24"/><w:color w:val="000000"/></w:rPr><w:t>IT 405 | Diet Recommendation System | </w:t></w:r><w:fldSimple w:instr="PAGE"/></w:p></w:ftr>'
base='http://schemas.openxmlformats.org/package/2006/'
rels='<Relationships xmlns="'+base+'relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>'
types='<Types xmlns="'+base+'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+''.join('<Override PartName="/word/'+name+'" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.'+ctype+'+xml"/>' for name,ctype in [('document.xml','document.main'),('styles.xml','styles'),('footer1.xml','footer')])+'</Types>'
path=Path('docs/Project_Documentation_Academic.docx')
with ZipFile(path,'w',ZIP_DEFLATED) as z:
 for name,data in {'[Content_Types].xml':types,'_rels/.rels':'<Relationships xmlns="'+base+'relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/document.xml':document,'word/styles.xml':styles,'word/footer1.xml':footer,'word/_rels/document.xml.rels':rels}.items():ET.fromstring(data);z.writestr(name,data.encode('utf-8'))
# Keep an easy-to-regenerate plain data source for the editable draft.
import json
Path('docs/documentation-content.json').write_text(json.dumps(pages,indent=2),encoding='utf-8')
print(path.resolve())
