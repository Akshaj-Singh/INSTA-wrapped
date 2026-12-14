# Midnight Wrapped

A private, browser-only year in review for Instagram JSON exports. Everything needed by the website is in this folder. There is no account, build, backend or API key.

## Download all slides

On the review page, choose Download all slides (ZIP). To include every available bonus card, enable that checkbox first. Inside the player use Save all ZIP. The file contains numbered 1080 × 1920 PNGs in playback order. No private message excerpts or manually revealed follow lists are included. The current name privacy setting applies. Closing playback or clearing the data cancels a running export. Review downloaded images before posting.

## Google Analytics

The measurement ID is G-SPM4XZD7H8. Publish the site over HTTPS to enable the consent controls. Opening a local file disables analytics. With Allow, the app loads the Google tag into a separate blank same-origin frame, with a fixed page title and the site address stripped of the query and fragment. This keeps automatic form and click listeners away from the review controls. The frame is not a security sandbox. Only use trusted scripts. The Google tag can use cookies and receives ordinary network and browser metadata. Turn off stops subsequent events for this visit. Existing cookies may remain. Choices reset on reload.

The tag config requests a page view. The app sends story_start when playback opens and slides_zip_download when the browser is asked to download a completed ZIP. Neither event includes personal statistics, Instagram file names, accounts or chat contents. The sample also triggers these events. After publishing, open the HTTPS site, allow analytics, play a sample, download the ZIP and check the matching GA4 property in Realtime. A blocker can prevent delivery.

## First run

1. For the quickest route, download the separate Midnight-Wrapped-Plus.html and open it in a current desktop browser. It works offline. Choose **Try sample data**. The intentionally damaged sample entry tests recovery.
2. For your own story, open the in-app guide. Pick JSON, low media quality and the full date range. Choose the original ZIP files together. Keep each part zipped. The exact Instagram menu wording could not be verified against the inaccessible official help page.
3. Check the year, time zone and chat name. If the name is inferred, confirm it by selecting the correct participant before playing. Hiding a person removes all chats containing that name. Hiding a chat removes just its folder. Choose **Apply changes** and then **Play story**. The expandable review panels contain unmasked information.
4. The regular story includes available core slides and fills gaps with bonuses. Select **Include all available bonus slides** to see everything. The sample has 16 core slides and 12 additional cards including profiles. Thin exports give shorter stories.
5. Press Start. Tap the right side to advance or the left side to go back. Hold the slide to pause. On desktop use the arrow keys, Space and Escape. Reduced motion starts in manual mode. Save slide creates a 1080 × 1920 PNG, opening the device share sheet where available. On the last slide choose Finish for replay or deletion.
6. Blurring is on by default for both playback and downloads. A revealed message is excluded from an image unless you confirm inclusion for that save. Blurring changes displayed participant and account labels. It cannot reliably anonymise prose, topics, words or screenshots of the private review. Check each image before sharing.

## Run and edit the website

Extract the entire ZIP and double-click index.html in the Midnight folder. Keep all the files together. For source edits, open the folder in VS Code. Install Live Server by Ritwick Dey. Right-click index.html and choose Open with Live Server. Alternatively run `python3 -m http.server 8000 --bind 127.0.0.1` inside Midnight and visit http://127.0.0.1:8000/. The direct file version loads js/local-app.js, a bundled snapshot. The server version loads js/main.js and reflects source edits.

- Change the title and thresholds in js/config.js. Edit captions, slide titles, personality descriptions and landing copy in js/copy.js. Contextual labels are in the slide modules, review.js and index.html.
- js/zip reads entries, js/parse normalises records and js/stats computes the recap. js/worker.js isolates this work. js/story/slides contains a module per card. js/story/draw.js renders the same canvas for playback and export. js/story/player.js controls timing and interactions.
- Visit tools/make-sample-export.html on the running site. Generate and save both fictional parts. Select both together. For a stress test tick the 100,000-message option. Visit tests/tests.html to rerun 80 browser checks. Use a recent browser with module workers, native raw DEFLATE, Intl.Segmenter and Canvas 2D. Emoji and script appearance depends on available device fonts.

## Publish with GitHub Pages

1. Create a new GitHub repository. A public repository makes the source visible. Never include your personal export, local screenshots or private results.
2. Select Add file, then Upload files. Drag the contents of Midnight into the repository so index.html is at the root alongside js, css, vendor, fonts, tools, tests and moon.svg. Commit to main. Do not upload the project ZIP as your website.
3. Open Settings, then Pages. Under Build and deployment select Deploy from a branch. Choose main and /(root), then Save. Wait for GitHub to display the address. See [GitHub Pages settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
4. Open the HTTPS address on a phone. Try the sample first, test taps and hold, save a slide, then delete the results. Test personal data only on a copy you trust. A host can see ordinary visits and requests for static assets.
5. To update the website, commit changed source files to the same branch, wait for deployment and refresh. The independent HTML snapshot does not change when you update the site.

## Privacy and troubleshooting

The browser retains selected File handles in memory to re-read filters. The worker reads JSON sequentially, skips media and stores normalised messages until analysis. It discards text during analysis except for a short first-message excerpt for up to five profiles. The worker terminates after each run. Only review information, statistics, those excerpts and the masked schema remain in page memory alongside the selected files. Delete terminates work, releases references and object URLs, and clears the page. Closing or refreshing clears results. Original ZIPs, saved PNGs and deliberate clipboard copies remain yours. Recap data is never saved to cookies or browser storage. Optional Google Analytics can set its own cookies.

In Chrome press Command+Option+I on Mac or Ctrl+Shift+I on Windows. Console shows errors. Select Network and clear the list, then load a ZIP. The hosted app loads local JavaScript assets. Without consent there should be no third-party requests. With consent, expect the Google tag and measurement requests. Under Application inspect browser storage. For maximum isolation use the standalone file with the network disconnected.

If the recap is incomplete, check the date range, selected participant, skipped slides, coverage and inspector. The inspector masks unrecognised labels and thread folders. It lists all safe JSON paths, with shared schemas referenced by number. Review its output before copying. Never send the ZIP, raw messages or identifying screenshots. Re-export as JSON if you see only HTML. Download all parts again if damaged. Separate ZIP files are supported, split binary volumes are not.

Limits are 150,000 entries, 32 MiB per JSON entry, a schema depth of 16, 350 paths per schema and an 8 Mi-character inspector budget. Large archives can exceed phone memory even if each entry fits. Use low media quality and narrower dates if needed. Overlapping chat messages across parts are deduplicated by normalised fields. Two independent accounts with identical display names may be indistinguishable inside a single thread. Distinct folders are ranked separately. Unknown schemas, translated system notices, ambiguous shares and unavailable records can affect results.

## Reading the statistics

- The default year maximises sent messages plus post likes and comments. Ties favour the latest year. Coverage spans the first and last dated supported records in local time. Peak hour, month and day streak use the same three activities. Viewing counts are labelled with their own range. Topics and follow-back lists are snapshots.
- Direct chat ranking requires 20 messages each way. Reply medians require 20 changes of speaker per direction with gaps up to 12 hours. A conversation begins with the first record or after six hours. A run counts once when at least three consecutive sends fit in ten minutes before a reply. A session ends after a gap over 15 minutes. The night window runs from midnight until 5 AM.
- Monthly leaders require two exchanges counted as individual messages. Changes compare halves of the time range with at least 50 messages. The laugh estimate counts each incoming message once for a matching reaction or a laugh within two minutes. Emoji windows use the first and last two calendar months. Words must repeat and pass a basic language, name and explicit-word filter. These filters are approximate.
- Personality scores are capped at one. The first maximum wins. Eligibility requires 20 sends plus likes combined, a positive score and three displayable metrics. These are entertainment rules, not psychological assessments.
  1. Reel Courier divides the sent share fraction by the larger of 25% and 1.5 times the mean direct chat share fraction.
  2. Night Owl divides the night fraction of sent messages by 35%.
  3. Yapper uses the smaller of runs per conversation divided by 0.25 and direct sends per conversation divided by 10.
  4. Instant Replier divides 120 seconds by the median reply time, with a one-second floor and the sample rule above.
  5. Professional Lurker divides likes by the larger of 100 and ten times messages sent.
  6. Conversation Starter divides the share of direct conversations opened by you by 75%.

## Content Security Policy in index.html

- default-src 'none' blocks unspecified resource types.
- script-src allows site scripts and the Google tag host.
- worker-src 'self' blob: allows local workers and the embedded offline worker.
- style-src 'self' allows local stylesheets.
- Fonts are local. Image sources also allow the listed Google measurement hosts.
- connect-src limits measurement connections to the listed Google hosts.
- base-uri 'none' prevents URL base changes.
- form-action 'none' prevents form submissions.

A separately served worker has its own policy context. The worker code has no network calls. For additional enforcement configure the host to serve the same policy on worker responses. The offline snapshot uses hashes for inline script and style, a blob worker and embedded data fonts and images.

## Local dependencies

@zip.js/zip.js 2.27.0 native ES module, @fontsource-variable/inter 5.3.2 and @fontsource-variable/unbounded 5.3.1 Latin variable fonts. Licences are included under vendor and fonts. Remaining scripts and artwork are local. Rename the site in js/config.js. Edit copy in js/copy.js. The offline snapshot is independent of edits to the source folder.
