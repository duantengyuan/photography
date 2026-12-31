# Lilhappiness Photography

A responsive photography portfolio for Tengyuan Duan (Lilhappiness), built with HTML, CSS, and vanilla JavaScript.

**Live website:** [duantengyuan.github.io/photography](https://duantengyuan.github.io/photography/)

## Features

- Chinese and English copy with a language switch available on desktop and mobile.
- Browser-language detection on the first visit and a saved language preference when storage is available.
- A landscape hero slideshow with automatic rotation, keyboard controls, touch swipes, and a pause button.
- A filterable portfolio with native lazy loading and reserved image dimensions.
- WebP previews and display images, with full-size display assets fetched when a photograph is opened.
- An accessible image dialog with keyboard controls, Escape and backdrop dismissal, and loading-error feedback.
- Social profiles for Xiaohongshu, Weibo, and Douyin, plus linked featured videos and view counts.
- A responsive collaboration timeline, social links, and contact details.

## Local preview

No application build or Node.js dependencies are required. Serve the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000). The static assets are also compatible with GitHub Pages project paths such as `/photography/`.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html` | Page structure, English fallback text, and image references |
| `css/style.css` | Layout, responsive styles, and dialog appearance |
| `i18n/zh-CN.js` | Chinese translation dictionary |
| `i18n/en.js` | English translation dictionary |
| `js/i18n.js` | Language selection, translated attributes, and preference persistence |
| `js/main.js` | Navigation, portfolio filtering, and image dialog |
| `js/hero-carousel.js` | Hero slideshow loading, navigation, and playback |
| `images/works_thumbnails/` | WebP portfolio previews, up to 640 pixels wide |
| `images/works_compressed/` | WebP display images, up to 2400 pixels on the longest edge |
| `compress_images.py` | Offline image preparation tool |

## Updating translations

When changing the dictionaries, translation script, or stylesheet, update the corresponding `?v=` values in `index.html` to prevent stale cached assets.

Maintain the same keys in both files under `i18n/`. Add `data-i18n="your.key"` to elements containing translated text. Attribute translations use `data-i18n-alt`, `data-i18n-aria-label`, or `data-i18n-content`.

Chinese is selected for Chinese and other non-English browser locales; English is selected for English browser locales. A visitor's explicit selection overrides that default on later visits. If browser storage is disabled, switching still works for the current page.

Credential entries use separate translated headings and short claim/name fragments so they can wrap between complete phrases inside the About column. Keep fragments separate rather than combining a card into one long sentence.

Keep fallback text in `index.html` in English so the content remains readable without JavaScript. Translation scripts are loaded locally and do not require a translation service.

## Preparing photographs

Original photographs are not retained in this repository. Prepare new assets from a source folder outside the repository:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python compress_images.py --input /absolute/path/to/source-photos
```

The tool processes every supported source image, normalizes EXIF orientation, converts embedded color profiles to sRGB, and writes WebP assets into the two image directories. It strips camera and location metadata from public derivatives. Source files are never overwritten. Files with the same stem are rejected to prevent output collisions, and conversion errors return a nonzero exit code.

Display quality defaults to 82 and preview quality to 78. Display quality can be adjusted with `--quality 1-100`. Always regenerate from original source photographs to avoid cumulative quality loss.

When adding a photograph:

1. Generate its preview and display asset.
2. Add a `.portfolio-item` to `index.html` using the appropriate category class: `city`, `landscape`, or `documentary`.
3. Set the image `src` to its preview and `data-full` to its display asset. Use exact filename casing.
4. Add the preview's intrinsic `width` and `height`, `loading="lazy"`, `decoding="async"`, and a translated `alt` attribute.

The first hero photograph is preloaded with high priority. The remaining hero photographs load only when selected or when automatic rotation reaches them. Portfolio previews and below-the-fold images use browser-native lazy loading, so image rendering does not depend on an external JavaScript CDN. Credential and contact icons use inline SVGs. No external icon stylesheet or font is required.

## Portfolio content

Social profiles and featured videos appear between About and Portfolio. Their platform labels use local brand icons; sources and licensing are documented in `images/icons/README.md`. Profile names, captions, view counts, collaboration lists, and image descriptions are maintained in both language dictionaries. Follower and view counts are supplied by the photographer and maintained manually; the site does not query social platforms for statistics.

Video features open the supplied Douyin and Xiaohongshu links in a new tab. They use local WebP cover images and do not embed external video players. Social links are canonical profile URLs without share-tracking parameters. Contact links for Xiaohongshu, Weibo, and Douyin mirror the social profile destinations; update both locations together when an account URL changes.

The portfolio contains cityscapes, landscapes, and documentary photography. The former people, pets, and still-life category and its image assets have been removed; the personal portrait remains in About. The hero rotates through five horizontal nature photographs: `snow-mountain-panorama.webp`, `winter-mountain-river.webp`, `autumn-valley-aerial.webp`, `lone-tree-in-mist.webp`, and `fg333.webp`.

### Hero slideshow behavior

Slides rotate every six seconds, after the next image has loaded and decoded. A failed image leaves the current photograph visible and is skipped on subsequent rotations. Manual navigation pauses automatic rotation until Play is selected. Previous/Next, the photograph selectors, Left/Right, Home/End, and horizontal touch swipes support manual navigation.

Playback temporarily pauses when the hero is off screen, the browser tab is hidden, or a pointer or keyboard focus is inside the hero. Visitors who prefer reduced motion start with automatic rotation disabled and no fade transition. Without JavaScript, the first photograph and introduction remain visible.

When changing the hero selection in `index.html`, use horizontal compressed images, keep the first `src` and preload URL aligned, and maintain matching photograph selectors and translated descriptions. Other slides use `data-src` to avoid downloading all hero photographs during initial loading.

## Verification

Check JavaScript syntax:

```sh
node --check js/main.js
node --check js/hero-carousel.js
node --check js/i18n.js
node --check i18n/zh-CN.js
node --check i18n/en.js
```

Serve the repository and verify these behaviors in a browser:

- Both languages update navigation, body copy, page metadata, image descriptions, and control labels. Refreshing preserves the selected language.
- Each honors heading aligns with its list text in both languages. The groups stack in reading order on narrow screens.
- On phones, the portrait sits beside the introduction. The About tabs switch between creative work and partnerships, honors, and equipment. All three panels are visible on desktop.
- The hero loads only its first photograph initially. Rotation, manual navigation, touch swipes, playback controls, reduced-motion behavior, and failed-image handling work without blanking the current photograph.
- Initial loading defers distant previews and does not fetch gallery display images until they are opened.
- Category filters stay on one row in both languages, and returning to All restores the complete gallery. The masonry gallery keeps three columns on phones as well as desktops.
- Clicking or pressing Enter/Space on a photograph opens one dialog; Escape, its close button, and the backdrop dismiss it.
- All images load after scrolling through the page, with no missing assets or uncaught JavaScript errors.
- Mobile navigation and language switching work without horizontal scrolling.
- Social profile, contact, and video links match the supplied destinations in both languages. On phones, the profiles can be swiped horizontally and the featured videos sit side by side. The WeChat contact tooltip remains inside the viewport on narrow screens.
- Retired portfolio categories have no remaining cards, filters, or image references.
- Check image references in HTML (including `data-full` and `data-src`), JavaScript, and CSS masks before removing assets.

## Publishing

The GitHub Pages site at [duantengyuan.github.io/photography](https://duantengyuan.github.io/photography/) is served from the repository root.

Each push to `master` also triggers the [Cloudflare Pages deployment workflow](.github/workflows/deploy-cloudflare-pages.yml) for [lilhappiness-photography.pages.dev](https://lilhappiness-photography.pages.dev/). The workflow checks the JavaScript and uploads the HTML, CSS, JavaScript, translations, and images. The site requires no build step or backend.

The workflow uses the `CLOUDFLARE_ACCOUNT_ID` repository variable and the `CLOUDFLARE_API_TOKEN` repository secret. The token needs Cloudflare Pages Edit permission for the account that owns the project. Check the repository's Actions tab for deployment results.

## License

The original template permits personal and commercial use, provided the template itself is not resold or redistributed. Photographs remain the property of their respective copyright holders.
