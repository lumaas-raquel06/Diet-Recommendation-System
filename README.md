# Diet Recommendation System

The Diet Recommendation System is a mobile app that generates daily and weekly Filipino meal plans based on the user's budget, number of servings, declared allergies, and food preferences. SWI-Prolog checks these conditions and selects matching meals. The app displays estimated costs and a grocery list, and uses SQLite to store profiles and saved plans on the device.

# Stack: 

React Native and Expo for the mobile app, SWI-Prolog for the recommendation rules and API, and SQLite for local storage. The app sends preferences to Prolog, which finds matching meals and returns the plan.


## Run locally (Windows CMD)
Install Git, SWI-Prolog, Node.js 24.3+ in the 24.x series, and Expo Go. Connect the computer and phone to the same Wi-Fi.

    1. Replace REPOSITORY_URL with this GitHub repo's HTTPS URL, then run:
        git clone REPOSITORY_URL Diet-Recommendation-System
        cd Diet-Recommendation-System\frontend
        npm ci
        copy .env.example .env
    
    Run ipconfig to get your computer's Wi-Fi IPv4 address. Set EXPO_PUBLIC_API_BASE_URL=http://YOUR_LAPTOP_IP:8080 in frontend/.env using that address.

    2. In a second CMD window, open the repository root and start the backend:
        swipl -q -s backend/server.pl -g "start_server('0.0.0.0',8080),thread_get_message(stop)"
    
    3. Back in the frontend CMD window, replace YOUR_LAPTOP_IP and start Expo:
        set "REACT_NATIVE_PACKAGER_HOSTNAME=YOUR_LAPTOP_IP"
        npx expo start --go --lan

    Scan the QR code with Expo Go on Android or the Camera app on iOS.

## Sample ProLog Queries
From the repository root, run swipl -q -s backend/main.pl. These examples use one serving and the same preferences with two different budgets.

    1.  ?- once(recommend(daily, opts(300, 1, [wheat], filipino, [], any), Result)).
    Result = ok([b01, l01, d02, s01]).

    2.  ?- once(recommend(daily, opts(1, 1, [wheat], filipino, [], any), Result)).
    Result = no_matching_plan.