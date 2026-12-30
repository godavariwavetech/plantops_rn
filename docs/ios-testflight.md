# iOS TestFlight setup

## Once, in the Apple account

1. Developer portal → Identifiers: register an App ID (for example `com.godavariwave.plantops`). No extra capabilities are needed.
2. App Store Connect → Apps → New App: create **PlantOps** with that bundle ID. The upload fails without this record.
3. Developer portal → Certificates: an **Apple Distribution** certificate, exported with its private key as `.p12`.
4. Developer portal → Profiles: an **App Store Connect** profile for that App ID and certificate (`.mobileprovision`).
5. App Store Connect → Users and Access → Integrations: an API key with the **App Manager** role. Note the Key ID and Issuer ID and download the `.p8` (only offered once).

## GitHub secrets

Repository → Settings → Secrets and variables → Actions.

| Secret | Value |
|---|---|
| `IOS_DIST_P12_BASE64` | the `.p12`, base64 encoded |
| `IOS_DIST_P12_PASSWORD` | the password set when exporting it |
| `IOS_PROFILE_BASE64` | the `.mobileprovision`, base64 encoded |
| `ASC_KEY_ID` | API Key ID |
| `ASC_ISSUER_ID` | Issuer ID |
| `ASC_KEY_P8` | the whole text of the `.p8` |

From Git Bash, in the folder holding the files:

```sh
base64 -w0 dist.p12 | gh secret set IOS_DIST_P12_BASE64
base64 -w0 PlantOps.mobileprovision | gh secret set IOS_PROFILE_BASE64
gh secret set ASC_KEY_P8 < AuthKey_XXXXXXXXXX.p8
gh secret set IOS_DIST_P12_PASSWORD
gh secret set ASC_KEY_ID
gh secret set ASC_ISSUER_ID
```

Do not commit any of these files.

## Release

Actions → **iOS TestFlight** → Run workflow. The team ID and bundle ID come from the profile, and the build number is the run number. The version (1.2) is `MARKETING_VERSION` in the Xcode project.

No certificate yet? A signing request can be made on Windows with `openssl`; no Mac is needed.
