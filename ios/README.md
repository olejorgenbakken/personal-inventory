# iPhone app

Native SwiftUI client for iOS 17+. It uses the same Supabase Auth accounts and RPCs as the web app.

- `InventoryCore/`: models, RPC contracts and screen logic. No UI or Supabase dependency, so it also tests on Linux.
- `PersonalInventory/`: SwiftUI screens and the Supabase implementation.
- `PersonalInventoryUITests/`: UI flows and accessibility audits against synthetic fixtures.

## Run

Requires a Mac with Xcode 16.4 or newer.

```sh
brew install xcodegen
cp ios/Local.xcconfig.example ios/Local.xcconfig   # publishable key and Apple team ID
xcodegen generate --spec ios/project.yml
open ios/PersonalInventory.xcodeproj
```

Run `xcodegen generate` again after adding files or changing `project.yml`. The generated project is not committed.

## Login setup

Add `party.lmfaole.inventory://auth-callback` to **Authentication > URL Configuration > Redirect URLs** in Supabase.
Without it, Google, GitHub and email links return to the website instead of the app.

Email links must be opened on the iPhone that requested them. Sessions are stored in the Keychain, and logging out
only affects that iPhone.

## Test

```sh
swift test --package-path ios/InventoryCore
xcodebuild test -project ios/PersonalInventory.xcodeproj -scheme PersonalInventory \
  -destination 'platform=iOS Simulator,name=iPhone 17'
```

CI runs both on macOS and uploads screenshots as the `ios-screenshots` artifact.
