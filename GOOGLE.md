# Google setup for Orbit+

YouTube links work without Google credentials. Google account features stay hidden until configured.

1. In one Google Cloud project, enable [People API](https://console.cloud.google.com/apis/library/people.googleapis.com) and [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com).
2. Set up Google Auth Platform branding, support email and audience. For an external app in testing, add your Google email under Audience → Test users.
3. Under Data Access, add `openid`, `email`, `https://www.googleapis.com/auth/userinfo.profile` and `https://www.googleapis.com/auth/youtube.readonly`. YouTube read access may require Google verification for public release. No contacts scope is needed.
4. Create a [Web application OAuth client](https://console.cloud.google.com/auth/clients). Under Authorized JavaScript origins add `https://tom9248.github.io` without the project path. The popup flow requires no redirect URI. This origin is shared by other projects hosted on that GitHub Pages account. Use a dedicated origin for production if those projects have different trust levels.
5. Set clientId in google.js to the public ID ending in .apps.googleusercontent.com. Never include a client secret in the website. Bump the google.js script version in index.html when changing configuration.
6. In Settings, review the imported display name before saving. In Home → YouTube, select a liked video to add its URL to the draft. Review your audience before sharing. The browser uses separate permissions for these actions and keeps the Google access tokens out of Orbit+ storage.

## Server work required before enabling Google login

The separate Orbit+ account service must support two POST actions at /api/mobile. Keep loginEnabled false until these are implemented and tested.

- googleChallenge returns a random nonce with at least 256 bits of entropy. Store it with a short expiration and rate limit requests.
- googleLogin receives credential and nonce. Verify the Google ID token with a supported server library, checking signature, issuer, audience against the configured web client ID, expiration and the signed nonce. Atomically consume the matching unexpired challenge once. Reject invalid or replayed credentials.
- Identify accounts by Google's verified subject. Never merge accounts by email alone. Require an authenticated linking flow for existing profiles. Return a fresh Orbit+ session token in the same format as email login. Keep Google tokens out of logs.

Test sign-in, account setup, logout and challenge replay before release.
