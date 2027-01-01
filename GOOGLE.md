# Google setup for Orbit+

YouTube links work without Google credentials. Google account features stay hidden until configured.

1. In one Google Cloud project, enable [People API](https://console.cloud.google.com/apis/library/people.googleapis.com) and [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com).
2. Set up Google Auth Platform branding, support email and audience. For an external app in testing, add your Google email under Audience → Test users.
3. Under Data Access, add `openid`, `email`, `https://www.googleapis.com/auth/userinfo.profile` and `https://www.googleapis.com/auth/youtube.readonly`. YouTube read access may require Google verification for public release. No contacts scope is needed.
4. Create a [Web application OAuth client](https://console.cloud.google.com/auth/clients). Under Authorized JavaScript origins add `https://tom9248.github.io` without the project path. The popup flow requires no redirect URI. This origin is shared by other projects hosted on that GitHub Pages account. Use a dedicated origin for production if those projects have different trust levels.
5. Set clientId in google.js to the public ID ending in .apps.googleusercontent.com. Never include a client secret in the website. Bump the google.js script version in index.html when changing configuration.
6. In Settings, review the imported display name before saving. In Home → YouTube, select a liked video to add its URL to the draft. Review your audience before sharing. The browser uses separate permissions for these actions and keeps the Google access tokens out of Orbit+ storage.

## Independent Google accounts

Google sign-in on the login screen or in Settings uses the Orbit+ account service at https://orbit-plus-api.nurturingtomato512.chatgpt.site. The API verifies a Google ID token and single-use challenge. A separate session in this tab opens google.html. Google profiles, posts, likes and comments are independent of the original service. No email-based merging or migration takes place. Public posts are visible to signed-in members of the new feed. Only me posts are visible to their author. Sign out to revoke this session.

Use the original email or device flow for the original account, media and other features. If Google Cloud is still in testing, use an authorized test account.
