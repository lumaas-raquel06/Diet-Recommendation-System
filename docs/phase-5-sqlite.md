# Local SQLite data

The mobile app opens `diet-recommendation.db` with expo-sqlite on the device and initializes version 3 of the schema. Earlier profile data is retained while new tables are added. Finish the five-step setup and tap **Save profile** to store the profile, required height and weight, preferences, declared allergies and budget. The optional profile photo is copied to the app's local document storage, with its filename stored in SQLite; it is not sent to the recommendation API. Existing profiles without measurements still open, but need both values before saving or generating a plan. BMI is calculated locally as kg divided by meters squared and is informational only; it is not sent to the recommendation API. Adult categories are shown only when the entered age is at least 20, following [CDC adult BMI categories](https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html). BMI is a screening measure, not a diagnosis. The screen reports errors if saving fails. Other allergies are stored but cannot yet be screened by the Prolog model.

The database contains tables for profiles, preferences, allergies, budgets, saved meals and plans, plan items, history and grocery checklists. Foreign keys and parameterized values are used; profile updates are transactional. A serialized repository exposes storage operations for the future integration. Creating and displaying real saved meals/plans, history and grocery checklists in the app is not connected yet. Recommendations remain in Prolog.

## Check on a phone

1. Reload the project in Expo Go. Choose Get started and open the setup form.
2. Enter a name, select allergies or no known allergies, set a budget, and complete the review page. Tap **Save profile**.
3. Close and reopen the project in Expo Go. Open Profile and check that the name, allergy selection and budget are still present. For more details, open the relevant setup steps.
4. Change a value, finish the review again, and reopen the project to check the update.

Data belongs to the app's local storage and is not synchronized across devices. Removing Expo Go or its data can remove the local database. No encryption or backup is implemented; use demonstration information.

## Verification

`node --test tests/sqlite_repository.test.cjs` from the project root ran five repository tests on Node 25.5.0 using Node's SQLite implementation, including validation, rollback, foreign keys and storage operations. This is not a test of expo-sqlite on an actual phone. Physical-device persistence and error handling must still be checked. The current Node release is outside the installed Expo packages' supported range; use a compatible Node 24 release for Expo development.
