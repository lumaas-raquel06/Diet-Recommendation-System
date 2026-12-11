# Phase 3: development HTTP API

The SWI-Prolog API uses unverified demonstration data. It has no authentication or encryption; use only a trusted private network and demonstration data. It is not suitable for deployment or health or allergy decisions. Ingredient screening cannot guarantee the absence of cross-contact. See [Phase 2](phase-2.md) for data limitations.

## Start and test

In a Windows terminal from the project root:

```cmd
swipl -q -s backend/server.pl -g "start_server(8080),thread_get_message(stop)"
```

The server stays open without printing a startup message. Open a second terminal and run:

```cmd
curl.exe http://127.0.0.1:8080/api/health
swipl -q -s tests/api_tests.pl -g run_tests -t halt
swipl -q -s tests/prolog_tests.pl -g run_tests -t halt
```

The health response has `"status":"ok"`. Stop the server in its terminal with Ctrl+C. The default listens only on the computer itself; a phone cannot reach `127.0.0.1` on the computer. For future phone integration, run `ipconfig` to find the Windows computer's private Wi-Fi IPv4 address, then replace the example below with that address:

```cmd
swipl -q -s backend/server.pl -g "start_server('192.168.1.100',8080),thread_get_message(stop)"
```

Put the same address in `frontend/.env` using `EXPO_PUBLIC_API_BASE_URL=http://192.168.1.100:8080`. The phone and computer need to be on the same Wi-Fi; Windows Firewall may require a private-network rule. Do not open the server to the internet. Expo integration is not implemented yet.

## Endpoints

All responses are JSON for the listed endpoints. All prices are illustrative Philippine pesos; quantities are per serving unless noted.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Server status and demonstration-data notice |
| GET | `/api/meals` | All meals; optional `?category=breakfast`, `lunch`, `dinner`, or `snack` |
| GET | `/api/meal?id=b01` | Meal details; 404 for an unknown ID |
| POST | `/api/plans/daily` | One matching daily plan |
| POST | `/api/plans/weekly` | One seven-day plan; budget covers the entire week |
| POST | `/api/plans/alternative` | Alternative plan; add `kind` (`daily` or `weekly`) and `offset` (1–10) to the plan request |
| POST | `/api/grocery` | Consolidated ingredients and estimated whole-meal total |

Plan request example (all fields required):

```json
{"budget":300,"servings":1,"allergies":["eggs"],"cuisine":"filipino","groups":[],"max_minutes":"any"}
```

For example, in Windows **cmd**:

```cmd
curl.exe -X POST http://127.0.0.1:8080/api/plans/daily -H "Content-Type: application/json" -d "{\"budget\":300,\"servings\":1,\"allergies\":[\"eggs\"],\"cuisine\":\"filipino\",\"groups\":[],\"max_minutes\":\"any\"}"
```

`allergies` must use supported atoms listed in [Phase 2](phase-2.md); unsupported allergens produce HTTP 400 rather than being ignored. `groups` is empty for no filter or contains the supported food-group names. `max_minutes` is `"any"` or a positive integer. Servings must be 1–20 and budget greater than zero and at most 1,000,000. A successful match has `status: "ok"`, an array of days with meal details, cost and budget summary. If no plan satisfies the constraints, HTTP 200 returns `status: "no_matching_plan"`; allergies and budget are never relaxed. Alternative offsets may also return no match if there are no more solutions.

Daily generation randomizes the Prolog candidate order. For daily alternatives, clients may send `previous_ids`, an array of four known meal IDs; the backend first looks for a valid plan whose recipe templates differ from the previous plan and falls back to a different valid combination when needed. Identical plans across users remain possible. Weekly generation still uses ordered backtracking and does not use `previous_ids`.

Grocery request example: `{"meal_ids":["b01","b02"],"servings":2}`. Only known IDs are accepted, with at most 28 meals. Item-level prices are unavailable; the response marks this explicitly and returns the estimated total for the meals instead.

Errors from the documented handlers have the shape `{"error":{"code":"...","message":"..."}}`. Invalid input is HTTP 400, an unknown meal is 404, a wrong method is 405, and a search exceeding ten seconds is 503. Unrecognized paths are handled by SWI-Prolog's default dispatcher and may return a non-JSON 404. The timeout bounds search work; it does not imply the constraints are impossible.

## Verification

On SWI-Prolog 10.0.2, all 15 API integration tests passed, and an independently started server returned HTTP 200 for `/api/health`. These tests run against an ephemeral loopback server and do not demonstrate phone connectivity. Keep the standalone Prolog tests as well.
