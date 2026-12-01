// @nera-static/plugin-social-media-links — the site's social media links as
// a navigation, with configurable icons.
//
// `getAppData` reads config/social-media-links.yaml from the site and writes
// `app.socialMediaLinks` (the entries), `app.socialMediaLinksLabel` (the
// label of the <nav>) and `app.socialMediaLinksNewTab`. The shipped template
// renders them. Without a link, `app` is returned as it came. The hook is
// synchronous; the config lives in src/.
import { createLogger } from '@nera-static/plugin-utils/log'
import { loadConfig } from './src/config.js'

const log = createLogger('plugin-social-media-links')

/**
 * Adds the three `socialMediaLinks…` keys to `app`, keeping everything else
 * of it. A config without a usable link adds nothing.
 *
 * @param {{ app?: object }} [data]
 * @returns {object} the new `app`
 */
export function getAppData({ app = {} } = {}) {
    const config = loadConfig({ app, warn: log.warn })

    if (config.social_media_links.length === 0) return app

    return {
        ...app,
        socialMediaLinks: config.social_media_links,
        socialMediaLinksLabel: config.aria_label,
        socialMediaLinksNewTab: config.open_in_new_tab,
    }
}
