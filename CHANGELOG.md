# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.0.0] - 2026-12-02

A major release because two things a site can call are gone: the command name `npx publish-template` and the template `fontawesome-cdn-link.pug`. For a site that uses neither and whose `config/social-media-links.yaml` holds only what the README documents, no action is needed: `app.socialMediaLinks`, `app.socialMediaLinksLabel`, `app.socialMediaLinksNewTab` and the markup the template renders are the same as in 2.3.1, and a template published before keeps working unchanged. See "Migration from v2.x" below.

### Removed

-   **BREAKING**: the command name `publish-template`. The package's only command is `nera-social-media-links` (there since 2.1.0), which does the same. The generic name collided in `node_modules/.bin` with every other package that claimed it. `nera add social-media-links` is not affected.
-   **BREAKING**: the template `fontawesome-cdn-link.pug`, deprecated in 2.3.0 with its removal announced for 3.0.0. It loaded Font Awesome from `cdnjs.cloudflare.com`, a third-party request on every page view (GDPR; `privacy-third-party` in `nera check`). `npx nera-social-media-links` no longer publishes it. A copy an earlier version published into your site is not deleted, not even by `--force`, so an include of it keeps working until you remove the file.

### Added

-   Config checks: an unknown key (`label:`, also a name every JavaScript object inherits such as `constructor:`), an entry of `social_media_links` that is no mapping (a dangling `-`, a bare URL, a nested list), `social_media_links` that is no list, an `aria_label` that is no text or an empty or blank string (`aria_label: ""`), an `open_in_new_tab` that is neither `true` nor `false` (`open_in_new_tab: "no"`) and a file whose top level is no mapping each print a warning naming the plugin and `config/social-media-links.yaml`, and the default applies. All of these were silent before. To leave a key unset without a warning, remove it or leave its value empty (`aria_label:`).
-   The npm script `publish-template` (`npm run publish-template` inside the package), as every Nera plugin with templates has it.

### Changed

-   `config/social-media-links.yaml` is read from the config folder as Nera passes it to the plugin (`app.folders.config`), `config/` by default. The plugin used to read `config/` only. In a build whose config folder is another one, a `social-media-links.yaml` left in `config/` is no longer found: no link is rendered, without a warning, as for a site that has no such file. Move the file into the config folder the build uses.
-   Requires Node.js 22.12.0 or later (`engines` was `>=20.0.0`). This documents the real floor: `@nera-static/core`, which the plugin runs in, requires it since 4.17.0. `@nera-static/plugin-utils` is `^1.10.0` (was `^1.2.0`).
-   An `aria_label` that is no text no longer reaches the page. Before, any value but an empty one was used as it stood: `aria_label: 5` labelled the `<nav>` "5", `aria_label: true` rendered `aria-label="aria-label"`, a list or a mapping was written out as JSON, and a string of blanks gave a label of blanks. Now each of these warns and the label is `Social media`. A label that is text is used exactly as written, as before.
-   The template's `rel` attribute is written with single quotes in the Pug source, like every other Nera template. What it renders is byte for byte the same, so a site that published the template before has nothing to pick up.
-   The shipped `config/social-media-links.yaml`: the commented-out example is indented with 4 spaces and three comments are reworded. Its keys and values are the same.
-   The package entry exports only the hook `getAppData`; the config logic lives in `src/` (now in `files`). `LICENSE` is no longer listed in `files`; npm packs it regardless.
-   Called with `app: null`, the hook hands that `null` back when there is no link (it returned `{}`); Nera always passes `app`.
-   README follows the outline every Nera plugin README uses: installation with `nera add social-media-links`, key tables under Configuration, the "Use Cases" examples under Usage, the exact shape of the three `app` keys under Generated Output, a Warnings section, no Author and Links sections.
-   `package.json`: the description is reworded.
-   This file: the entries of 2.0.0 and 2.1.0 use the Keep a Changelog groups only (their wording is kept), and the 1.x entry carries the date of the repo's first commit (1.x was never on npm).
-   Internal: the tests use `@nera-static/test-utils`, build a site through `@nera-static/core` and run the README's examples, and `npm run lint` runs `nera-stan`. `npm test` now runs the suite once; `npm run test:watch` watches.

### Fixed

-   A nested list among the entries of `social_media_links` is no longer taken for a link. An entry such as `- [Facebook, https://facebook.com/yourpage]` rendered an empty `<a>` without `href`, `title` or label, and a list made of such entries alone rendered a navigation of empty links. Such an entry is now left out like every other entry that is no mapping, with a warning that names its position.

### Migration from v2.x

1.  **Node.js**: run the build on Node 22.12.0 or later, as Nera itself (`@nera-static/core` 4.17.0 or later) requires.

2.  **`npx publish-template`**: where a script, a README or your notes call it for this plugin, call the prefixed name:

    ```bash
    # before
    npx publish-template
    # after
    npx nera-social-media-links
    ```

3.  **`fontawesome-cdn-link.pug`**: search your views for an include of it:

    ```pug
    include /vendor/plugin-social-media-links/fontawesome-cdn-link
    ```

    If there is none, nothing is to do. If there is one, the build keeps working as long as the copy in your `theme/views/vendor/plugin-social-media-links/` (or `views/vendor/…`) is there. A site that publishes the templates afresh (the vendor folder deleted, or not committed and so missing in a new clone) no longer gets the file, and the include then fails the build. Replace it with icons that need no third party, then delete the file: inline SVG in `icon` with `icon_raw: true`, or a self-hosted Font Awesome (copy its `css/` and `webfonts/` into `theme/assets/fontawesome/` and link `/fontawesome/css/all.min.css` from your layout; the `<i class="fab …">` entries then work as they are). The README's "Icons without a third-party request" has both.

4.  **The config**: run a build and look for lines starting with `⚠️ plugin-social-media-links:`. Each names the key and what was used instead. A warning comes with a changed page only in two cases: an `aria_label` that is no text (the label becomes `Social media`; write the label as text, in quotes if it is a number) and a nested list among the links (it is left out; write the entry as a mapping with `name` and `href`). Every other warning names a value that had no effect before either.

5.  **A config folder other than `config/`**: only if your build reads its configuration from another folder (`app.folders.config`). The plugin now reads `social-media-links.yaml` from that folder and no longer from `config/`, so a file left in `config/` is not found and the links disappear without a warning. Move the file into the config folder the build uses.

6.  **The published template** needs no update: its markup and class names are unchanged.

## [2.3.1] - 2026-11-19

### Fixed

-   The shipped `config/social-media-links.yaml` no longer lists five placeholder accounts (`https://facebook.com/yourpage`, …). `nera add social-media-links` copies that file into a site that has none, which rendered dead links on every page. The list is now a commented-out example, and nothing renders until the site adds its own. A site that got the file that way should replace or delete those entries.

## [2.3.0] - 2026-10-13

### Added

-   **`open_in_new_tab`** in `config/social-media-links.yaml`. Links keep
    opening in a new tab by default (`target="_blank"`, unchanged output);
    `open_in_new_tab: false` drops the `target`, which is the accessible
    choice and what `nera check`'s `a11y-target-blank` asks for.
    `rel="noopener noreferrer"` stays either way. Templates see it as
    `app.socialMediaLinksNewTab`. A site that published the template before
    picks this up with `npx nera-social-media-links --force`.

### Deprecated

-   **`fontawesome-cdn-link.pug`** loads Font Awesome from
    `cdnjs.cloudflare.com`, a third-party request on every page view (GDPR;
    `privacy-third-party` in `nera check`). It still ships and works, and is
    removed in 3.0.0. The README now shows inline SVG icons and a
    self-hosted Font Awesome instead.

## [2.2.2] - 2026-10-08

### Fixed

-   The README now describes the `theme/` site layout that `nera new`
    scaffolds. Template Publishing showed templates landing in root
    `views/vendor/plugin-social-media-links/`; it now shows
    `theme/views/vendor/…`, with one note for sites still on the root-`views/`
    layout, and the relative-include example names the scaffolded base layout
    `theme/views/layouts/layout.pug`. Compatibility notes that the `theme/`
    layout needs Nera v4.6.0+ and themed publishing plugin-utils 1.5.0+

## [2.2.1] - 2026-07-22

### Fixed

-   **a malformed config entry no longer fails the whole site build.** A
    dangling `-` in `social_media_links` parses to `null`, reached the template,
    and threw `Cannot read properties of null (reading 'href')` — a Pug stack
    trace naming the vendored template rather than the config file that caused
    it. Entries that are not mappings are now ignored, and a list containing
    only such entries is treated as no links at all
-   **the Usage snippet injected every icon as raw HTML.** It used
    `!{link.icon}` unconditionally, which is the pre-2.1.0 behaviour this
    README's own escaping section says was removed — copying it made `icon_raw`
    a no-op and unescaped every entry. It also omitted the `<nav>`'s
    `aria-label`. Both now match the shipped template
-   Compatibility block: Node.js was stated as 18+ against an `engines.node` of
    `>=20.0.0`, and `@nera-static/plugin-utils` as v1.1.0+ against a real
    dependency range of `^1.2.0`
-   "Publishing skips templates that already exist" described a per-file check;
    the skip is on the whole `views/vendor/plugin-social-media-links/`
    directory, so a template added by a later version is not delivered either

### Added

-   documentation for `aria_label` and `app.socialMediaLinksLabel`, both added
    in 2.1.0 and never described — the top-level config key was only visible as
    a comment inside the YAML example, and the `app` value it produces was
    absent entirely
-   documentation for `icon_raw` in the data-structure example
-   a statement that the plugin is inert without `config/social-media-links.yaml`,
    and that the config shipped in the package is documentation only
-   a `## 📊 Generated Output` section, a `## 🤝 Contributing` section, and a
    note that the BEM class names are a public contract
-   a callout that `--force` is what delivers a template change to an existing
    site

### Changed

-   the documented include form is now the root-absolute
    `include /vendor/plugin-social-media-links/…`, which resolves from any
    depth. It requires Nera v4.3.0+; the relative form is kept for older
    generators, with its directory-depth assumption stated
-   README structure aligned with the fleet standard: `## 🎨 Styling` heading,
    `## 🧩 Compatibility` promoted to a top-level section in canonical position,
    `## 📦 License`, single-space list bullets, and `npx vitest run` in the
    Development section instead of the watch-mode `npm test`

## [2.2.0] - 2026-07-21

### Changed

-   raised minimum Node from 18 to 20; Node 18 reached end-of-life on
    2025-04-30 and the dev toolchain requires Node 20+


## [2.1.0] - 2026-07-20

### Added

-   `nera-social-media-links` as a `bin` entry. The old generic
    `publish-template` name is **kept alongside it**, so nothing breaks, but it
    squatted that unscoped name in `node_modules/.bin/` where it collides with
    any other package doing the same. Prefer the prefixed name
-   `--force` flag, to re-publish templates over an existing
    `views/vendor/plugin-social-media-links/` and discard local edits
-   `icon_raw`, a per-entry opt-in for injecting an icon as raw HTML —
    **see the note below, this changes the default**
-   `aria_label` config key, rendered as the `<nav>` element's `aria-label` and
    defaulting to `Social media`. Multiple navigation landmarks on one page were
    previously indistinguishable to screen readers
-   a LICENSE file. The package declared MIT without shipping one

### Fixed

-   **`validateNeraProject` was a tautology.** `bin/publish-template.js` read the
    host's own `package.json` and passed its `name` straight back in as
    `expectedPackageName`, so the check was `pkg.name === pkg.name` and always
    passed. Verified: templates published happily into a directory whose package
    was named `definitely-not-a-nera-project`. The script now passes no override
    and relies on the project-shape validation from plugin-utils 1.2.0
-   config is read per invocation instead of at import time, so edits take
    effect during `npm run dev` without a restart
-   a `social_media_links` value that is absent, empty, or not a list is ignored
    instead of being passed through to the template
-   `getAppData` no longer throws when called without app data
-   the README's six template includes used `include /views/vendor/...`, which
    does not resolve: the generator sets pug's `basedir` to `views/`, so the
    leading `/views/` is doubled into `views/views/vendor/...`. Corrected to the
    relative `../vendor/...` form

### Changed

-   **`icon` is now escaped by default.** It was injected as raw HTML straight
    from YAML with no way to opt out. Set `icon_raw: true` on an entry to keep
    the old behaviour — required for the FontAwesome `<i>` markup the shipped
    config uses, which has been updated accordingly. The opt-in is per entry, so
    enabling raw HTML for one trusted inline SVG does not silently unescape
    every other icon
-   `@nera-static/plugin-utils` raised to `^1.2.0`
-   `eslint.config.js` no longer imports the undeclared `@eslint/js`
-   `vitest.config.js` drops the fleet-anomalous `testTimeout`
-   `CHANGELOG.md` and `LICENSE` are now included in the published package

### Migration from v2.0

**Check your icons if you re-publish templates.** This is treated as a minor
release rather than a major one because `publishTemplates` skips a destination
that already exists: a site that has already published its templates keeps its
vendored copy and renders exactly as before, so it cannot regress.

But if you re-publish with `--force`, or publish for the first time, the new
template escapes `icon` by default. Any entry whose icon is HTML — which is all
of them if you copied the shipped config — needs `icon_raw: true` added, or the
markup will render as visible text:

```yaml
social_media_links:
    - name: GitHub
      href: https://github.com/yourusername
      icon: <i class="fab fa-github" aria-hidden="true"></i>
      icon_raw: true # <- add this
```

## [2.0.0] - 2025-07-19

### Added

-   🎨 **BEM CSS Methodology**: Template uses semantic CSS classes (`.social-media-links__item`, etc.)
-   🧪 **Comprehensive Test Suite**: 9 tests covering functionality and template publishing
-   📦 **Template Publishing System**: `npx @nera-static/plugin-social-media-links run publish-template`
-   🔧 **Modern Development Tooling**: ESLint v9.31.0, Vitest, Husky git hooks
-   ♿ **Accessibility Features**: ARIA labels, semantic HTML structure, screen reader support
-   🔒 **Security Attributes**: `target="_blank"` with `rel="noopener noreferrer"`
-   📚 **Enhanced Documentation**: Complete README with usage examples and BEM classes
-   🎯 **Modern Icons**: Updated to FontAwesome 6.5.0 with latest social media icons

### Changed

-   **BREAKING**: **ES Module Migration**: Plugin now uses ES modules instead of CommonJS
-   **BREAKING**: **Node.js 18+ Required**: Updated minimum Node.js version to 18
-   **BREAKING**: **New Package Name**: Published as `@nera-static/plugin-social-media-links`
-   **BREAKING**: **Plugin Architecture**: Uses `getAppData()` instead of legacy plugin helper
-   **Configuration Structure**: Enhanced YAML configuration with better examples
-   **Template Structure**: Semantic HTML with `<nav>`, `<ul>`, and proper accessibility
-   **Icon Integration**: Modern FontAwesome icons with ARIA attributes
-   **Error Handling**: Graceful handling of missing configurations
-   **Package Metadata**: Updated keywords, description, and repository information
-   **Plugin Utils Integration**: Uses `@nera-static/plugin-utils` v1.1.0
-   **ES2024 Compatibility**: Modern JavaScript features and syntax
-   **Nera v4.1.0+ Support**: Full compatibility with latest static site generator
-   **Type Safety**: Better error handling and configuration validation

### Migration from v1.x

1. **Update Installation**:

    ```bash
    npm uninstall social-media-links
    npm install @nera-static/plugin-social-media-links
    ```

2. **Update Configuration** (config/social-media-links.yaml):

    ```yaml
    # OLD (v1.x)
    social_media_links:
      - name: facebook
        href: https://facebook.com
        icon: <i class="fab fa-facebook-square"></i>

    # NEW (v2.0.0)
    social_media_links:
      - name: Facebook
        href: https://facebook.com/yourpage
        icon: <i class="fab fa-facebook" aria-hidden="true"></i>
    ```

3. **Update Templates**:

    ```pug
    // OLD (v1.x)
    each link in app.socialMediaLinks
        a(href=link.href) !{link.icon}

    // NEW (v2.0.0) - Use published templates or:
    if app.socialMediaLinks && app.socialMediaLinks.length > 0
        nav.social-media-links
            ul.social-media-links__list
                each link in app.socialMediaLinks
                    li.social-media-links__item
                        a.social-media-links__link(href=link.href, title=link.name, target="_blank", rel="noopener noreferrer")
                            span.social-media-links__icon !{link.icon}
                            span.social-media-links__label #{link.name}
    ```

4. **Node.js Requirement**: Ensure Node.js 18+ is installed

## [1.0.0] - 2020-10-01

### Added

-   Basic social media links generation
-   FontAwesome icon integration
-   YAML configuration system
-   Pug template support

[2.0.0]: https://github.com/seebaermichi/nera-plugin-social-media-links/compare/v1.0.0...v2.0.0
