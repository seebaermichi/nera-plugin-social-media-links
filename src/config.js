// The plugin's config: config/social-media-links.yaml in the site, the
// links, the label of their <nav> and whether they open in a new tab. The
// readers of @nera-static/plugin-utils/config merge the file over defaults()
// and warn about an unknown key or a bad value rather than failing the
// build: a list entry that is no mapping is left out, any other bad value
// keeps its default.
import { createConfigReader, loadPluginConfig } from '@nera-static/plugin-utils/config'
import { isPlainObject, isText } from '@nera-static/plugin-utils/values'

/** The config file's name in the site's config folder, without `.yaml`. */
export const CONFIG_NAME = 'social-media-links'

/** The config file as the site owner knows it, the prefix of every config warning. */
export const CONFIG_FILE = `config/${CONFIG_NAME}.yaml`

// No link at all: a site without the file gets nothing added to `app`.
const DEFAULTS = Object.freeze({
    aria_label: 'Social media',
    open_in_new_tab: true,
    social_media_links: [],
})

const READERS = {
    // The label of the <nav>, as written.
    aria_label: (value, current, reader) => (
        isText(value) ? value : reader.bad('aria_label', value, current)
    ),

    // Only an explicit `false` turns the new tab off, so a value that is no
    // boolean keeps the `target="_blank"` a site always had.
    open_in_new_tab: (value, current, reader) => (
        typeof value === 'boolean' ? value : reader.bad('open_in_new_tab', value, current)
    ),

    // The links, each entry as the site wrote it: the template reads `name`,
    // `href`, `icon` and `icon_raw`, and any other key is there for a site's
    // own template. An entry that is no mapping (a dangling `-`, a bare URL,
    // a nested list) would fail the render, so it is left out.
    social_media_links(value, current, reader) {
        if (!Array.isArray(value)) return reader.bad('social_media_links', value, current)

        return value.filter((entry, index) => {
            if (isPlainObject(entry)) return true
            reader.ignore(`social_media_links[${index}]`, 'a mapping with name and href')
            return false
        })
    },
}

/** The full default config, a fresh copy on every call. */
export function defaults() {
    return structuredClone(DEFAULTS)
}

/**
 * The config from a parsed config/social-media-links.yaml: defaults() with
 * every valid key of `raw` over it. Pure apart from warnings;
 * `normalizeConfig({})` is the full default config.
 *
 * @param {unknown} raw the parsed file (`{}` when it is missing)
 * @param {{ warn?: (message: string) => void }} [options] where warnings go
 * @returns {{ aria_label: string, open_in_new_tab: boolean, social_media_links: object[] }}
 */
export function normalizeConfig(raw, { warn } = {}) {
    return createConfigReader({ file: CONFIG_FILE, defaults: DEFAULTS, readers: READERS, warn }).normalize(raw)
}

/**
 * The site's config: config/social-media-links.yaml below `cwd`, in
 * `app.folders.config` when the build uses another config folder. Called
 * inside the hook, not at module scope, so each build (and each test, and
 * each rebuild of `nera dev`) sees the current file.
 *
 * @param {{ cwd?: string, app?: object, warn?: (message: string) => void }} [options]
 * @returns {ReturnType<typeof normalizeConfig>}
 */
export function loadConfig({ cwd = process.cwd(), app, warn } = {}) {
    return normalizeConfig(loadPluginConfig(CONFIG_NAME, { cwd, app }), { warn })
}
