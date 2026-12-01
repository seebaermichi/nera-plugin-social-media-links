# @nera-static/plugin-social-media-links

[![Test](https://github.com/seebaermichi/nera-plugin-social-media-links/actions/workflows/test.yml/badge.svg)](https://github.com/seebaermichi/nera-plugin-social-media-links/actions/workflows/test.yml)
[![npm version](https://img.shields.io/npm/v/@nera-static/plugin-social-media-links)](https://www.npmjs.com/package/@nera-static/plugin-social-media-links)

A plugin for the [Nera](https://github.com/seebaermichi/nera) static site generator that renders a site's social media links as a navigation, with configurable icons. It fits a footer, a sidebar or a header.

📖 **Documentation:** [nera.js.org](https://nera.js.org)

## ✨ Features

-   The links come from one config file, each with a name, a URL and an icon
-   Icons as inline SVG, a self-hosted icon font or plain text: no third-party request needed
-   Icons are escaped by default, with a per-entry opt-in for raw HTML
-   Accessible markup: a `<nav>` with a configurable `aria-label`, a list, visible labels
-   Links open in a new tab by default (`open_in_new_tab`), always with `rel="noopener noreferrer"`
-   A ready-made Pug template with BEM class names, published into your site for you to adapt
-   Nothing runs in the browser

## 🚀 Installation

```bash
nera add social-media-links
```

`nera add` installs the package, copies `config/social-media-links.yaml` into your site when it has none, and publishes the template (see [Template Publishing](#️-template-publishing)). By hand:

```bash
npm install @nera-static/plugin-social-media-links
cp node_modules/@nera-static/plugin-social-media-links/config/social-media-links.yaml config/
npx nera-social-media-links
```

Nera detects the plugin and applies it during `nera build`. The config is read from **your** site only; the copy in the package is a starting point, not a fallback.

## 🧩 Usage

List your links in `config/social-media-links.yaml`:

```yaml
social_media_links:
    - name: GitHub
      href: https://github.com/yourusername
      icon: <i class="fab fa-github" aria-hidden="true"></i>
      icon_raw: true
    - name: Mastodon
      href: https://mastodon.social/@yourusername
```

and include the published template where the links should appear:

```pug
footer.site-footer
    include /vendor/plugin-social-media-links/social-media-links
```

The leading `/` resolves against your views folder (`theme/views/`), so the same line works from any depth: in a footer, in a header next to the main navigation, or in a sidebar under a heading of your own:

```pug
aside.sidebar
    section.widget
        h3 Follow us
        include /vendor/plugin-social-media-links/social-media-links
```

Without a link the template renders nothing, so the include is safe on a site that has not listed any yet.

### Your own markup

If you write the markup yourself instead, read `app.socialMediaLinks`, `app.socialMediaLinksLabel` and `app.socialMediaLinksNewTab` (see [Generated Output](#-generated-output)). Keep the `icon_raw` branch, or every icon is written as raw HTML:

```pug
if app.socialMediaLinks && app.socialMediaLinks.length > 0
    nav.social-media-links(aria-label=app.socialMediaLinksLabel || 'Social media')
        ul.social-media-links__list
            each link in app.socialMediaLinks
                li.social-media-links__item
                    - const linkTarget = app.socialMediaLinksNewTab === false ? undefined : '_blank'
                    a.social-media-links__link(href=link.href, title=link.name, target=linkTarget, rel='noopener noreferrer')
                        if link.icon_raw
                            span.social-media-links__icon !{link.icon}
                        else
                            span.social-media-links__icon #{link.icon}
                        span.social-media-links__label #{link.name}
```

## ⚙️ Configuration

`config/social-media-links.yaml` in your site. Every key is optional; without the file, or without a link in it, the plugin adds nothing to `app` and the template renders nothing.

| Key | Default | Meaning |
|---|---|---|
| `aria_label` | `Social media` | The label of the `<nav>` element, read by screen readers. Set it when a page has more than one navigation landmark. Taken as written. |
| `open_in_new_tab` | `true` | `true` renders every link with `target="_blank"`, `false` opens them in the same tab. Same tab is the accessible choice: the visitor decides, and the Back button keeps working. It is what the `a11y-target-blank` rule of `nera check` asks for. `rel="noopener noreferrer"` is rendered either way. |
| `social_media_links` | `[]` | The list of links, in the order they are rendered. |

Each entry of `social_media_links` is a mapping:

| Key | Meaning |
|---|---|
| `name` | The link's visible label and its `title`. |
| `href` | The full URL of your profile or page. |
| `icon` | The icon. **Escaped by default**, see [Icons and escaping](#icons-and-escaping). |
| `icon_raw` | `true` writes `icon` into the page as HTML instead of escaping it. Icon-font markup and inline SVG need it. |
| anything else | Passed through to `app.socialMediaLinks` unchanged, for a template **you** write. The shipped template ignores it. |

The plugin does not check the keys of an entry: an entry without `href` renders a link without one.

A value the plugin cannot use prints a warning and the default applies (see [Warnings](#️-warnings)); this includes an empty or blank `aria_label` (`aria_label: ""`). To leave a key unset without a warning, remove it or leave its value empty (`aria_label:`).

The file is read from the config folder as Nera passes it to the plugin (`app.folders.config`), `config/` by default.

The file `nera add` copies, with every key and its default. The list is a commented-out example, so a copied file renders no placeholder links:

```yaml
# Label of the <nav> element, read by screen readers.
# Set this if a page has more than one navigation landmark.
aria_label: Social media

# Links open in a new tab (target="_blank") unless this is false. Opening in
# the same tab is the accessible choice: the visitor decides, and the Back
# button keeps working (`nera check` rule a11y-target-blank).
# open_in_new_tab: true

# `icon` is escaped by default. Set `icon_raw: true` on an entry to write the
# value as HTML, which icon-font markup like the one below or an inline SVG
# needs. Only do this for values you author yourself.
#
# The list below is an example with placeholder accounts, commented out so a
# copied file renders no dead links. Without a list nothing is rendered.
# social_media_links:
#     - name: Facebook
#       href: https://facebook.com/yourpage
#       icon: <i class="fab fa-facebook" aria-hidden="true"></i>
#       icon_raw: true
#     - name: LinkedIn
#       href: https://linkedin.com/company/yourcompany
#       icon: <i class="fab fa-linkedin" aria-hidden="true"></i>
#       icon_raw: true
#     - name: Instagram
#       href: https://instagram.com/youraccount
#       icon: <i class="fab fa-instagram" aria-hidden="true"></i>
#       icon_raw: true
#     - name: YouTube
#       href: https://youtube.com/c/yourchannel
#       icon: <i class="fab fa-youtube" aria-hidden="true"></i>
#       icon_raw: true
#     - name: GitHub
#       href: https://github.com/yourusername
#       icon: <i class="fab fa-github" aria-hidden="true"></i>
#       icon_raw: true
```

## Icons and escaping

`icon` is written into the page **escaped** unless the entry also sets `icon_raw: true`. Without the opt-in, `<i class="fab fa-github"></i>` shows up as visible text, not as an icon.

The opt-in is per entry, so raw HTML for one inline SVG you trust does not unescape every other icon. Only set it for values you author yourself; anything that comes from external data should stay escaped.

## Icons without a third-party request

The icon is whatever `icon` holds, so it needs no CDN:

-   **Inline SVG** (recommended): put the `<svg>` markup into `icon` and set `icon_raw: true`. Simple Icons (simpleicons.org) has the brand logos as SVG. Add `aria-hidden="true"` to the `<svg>`; the visible label names the link.
-   **A self-hosted icon font**: download Font Awesome Free, copy its `css/` and `webfonts/` folders into `theme/assets/fontawesome/` and link `/fontawesome/css/all.min.css` from your layout. The `<i class="fab …">` entries of the example config then work as they are.
-   **Text only**: leave `icon` out and style `.social-media-links__label`.

Versions before 3.0.0 shipped a second template, `fontawesome-cdn-link.pug`, that loaded Font Awesome from `cdnjs.cloudflare.com`. It is gone: every page view sent the visitor's IP address to a third party, which under the GDPR needs a legal basis and a line in the privacy policy, and which `nera check` reports as `privacy-third-party`. A copy published into your site by an earlier version stays where it is until you delete it; replace its include with one of the options above.

## 🛠️ Template Publishing

```bash
npx nera-social-media-links
```

copies one file:

```
theme/views/vendor/plugin-social-media-links/
└── social-media-links.pug
```

The destination is **theme-aware**: with a `theme/` folder (what `nera new` scaffolds) it is under `theme/views/`, and on an older site without one it is the root `views/vendor/plugin-social-media-links/`.

Publishing **skips** when `…/vendor/plugin-social-media-links/` already exists, so your edits are never overwritten, and so **upgrading the plugin never updates your published template**. To pull in the current one, discarding your changes to it:

```bash
npx nera-social-media-links --force
```

`--force` overwrites `social-media-links.pug` and removes nothing else from the folder.

> **Published before 2.1.0?** The current template escapes `icon`. After `--force`, add `icon_raw: true` to every entry whose `icon` is HTML, or the markup shows up as visible text.

The command has this one name. `npx publish-template`, the generic name earlier versions also answered to, is gone since 3.0.0: it collided with every other package that claimed it.

On a generator older than v4.3.0 the include path is relative to the including file, not root-absolute; from `theme/views/layouts/layout.pug` that is `include ../vendor/plugin-social-media-links/social-media-links`.

## 🎨 Styling

The template uses BEM class names and ships no CSS:

```css
.social-media-links { }         /* the <nav> */
.social-media-links__list { }   /* the <ul> */
.social-media-links__item { }   /* one <li> */
.social-media-links__link { }   /* the <a> */
.social-media-links__icon { }   /* the icon's <span>, empty without an icon */
.social-media-links__label { }  /* the name's <span> */
```

These class names are a **public contract**. You style them from your own CSS, so renaming one is a breaking change that only ships in a major version.

## 📊 Generated Output

With at least one link, `getAppData` adds three keys to `app` and keeps everything else of it:

```js
app.socialMediaLinks = [
    // each entry as written in the config, extra keys included
    {
        name: 'GitHub',
        href: 'https://github.com/yourusername',
        icon: '<i class="fab fa-github" aria-hidden="true"></i>',
        icon_raw: true,
    },
    { name: 'Mastodon', href: 'https://mastodon.social/@yourusername' },
]
app.socialMediaLinksLabel = 'Social media'   // aria_label
app.socialMediaLinksNewTab = true            // open_in_new_tab
```

Without a link (no file, no list, an empty list, or no entry that is a mapping) none of the three keys is written.

For the config under [Usage](#-usage) the shipped template renders (indented here for reading):

```html
<nav class="social-media-links" aria-label="Social media">
    <ul class="social-media-links__list">
        <li class="social-media-links__item">
            <a class="social-media-links__link" href="https://github.com/yourusername" title="GitHub" target="_blank" rel="noopener noreferrer">
                <span class="social-media-links__icon"><i class="fab fa-github" aria-hidden="true"></i></span>
                <span class="social-media-links__label">GitHub</span>
            </a>
        </li>
        <li class="social-media-links__item">
            <a class="social-media-links__link" href="https://mastodon.social/@yourusername" title="Mastodon" target="_blank" rel="noopener noreferrer">
                <span class="social-media-links__icon"></span>
                <span class="social-media-links__label">Mastodon</span>
            </a>
        </li>
    </ul>
</nav>
```

With `open_in_new_tab: false` the links carry no `target`.

## ⚠️ Warnings

Each problem prints one line and the build goes on:

```text
⚠️ plugin-social-media-links: config/social-media-links.yaml: ignoring social_media_links[1], expected a mapping with name and href
⚠️ plugin-social-media-links: config/social-media-links.yaml: invalid social_media_links "nope", using []
⚠️ plugin-social-media-links: config/social-media-links.yaml: invalid aria_label "", using "Social media"
⚠️ plugin-social-media-links: config/social-media-links.yaml: invalid open_in_new_tab "no", using true
⚠️ plugin-social-media-links: config/social-media-links.yaml: ignoring unknown key "label"
⚠️ plugin-social-media-links: config/social-media-links.yaml: expected a mapping at the top level, using defaults
```

The position counts from 0: `social_media_links[1]` is the second entry of the list. An entry is ignored when it is no mapping: a dangling `-`, a bare URL, a nested list. `open_in_new_tab` takes `true` or `false` only, unquoted.

## 🧩 Compatibility

-   **Nera**: v4.1.0 or later (the engine is `@nera-static/core` since 4.9; before that it was the cloned generator). The root-absolute include shown above (`include /vendor/…`) needs v4.3.0 or later. The `theme/` folder layout of the examples, what `nera new` scaffolds, needs v4.6.0 or later.
-   **Node.js**: 22.12.0 or later, whichever Nera version runs the plugin. `@nera-static/core` declares the same floor since 4.17.0; an older core also accepts an older Node, this plugin does not.
-   **`@nera-static/plugin-utils`**: `^1.10.0`, which brings the shared config reader and logger.
-   **Plugin API**: `getAppData()` writes `app.socialMediaLinks`, `app.socialMediaLinksLabel` and `app.socialMediaLinksNewTab`. The plugin needs no place in `config/plugin-order.yaml`: it reads no page data and nothing another plugin writes.

## 🧪 Development

```bash
npm install
npm test
npm run lint
```

`npm test` runs the suite once, `npm run test:watch` in watch mode. `npm run lint` runs [`nera-stan`](https://www.npmjs.com/package/@nera-static/stan), the Nera style check. The tests cover the config, the hook, the template (rendered with Pug), the publish command and a throwaway site built with the real `@nera-static/core` in a temp directory.

## 🤝 Contributing

See the [Nera contributing guide](https://github.com/seebaermichi/nera/blob/main/CONTRIBUTING.md) and the [style guide](https://nera.js.org/docs/style-guide/). For this repo: bump the version and update `CHANGELOG.md` in the same commit as the change, and treat the config keys, the three `app.socialMediaLinks…` keys, the template markup and its BEM class names as public contract, so changing any of them is a major release. Releases publish from CI on a pushed `v*` tag.

## 📦 License

MIT, see [LICENSE](LICENSE).
