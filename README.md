# Slow Web

[Open Slow Web](https://coolcode.ca/slowweb/) · [Browse the dated task records](https://coolcode.ca/slowweb/records/)

<!-- coolcode:guide -->
Pocket FreeNet fits a Halifax weather report, four ferries, an RPM single and a fictional library swap in 500 bytes. Switch to HTML and see the cost of the links.

Bring a rate from Last-Mile Percentile and replay a transfer against dial-up. At 100 Mbps, a 1 GB file takes 80 seconds. Try the same file on a 56K modem, or change its size and the time available.
Run a 72-line Halifax modem pool, take caller 73 and try adding a sponsored line. Connect a simulated 56K modem and watch the northern lights arrive in strips. Shuffle through illustrated postcards from every province and territory. Race the same bytes over DSL and fibre, try your own speed or turn on the modem tones. The dated receipts below show which tasks worked with JavaScript off.
<!-- /coolcode:guide -->

Slow Web follows everyday tasks on selected public pages from Halifax Transit, CoolCode, Chebucto Community Net, Vancouver Community Network, W3C and NPR. Every homepage result can be read with JavaScript off. The optional browser filters and line-rate selector run locally. The first published collection contains two separate observations on 27 November 2026. Seven tasks were in the first pass and eight in the second. This provides a same-day comparison, not a long-term trend.

## Use a measured rate

Start with [Last-Mile Percentile](https://coolcode.ca/lastmilepercentile/) or [try a 100 Mbps download](https://coolcode.ca/slowweb/#download-mbps=100). A single fragment such as `#upload-mbps=20` sets the modem and file race. Mbps × 1,000 gives kb/s. The opening example uses 1 decimal GB and a minute to show how much arrives before the deadline. Choose another example or edit the size and press **Replay this transfer** to play that size at the chosen rate. Switch to a modem preset to compare, or try a postcard.

The rate link accepts 0.0001 through 100,000 Mbps and up to six decimal places. It is replaced by `#transfer` when read. New **Link to this race** URLs keep the file settings in the fragment too. The browser omits fragments from web requests, but the rate is visible to anyone you share the link with. Older query-based links still load. This is a simulation at steady throughput, with no speed test or real file transfer.

## [Pocket FreeNet](https://coolcode.ca/slowweb/pocket-freenet/)

Open the independent December 14, 2026 edition. The Halifax board starts at 07:30 Atlantic. Change the departure time, switch to Dartmouth, or replace the title, weather and board. Personal text stays in memory until you save the file. File sizes are UTF-8 bytes including markup. At 14.4 kbps the sample takes 500 × 8 / 14,400 = 0.28 seconds before network overhead. Send the actual file size to the Slow Web race or [serve the offline copy with Python](line/README.md). The sample note is fictional.

To rebuild or add a town, edit the cities and date in scripts/pocket-edition.mjs. For each station, save its [ECCC daily records](https://api.weather.gc.ca/collections/climate-daily/items?f=json&CLIMATE_IDENTIFIER=8202251&datetime=2026-12-14%2F2026-12-14&limit=500) as an array of feature properties in a file named for the station ID with a .json suffix. Keep the observations and retrieval date together. Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada).

Use [Halifax Next at 3de64d8](https://github.com/jsdyer/halifaxnext/tree/3de64d830949fbe100d513c7a770fef80d03fd76) for this schedule and [Decade Box at a146ff0](https://github.com/jsdyer/decadebox/tree/a146ff0c0812c587002342e615c31b8a0e1d13b4) for the RPM credits. The service-day calendar and origin sequence supply the ferry timetable. Data under the [Halifax Open Data Licence](https://data-hrm.hub.arcgis.com/pages/open-data-licence). Chart credits adapted from [Wikipedia contributors](https://en.wikipedia.org/wiki/List_of_number-one_singles_of_1995_(Canada)) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Run `node scripts/pocket-edition.mjs /path/to/observations ../halifaxnext ../decadebox web/pocket-freenet/issue-YYYY-MM-DD.json` with a new output filename. Preserve earlier issues. Update the active filename in app.mjs, the dated labels and tests. Regenerate issue.html using buildIssue(data, opening(data)).html from editor.mjs. The static file equality test checks this before publication. Follow the normal offline build, test and Pages procedure below. This is a dated edition, independent of the recurring website checks.

## Run the modem pool

[Take caller 73](https://coolcode.ca/slowweb/modem-pool/). The separate operator view uses Chebucto’s undated historical campaign. Its 72 lines and CAD 60 per month sponsorship are a fixed historical example, independent of the weekly browser measurements. Review the linked original materials before changing the assumptions in web/modem-pool/model.mjs and panel.html. Update examples, unit and browser tests together. Keep the separate December 1995 proposal distinct. Busy callers require manual redial in the model. The optional tone is synthesized locally. Shared links encode only line and caller counts.

## Try the dial-up simulator

Open [the modem](https://coolcode.ca/slowweb/#play) and press **Connect**, or tap any speed to replay the page at that rate. Select **Modem sound** for a short synthesized dial and handshake on rates through 56 kb/s. The panel below the picture names the selected connection. A light and underline mark its current state (ready, loading, paused or done). Pause, resume, restart or run the clock at 10×. This changes playback speed while preserving the selected line rate and simulated transfer time. Each bar shows the fraction that connection could receive by the same simulated time. The clock stops when the selected connection finishes. A custom rate such as 53.2 kb/s can model a particular line. Changing the page size or typing a custom rate resets the clock.

Choose a page with the arrows or the menu. **Shuffle postcards** picks a different Canadian scene, including Yellowknife’s northern lights, a Halifax ferry and a polar bear at Churchill. Reload keeps the selected page. Link to a specific postcard with [a page parameter](https://coolcode.ca/slowweb/?page=moraine#play). **Open postcard** opens its small standalone HTML page. The model counts that file and its original SVG illustration in bytes before compression. Real transfers can use compression and caching.

The other menu groups let you try a measured size or a size of your own. Each complete, nonempty receipt in the latest edition supplies an actual measured byte total and links to that dated record. The themed browser drawings are illustrations. The simulator invents the rendering order. Rates are decimal. For example, 102,847 bytes at 56 kb/s takes about 14.7 seconds before overhead. The sound plays over the transfer and adds no setup time. Reduced-motion mode keeps the picture visible while the clock counts.

The controls and generated audio run locally. No modem call is placed. The selected page ID stays in the browser history entry for reload. Loading a postcard requests its artwork from the site, and an explicit page link includes its ID. The simulator sends no custom rates or byte counts. The normal standalone page loads CoolCode's aggregate page counter. The [compact V2 view](https://coolcode.ca/slowweb/?embed=1#play) hides the navigation and receipt table. The shared counter skips embedded frames. With JavaScript disabled the standalone page still provides the dated checks and static estimates.

## What a receipt measures

A new Chromium context opens one fixed public URL at 390 × 844 with JavaScript and the browser cache disabled and service workers blocked. The observer waits up to 25 seconds for DOMContentLoaded, then up to ten more seconds for load, then 1.2 seconds. It checks rendered text, visible links or the specified control. No credentials, visitor URLs or form submissions are involved. A task is completed only if all its named criteria succeeded. A failed criterion on an available document and an inaccessible document have separate outcomes. A published ferry example has its own service date. Use the source for travel decisions.

The monitor uses Chrome DevTools Protocol Network events on the page target. It sums encodedDataLength for finished HTTP(S) responses and separately reported redirects. These are Chromium’s response-transfer bytes, not disk sizes or decoded DOM lengths. Unfinished and failed responses can have bytes we cannot count. Cross-process child frames have separate network sessions. If there are child frames, outstanding or failed requests, or the page itself could not be assessed, the transfer estimate is withheld. Other hosts are classified by comparing the request hostname with the configured publisher domain and its subdomains. The result reports requested hosts, not the ownership or purpose of their servers.

The launch receipts used a managed HTTPS proxy. Future hosted runners can use direct network access. Browser, route type, date and original URL accompany every receipt. Proxy and upstream cache behavior, browser versions, geographic location and publisher changes may affect the received representation. The line-rate comparison is the formula bytes × 8 ÷ (kb/s × 1,000). It does not time a real connection or include DNS, TCP, TLS, server latency, retransmissions, compression negotiation or browser work. No physical dial-up line, service provided by VCN or Chebucto, vintage browser, or Windows XP machine was tested.

## Refresh and publication

The weekly workflow is scheduled for **Mondays at 10:17 UTC** and can also be dispatched manually. It opens at most three pages at a time and checks the fixed configured set. A separate guard monitors the refresh workflow for inactivity. Each successful collection retains its timestamped JSON edition. Individual unavailable pages are recorded honestly. A systemic outage that leaves every document unavailable stops publication and preserves earlier results.

Run the collector with Python 3.12+ and Playwright Chromium. The browser is only required for collection and browser tests. The static build uses only the Python standard library.

```sh
python -m pip install -r tests/browser-requirements.txt
python -m playwright install chromium
python scripts/measure.py
python scripts/build.py
python -m unittest discover -s tests -v
node --test tests/*.test.mjs
python tests/browser_smoke.py
```

Set CHROMIUM_PATH to an existing compatible executable if available. A managed collection runner can set SLOWWEB_PROXY and optionally SLOWWEB_TRUSTED_SPKI to its previously trusted network certificate public-key pins. The default GitHub workflow uses ordinary certificate validation. The receipt records the access path.

The site publishes a permanent subject profile and a timestamped task receipt under records/ for each observed visit, plus a machine-readable JSON edition and status probe. The site preserves older editions if the current set of tasks changes. The same offline build runs on a source change and after a successful scheduled refresh. A failed test does not deploy new pages.

## Expand or customize

For the [file race](https://coolcode.ca/slowweb/#transfer), edit examples in web/modem-model.mjs. Each entry has a label, positive size and supported unit. The link includes only size, unit, line rate and minutes. Calculations stay in the browser. The comparison uses decimal network rates and rounds capacity down to whole bytes. Rebuild and test with the same steps below.

To add a postcard, save a self-contained 480 × 182 SVG in **web/cards/**. Append a row to **config/postcards.json** with a unique slug, place, region, artwork path relative to web, alternative text and greeting. The first entry opens by default. The build writes a standalone page, counts its HTML and SVG bytes and fills the picker. For a new measured task, optionally add a themed illustration to **web/page-art.mjs**. Other tasks get a generic web icon with their own task title.

For simulator presets edit **web/modem-model.mjs**. Add a positive decimal kb/s value and its display name to `presets`. For example sizes edit `simulator()` in **scripts/build.py**. Rebuild and run the tests above. Commit the source and tests to main. The Pages workflow publishes the generated site after checks pass.

Edit **config/subjects.json** to add a reviewed public subject, its stable ID, task, publisher domain, HTTPS URL, notes and concrete success criteria. Each check may supply a CSS selector and a case-insensitive text pattern. A stable short public fact such as a date may opt into show_match; other criteria retain only their labels and pass/fail results. The optional select action identifies a single control and its intended value. Keep captures bounded and the task narrow enough to answer with visible evidence. A newly added task first appears when it has a real observation. To change the collection frequency, change the workflow cron, documented cadence and hub freshness registration together. Retain existing source records.

The jsdyer/slowweb repository publishes its successful main-branch builds to GitHub Pages at https://coolcode.ca/slowweb/. The native sitemap and the CoolCode directory link to the same permanent result URLs.
