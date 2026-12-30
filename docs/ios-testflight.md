# iOS TestFlight

Signing uses Apple's cloud-managed certificate, so only an App Store Connect API key is needed.

## Once, in the Apple account

- Bundle ID `com.plantops` (registered).
- App Store Connect → Apps → **+** → New App: platform iOS, bundle ID `com.plantops`. This cannot be done through the API, and the upload fails without it.

## GitHub secrets

| Secret | Value |
|---|---|
| `APPLE_TEAM_ID` | Apple Developer team ID |
| `ASC_KEY_ID` | API Key ID |
| `ASC_ISSUER_ID` | Issuer ID |
| `ASC_KEY_P8` | the whole text of the `.p8` |

Never commit the `.p8`.

## Release

Actions → **iOS TestFlight** → Run workflow. The build number is the run number; the version is `MARKETING_VERSION` in the Xcode project.
