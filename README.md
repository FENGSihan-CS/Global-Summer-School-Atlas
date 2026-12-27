# Global 2027 Summer School Atlas

Summer Atlas is an English-language directory of 2027 summer programs for international high school students. It includes the 2027 U.S. News National Universities top 30, the UK G5 (Oxford, Cambridge, Imperial, LSE, and UCL), and the three highest-ranked Hong Kong universities in the QS World University Rankings 2027. Students can choose a region in the program catalog or university directory.

## Preview

Open `index.html` directly in a browser. You can also serve the folder locally with Python.

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000/`. The site runs without a backend or package installation. Shortlists are stored in the browser. Official application links take students to the appropriate university or authorized application portal.

## Publish with GitHub Pages

1. Upload this folder's contents to the root of a GitHub repository, including the `.nojekyll` file.
2. In the repository, open **Settings → Pages** and select **Deploy from a branch**.
3. Select the publishing branch and **/ (root)**, then save. GitHub displays the public URL after deployment.

Application files and other personal information belong in the university application portal. Copy the site files from this directory when publishing.

The footer shows a shared page view total on the [published Atlas](https://fengsihan-cs.github.io/Global-Summer-School-Atlas/). Opening or refreshing the site adds one view through [Abacus](https://v2.jasoncameron.dev/abacus/). Local previews and navigation between sections within the same page leave the total unchanged.

## Update the catalog

Edit `data/us.js` for U.S. university records and most U.S. programs. Edit `data/uk.js` for UK G5 universities and programs. Edit `data/asia-columbia.js` for Hong Kong university records and Hong Kong and Columbia University programs. Program IDs must be unique and each `schoolId` must identify a university in the directory.

- Base program entries on an official university page. Record its URL and the date checked.
- Use ISO dates. Preserve the university's original time and IANA time zone when published. Keep each published deadline distinct, especially for local and non-local applicants.
- Keep unknown fees and dates blank. Use `Upcoming` for a confirmed opening that has yet to happen and `Awaiting update` when current details remain unconfirmed.
- Use a program's official application URL for applications and a notice URL for information subscriptions.
- Keep rank ties. Hong Kong schools have a local rank and their QS world rank. UK G5 membership has no numerical rank in the directory.
- Record the published age range when a program sets eligibility by age. Only use grade fields when the program publishes a matching grade range.

## Hero image

The built-in ImageGen tool generated the fictional campus photograph saved as `assets/campus-at-blue-hour.webp`.

<details>
<summary>Image generation prompt</summary>

> Use case: photorealistic-natural. Asset type: horizontal hero photograph for an editorial academic technology web directory. Generate a cinematic, high-angle real architectural photograph of a fictional university campus at blue hour, a historic Gothic Revival stone library and cloister alongside a modern glass academic wing with warm lit windows, tree canopy, and a distant cool skyline. Include the full façade and paths in the middle-right area. Use a landscape 3:2 composition with much calmer dark detail on the left edge, to suit a 16:7 crop with center-right focal point. Navy blue ambient light with muted periwinkle, realistic warm amber interior lights, elegant and studious, architectural magazine photography, refined and realistic texture. No overlays, no fake interface, no text, no logo, no visible people, no lettering, no watermark. The site adds its own typography and overlays separately.

</details>
