from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from xml.sax.saxutils import escape

content = r'''TITLE|Knowledge-Based Diet Recommendation System
SUBTITLE|Video Presentation Script - 7 Members
BODY|English-Bisaya | Suggested duration: 10-14 minutes
BODY|Replace the group number, member names, and instructor name before recording. Sample outputs were verified against the current knowledge base; rerun the queries if the facts or rules change.
H1|Preparation before recording
BODY|Start the Prolog backend and Expo first. Open the mobile app, VS Code, and a separate SWI-Prolog console application. Keep the GitHub repository and documentation ready.
H2|Terminal 1 - Prolog backend
ACTION|WHERE: VS Code Terminal, using Command Prompt (CMD), from the project root.
CODE|cd C:\Diet-Recommendation-System
CODE|"C:\Program Files\swipl\bin\swipl.exe" -q -s backend/server.pl -g "start_server('0.0.0.0',8080),thread_get_message(stop)"
BODY|Keep this terminal running. Paste the SWI-Prolog command as one line.
H2|Terminal 2 - Expo
ACTION|WHERE: A second CMD terminal in VS Code. Use the laptop's current Wi-Fi IPv4 address. The address below was the last verified address, and may change.
CODE|cd C:\Diet-Recommendation-System\frontend
CODE|set REACT_NATIVE_PACKAGER_HOSTNAME=10.64.121.49
CODE|npx expo start --go --lan
BODY|Ensure frontend/.env uses the same current laptop IP with port 8080. Scan the current QR code using Expo Go.
H2|Load the knowledge base for direct queries
ACTION|WHERE: Separate SWI-Prolog application, at its query prompt.
CODE|consult('C:/Diet-Recommendation-System/backend/main.pl').
OUTPUT|true.
BODY|Do not type ?- because it is already the console prompt. End each query with a period. Variables do not persist across separate queries. Press Enter after an answer if you do not need another solution.
H1|Member 1 - Introduction and system flow
ACTION|SHOW: Title slide, member names, and architecture diagram.
SAY|Good day, Sir! We are Group ___, and our project is the Knowledge-Based Diet Recommendation System.
SAY|Our mobile application recommends meal combinations based on budget, declared food allergies, preferences, cooking time, and servings.
SAY|Expo provides the interface, SWI-Prolog performs the reasoning, and SQLite stores local profiles and saved plans.
CODE|User preferences -> API request -> Prolog facts and rules
CODE|-> Matching meal plan -> Mobile display -> Optional saving
SAY|I am [Name]. Together with [introduce the other members], we will demonstrate the application, explain its rules, and execute queries directly in SWI-Prolog.
SAY|Let us begin with the mobile workflow.
H1|Member 2 - Actual mobile demonstration
ACTION|SHOW: Mobile Home, then tap Generate plan.
BODY|Sample inputs: Name: Demo User; Age: 22; Allergy: Wheat; Budget: PHP 300 daily; Cuisine: Filipino; Food groups: Any (none selected); Cooking time: Any (blank); Servings: 1. Height and weight are optional.
SAY|I am [Name]. These are our sample preferences. The user reviews the information before pressing Generate plan.
SAY|Height and weight are optional. BMI is displayed for information only and does not influence the recommendation.
ACTION|DO: Complete the setup, show Review your plan, tap Generate plan, show the generated modal, and tap Okay.
SAY|The app sends the preferences to Prolog. These are the returned meals, with an estimated cost of ___ pesos and ___ pesos remaining.
BODY|Read the actual amounts on the mobile screen. Do not assume PHP 235, because mobile daily generation randomizes candidate order.
ACTION|SHOW IN VS CODE: frontend/src/services/api.js - optionsFromProfile() and generatePlan().
SAY|These functions map the form inputs and send the request to the backend. Next, we will explain the knowledge used to produce the result.
H1|Member 3 - Knowledge base and facts
ACTION|SHOW IN VS CODE: backend/foods.pl and the fact below.
CODE|meal(b01,'Arroz caldo',breakfast,filipino,55,35,
CODE|     chicken_rice,[grain,protein,vegetable]).
SAY|I am [Name]. Each meal fact contains an ID, name, category, cuisine, estimated price, cooking time, recipe key, and food groups.
H2|Query 1 - Retrieve one meal
ACTION|RUN IN: SWI-Prolog console.
CODE|once(foods:meal(
CODE|    b01,Name,Category,Cuisine,Price,Minutes,Recipe,Groups
CODE|)).
BODY|Expected variable values (the console may format them differently):
OUTPUT|Name = 'Arroz caldo'
OUTPUT|Category = breakfast
OUTPUT|Cuisine = filipino
OUTPUT|Price = 55
OUTPUT|Minutes = 35
OUTPUT|Recipe = chicken_rice
OUTPUT|Groups = [grain,protein,vegetable]
SAY|This demonstrates unification. Prolog matches b01 with a record and binds its information to the variables.
ACTION|SHOW IN VS CODE: backend/dataset_foods.pl and the dataset wrapper in foods.pl.
SAY|Our current knowledge base contains 150 meals, including manually defined and dataset-derived facts. Dataset facts supply information; the rules determine which meals qualify.
BODY|Current breakdown: 88 manual demonstration records and 62 dataset-derived records. Not all records qualify for every allergy request.
H1|Member 4 - Allergy reasoning
ACTION|SHOW IN VS CODE: backend/ingredients.pl, then backend/allergens.pl - meal_allergens/2 and screened/2.
SAY|I am [Name]. The system checks modeled ingredients, not only meal names. Chicken adobo uses soy sauce, which is mapped to soy and wheat.
H2|Query 2 - Derive allergen entries
ACTION|RUN IN: SWI-Prolog console.
CODE|once(allergens:meal_allergens(l05,Allergens)).
OUTPUT|Allergens = [chicken,soy,wheat].
H2|Query 3 - Reject a conflicting meal
CODE|once(allergens:screened(l05,[wheat])).
OUTPUT|false.
H2|Query 4 - Check a different meal
CODE|once(allergens:screened(l01,[wheat])).
OUTPUT|true.
SAY|Adobo fails the modeled wheat screening, while chicken tinola passes. This demonstrates rejecting a conflicting candidate.
SAY|The rule uses negation as failure to check that no modeled conflict is found. This does not guarantee real-world absence of allergens or cross-contact.
ACTION|POINT TO THIS CONDITION IN allergens.pl:
CODE|\+ (member(A,Declared), conflicts(A,Found))
ACTION|SHOW IN VS CODE: backend/rules.pl - eligible/3.
SAY|Eligibility also checks cuisine, cooking time, food groups, and meal category.
BODY|For explanation: no selected food groups means no restriction. Selected groups require at least one overlap. Imported recipes flagged with unreviewed ingredient details are excluded whenever allergies are declared.
H1|Member 5 - Budget reasoning
ACTION|SHOW IN VS CODE: backend/budget.pl - plan_cost/3 and within_budget/3.
SAY|I am [Name]. Prolog adds the selected meal prices and multiplies the sum by servings.
H2|Query 5 - Total and remaining budget
ACTION|RUN IN: SWI-Prolog console.
CODE|budget:plan_cost([b01,l01,d02,s01],1,Total),
CODE|Remaining is 300-Total.
OUTPUT|Total = 235,
OUTPUT|Remaining = 65.
SAY|The prices are 55, 80, 80, and 20 pesos. Their sum is 235, leaving 65 pesos from the 300-peso budget.
H2|Query 6 - Two servings
CODE|budget:plan_cost([b01,l01,d02,s01],2,Total).
OUTPUT|Total = 470.
H2|Query 7 - Budget check
CODE|budget:within_budget([b01,l01,d02,s01],2,300).
OUTPUT|false.
SAY|For two servings, this combination costs 470 pesos and fails the 300-peso constraint. These prices are demonstration estimates.
BODY|Code explanation: plan_cost/3 uses maplist/3, sum_list/2, and arithmetic. within_budget/3 checks Total =< Budget. The budget covers all requested servings in the selected period.
H1|Member 6 - Recommendation and search
ACTION|SHOW IN VS CODE: backend/main.pl - recommend/3; backend/meal_planner.pl - daily_plan/2 and day/3.
SAY|I am [Name]. The daily planner selects an eligible breakfast, lunch, dinner, and snack, then checks the budget.
H2|Query 8 - Direct recommendation
ACTION|RUN IN: SWI-Prolog console.
CODE|once(recommend(
CODE|    daily,
CODE|    opts(300,1,[wheat],filipino,[],any),
CODE|    Result
CODE|)).
OUTPUT|Result = ok([b01,l01,d02,s01]).
SAY|These options mean 300 pesos, one serving, wheat allergy, Filipino cuisine, unrestricted food groups, and unrestricted cooking time.
H2|Query 9 - Resolve the meal IDs
CODE|findall(
CODE|    Category-Name-Price,
CODE|    (member(Id,[b01,l01,d02,s01]),
CODE|     foods:meal(Id,Name,Category,_,Price,_,_,_)),
CODE|    Meals
CODE|).
OUTPUT|Meals = [
OUTPUT|    breakfast-'Arroz caldo'-55,
OUTPUT|    lunch-'Chicken tinola with rice'-80,
OUTPUT|    dinner-'Tinolang manok dinner'-80,
OUTPUT|    snack-'Fresh banana'-20
OUTPUT|].
SAY|Prolog uses backtracking to explore other combinations when a choice fails. List processing handles the selected meals.
SAY|For weekly plans, week/6 uses recursion to build seven days, track used IDs, and deduct costs.
ACTION|SHOW IN VS CODE: weekly_plan/2, the recursive week/6 clause, and its base case:
CODE|week(0,_,_,_,_,[]).
SAY|Mobile daily results may differ because candidate order is randomized, but the implemented constraints still apply.
BODY|If asked: matching plans are not necessarily optimal or nutritionally complete. Weekly uniqueness applies to meal IDs, not necessarily different recipe templates.
H1|Member 7 - Saving, tests, and closing
ACTION|SHOW ON MOBILE: Grocery list, return to plan, Save this plan, confirmation, Yes save, then Saved tab.
SAY|I am [Name]. The user can inspect the grocery list and optionally save the plan. Saving stores it in SQLite. Home shows the latest generated plan; Saved contains plans the user chose to keep.
H2|Query 10 - Valid request with no matching solution
ACTION|RUN IN: SWI-Prolog console.
CODE|once(recommend(
CODE|    daily,opts(1,1,[wheat],filipino,[],any),Result
CODE|)).
OUTPUT|Result = no_matching_plan.
SAY|The request is valid, but no complete combination fits one peso.
H2|Query 11 - Invalid request
CODE|recommend(
CODE|    daily,opts(0,1,[wheat],filipino,[],any),Result
CODE|).
OUTPUT|Result = error(invalid_options).
SAY|Zero violates the positive-budget rule. Invalid input is different from having no matching solution.
H2|Test evidence
ACTION|SHOW: Test table with actual results. Include it in the documentation too.
TEST|Retrieve b01|Arroz caldo facts
TEST|Adobo with wheat allergy|false
TEST|Tinola with wheat allergy|true
TEST|Sample plan, one serving|PHP 235
TEST|Sample plan, two servings within PHP 300|false (cost PHP 470)
TEST|Daily budget PHP 1|no_matching_plan
TEST|Daily budget PHP 0|error(invalid_options)
ACTION|SHOW: GitHub, documentation, actual contributions, and sources.
SAY|Our documentation includes run instructions, actual test results, team contributions, dataset references, libraries, and AI assistance.
SAY|The system is limited by its stored knowledge. Prices and ingredients require verification, and it does not prescribe medical diets.
SAY|Through these demonstrations, we showed facts, rules, unification, negation, list processing, backtracking, and recursion. Thank you, Sir!
H1|Recording checklist and rubric coverage
BODY|Order: Introduction -> mobile input/output -> facts -> allergy rules -> budget rules -> recommendation search -> saving and failure tests -> closing.
BODY|Prolog reasoning (40 points): Members 3-6 explain actual predicates, queries, and programming concepts. Correctness (20): show actual calculations and results. Features (15): demonstrate the working mobile flow. Testing/documentation (10): show at least five documented tests including unsuccessful cases. Individual understanding (15): all seven members explain their assigned part.
BODY|For every demonstration, explain: input -> fact or rule -> actual output -> why that output occurs. Do not just read code. Use demo personal information and readable screen font sizes.
BODY|Do not include an unresolved notification feature as a working demonstration. Presentation assignments should not be misrepresented as actual implementation contributions.
'''

def paragraph(text, style='Normal'):
    runs=[]
    for i,line in enumerate(text.split('\n')):
        if i:runs.append('<w:r><w:br/></w:r>')
        runs.append('<w:r><w:t xml:space="preserve">'+escape(line)+'</w:t></w:r>')
    return '<w:p><w:pPr><w:pStyle w:val="'+style+'"/></w:pPr>'+''.join(runs)+'</w:p>'

def table(rows):
    cells=[]
    for row in [('Test','Actual result')]+rows:
        cells.append('<w:tr>'+''.join('<w:tc><w:tcPr><w:tcW w:w="4700" w:type="dxa"/></w:tcPr>'+paragraph(x)+'</w:tc>' for x in row)+'</w:tr>')
    return '<w:tbl><w:tblPr><w:tblW w:w="9400" w:type="dxa"/><w:tblBorders>'+''.join('<w:'+x+' w:val="single" w:sz="4" w:color="B8CBBB"/>' for x in ['top','left','bottom','right','insideH','insideV'])+'</w:tblBorders></w:tblPr>'+''.join(cells)+'</w:tbl>'

styles={'TITLE':'Title','SUBTITLE':'Subtitle','H1':'Heading1','H2':'Heading2','BODY':'Normal','ACTION':'Action','SAY':'Speech','CODE':'Code','OUTPUT':'Output'}
body=[];lines=content.splitlines();i=0
while i<len(lines):
    if not lines[i]:i+=1;continue
    kind,text=lines[i].split('|',1)
    if kind=='TEST':
        rows=[]
        while i<len(lines) and lines[i].startswith('TEST|'):
            _,a,b=lines[i].split('|',2);rows.append((a,b));i+=1
        body.append(table(rows));continue
    if kind in ['CODE','OUTPUT']:
        group=[text];i+=1
        while i<len(lines) and lines[i].startswith(kind+'|'):
            group.append(lines[i].split('|',1)[1]);i+=1
        body.append(paragraph('\n'.join(group),styles[kind]));continue
    body.append(paragraph(text,styles[kind]));i+=1
ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main'
doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="'+ns+'"><w:body>'+''.join(body)+'''<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/><w:footerReference w:type="default" r:id="rId2" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/></w:sectPr></w:body></w:document>'''
stylexml='''<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="'''+ns+'''">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:color w:val="174B24"/><w:sz w:val="40"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:basedOn w:val="Normal"/><w:rPr><w:sz w:val="28"/><w:color w:val="526A56"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="300" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="174B24"/><w:sz w:val="30"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="180" w:after="100"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Action"><w:name w:val="Screen action"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/></w:pPr><w:rPr><w:b/><w:color w:val="205B66"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Speech"><w:name w:val="Narration"/><w:basedOn w:val="Normal"/><w:pPr><w:ind w:left="180"/><w:pBdr><w:left w:val="single" w:sz="12" w:space="8" w:color="A5C59A"/></w:pBdr></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Code"><w:name w:val="Query or command"/><w:basedOn w:val="Normal"/><w:pPr><w:keepLines/><w:shd w:fill="EFF3EF"/><w:spacing w:before="80" w:after="120" w:line="240" w:lineRule="auto"/></w:pPr><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="18"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Output"><w:name w:val="Expected output"/><w:basedOn w:val="Code"/><w:pPr><w:shd w:fill="F3F6FC"/></w:pPr><w:rPr><w:color w:val="23456D"/></w:rPr></w:style>
</w:styles>'''
rels='''<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>'''
types='''<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>'''
footer='<?xml version="1.0" encoding="UTF-8"?><w:ftr xmlns:w="'+ns+'"><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t>Video Presentation Script | Page </w:t></w:r><w:fldSimple w:instr="PAGE"/></w:p></w:ftr>'
output=Path('docs/Video-Presentation-Script-7-Members.docx')
with ZipFile(output,'w',ZIP_DEFLATED) as z:
    for name,data in {'[Content_Types].xml':types,'_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/document.xml':doc,'word/styles.xml':stylexml,'word/_rels/document.xml.rels':rels,'word/footer1.xml':footer}.items():z.writestr(name,data.encode('utf-8'))
# Verify package integrity and that all generated XML is well formed.
import xml.etree.ElementTree as ET
with ZipFile(output) as z:
    assert z.testzip() is None
    for name in z.namelist(): ET.fromstring(z.read(name))
    text=''.join(ET.fromstring(z.read('word/document.xml')).itertext())
    for n in range(1,8): assert 'Member '+str(n)+' -' in text
    for n in range(1,12): assert 'Query '+str(n)+' -' in text
print(str(output.resolve()))
print('Verified: valid ZIP/XML, all 7 member sections and all 11 queries present.')
