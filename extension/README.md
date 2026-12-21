# Save to SkillShelf

A Manifest V3 extension that adds a “Save to SkillShelf” context menu on `skills.sh` pages. Clicking it opens
`<APP_URL>/save?url=<current page>` so the save page resolves the skill for you.

## Install

1. Run `npm run build && npm run start` in the app directory.
2. Open `chrome://extensions`, enable Developer mode, and choose **Load unpacked**.
3. Select this `extension/` directory.
4. Open the extension's options page and set `APP_URL` to your app's origin. It defaults to `http://localhost:3000`.
5. Right-click any skills.sh page and choose **Save to SkillShelf**.

The extension stores only the app URL in `chrome.storage.local`. It sends no credentials and makes no API calls.
