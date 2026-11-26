
































To make it installable

Run eas build -p android --profile preview. The README has the full steps, including setting "buildType": "apk" in eas.json to get an installable .apk.
Before building, replace support@example.com in app/settings.tsx and the com.yourname package id in app.json.
