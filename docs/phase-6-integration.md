# Phase 6: mobile API connection

The mobile app calls the Prolog HTTP API for meal data, recommendations and grocery totals. The server performs recommendation decisions. The frontend validates input and blocks generation if another unsupported allergy is declared; it must never omit that allergy and proceed. Data is a prototype and is not suitable for actual food or allergy decisions. Meal descriptions, recipes, preparation steps, allergens and prices require verification; cross-contact is not represented.

## Run on the current Windows Wi-Fi network

The local, ignored `frontend/.env` was configured with the Wi-Fi address observed during development. This address can change. Run `ipconfig` and find the active **Wi-Fi IPv4 Address**, then make sure `.env` contains `EXPO_PUBLIC_API_BASE_URL=http://YOUR_WIFI_IP:8080`. Use the same address in the Prolog command below. This is the laptop address, not the phone address; never use localhost on the phone.

Terminal 1, from the project root (replace the sample address):

```cmd
cd /d D:\Diet-Recommendation-System
swipl -q -s backend/server.pl -g "start_server('172.17.3.173',8080),thread_get_message(stop)"
```

Terminal 2:

```cmd
cd /d D:\Diet-Recommendation-System\frontend
npx expo start --clear
```

Keep both terminals open. The backend command does not print a ready message. Scan the Expo QR code with the phone; the phone and laptop must be on the same Wi-Fi. In the app complete the setup, save the profile, then tap Generate meal plan. The API can be checked from the laptop using `curl.exe http://172.17.3.173:8080/api/health` (use the current address). Stop each server with Ctrl+C in its own terminal.

The development API has no authentication and uses unencrypted HTTP. Anyone with access to that interface may be able to reach it, and allergy selections and preferences are sent over the network. Use only a trusted private network and demonstration inputs, never expose the server to the internet, and stop it when finished. A campus or public network may isolate devices; Expo's tunnel only connects the Expo development server, not this separate Prolog API. Windows Firewall and phone local-network permissions may affect connectivity.

## Implemented and pending

Daily and weekly generation, alternatives, meal details, food-library search/category filters, grocery totals, saved plans and meal bookmarks are connected. Daily Prolog generation randomizes candidate order, prefers distinct recipe templates within a day, and considers the previous daily plan when available. It falls back to a valid repeated template or plan if constraints leave no varied option. Weekly generation still uses ordered backtracking. Different users can still receive the same plan, especially when choices are constrained. Grocery checkmarks are temporary, and ingredient-level prices and meal photos remain unavailable. Saved plan reopening does not replace the current profile. Unsupported allergies are stored locally but cannot be screened. The server's results are demonstration data, not safe or verified recommendations. No guarantee of cross-contact absence can be made. See [food data verification](food-data-verification.md) for outstanding review and source references.

The API client has tests for payload mapping, unsupported allergy rejection and network failure. SWI-Prolog API tests exercise the server separately. An actual end-to-end request from the user's iPhone remains to be verified; bundle creation alone does not test connectivity or screen behavior.
