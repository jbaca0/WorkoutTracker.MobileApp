# Deployment

```
Pull request -> checks -> merge -> EAS builds the dev app -> TestFlight -> you try it
                                                                             |
                              production app on TestFlight <- you promote that build
```

| | Dev | Production |
| --- | --- | --- |
| Name on the phone | WT Dev | WorkoutTracker |
| Bundle ID | `com.jacobbaca.workouttracker.dev` | `com.jacobbaca.workouttracker` |
| Server | `build.dev.env` in `eas.json` | `build.production.env` in `eas.json` |
| Released by | Merging to `main` | Running **Promote to production** |

They are separate apps, so both can be installed at once.

## Everyday use

1. Open a pull request. It is linted, type checked, tested and bundled.
2. Merge it. EAS builds the dev app and sends it to TestFlight. Progress is on expo.dev; the GitHub
   run only shows that the build was queued.
3. Try it on your phone. TestFlight shows its version as `1.0.0 (12)`; 12 is the build number.
4. On GitHub, open **Actions > Promote to production > Run workflow** and enter the build number.

Promoting builds the production app from the same commit. It is a new build rather than the same file,
because the bundle ID and server address are baked into each app. Only dev builds that came from a
passing run on `main` are accepted.

Production goes to TestFlight, not the public App Store. A build can be submitted for App Store
review from App Store Connect.

## Limits

The Expo free plan allows 15 iOS builds a month. Every merge uses one and every promotion uses another.
Merges that only change Markdown, tests or `.github` are skipped.

## Setup

Use the pinned CLI version so it matches the workflows.

### Dev

1. Log in and create the EAS project. `init` ends with an error because it cannot edit
   `app.config.ts`; paste the project ID it prints into `EAS_PROJECT_ID` there and commit it:

   ```bash
   npx eas-cli@28.5.0 login
   npx eas-cli@28.5.0 init
   ```

2. Do the first build by hand. It asks you to sign in to Apple, then creates the signing
   certificate, the App Store Connect app and the API key that later runs use:

   ```bash
   npx eas-cli@28.5.0 build --platform ios --profile dev --auto-submit
   ```

3. In App Store Connect, open the app's **App Information**, copy its **Apple ID** number, and set it
   in `eas.json` as `"ascAppId"` under `submit.dev.ios`.
4. Create an access token at expo.dev under **Account settings > Access tokens** and save it as a
   GitHub Actions secret named `EXPO_TOKEN`.
5. Install TestFlight on your phone and accept the invitation.

### Production

Do this once the production server exists.

1. Add its address to `eas.json` as `EXPO_PUBLIC_SERVER_URL` under `build.production.env`. Production
   builds fail until this is set to something other than the dev server.
2. Repeat dev steps 2 and 3 with `--profile production` and `submit.production.ios`.
3. Merge, try the new dev build, and promote it.
