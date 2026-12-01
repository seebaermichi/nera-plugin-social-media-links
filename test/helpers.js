import path from 'node:path'
import pug from 'pug'
import { useSiteCwd } from '@nera-static/test-utils'
import { getAppData } from '../index.js'

export const ROOT = path.resolve(import.meta.dirname, '..')
export const VIEWS = path.join(ROOT, 'views')

/** Every file the plugin ships under views/, relative to it. */
export const TEMPLATES = ['fontawesome-cdn-link.pug', 'social-media-links.pug']

/** The site's config file, as the hook looks for it. */
export const CONFIG = 'config/social-media-links.yaml'

/**
 * `app` as the hook returns it for a site whose config/social-media-links.yaml
 * is `yaml` (`null`: the site has no such file). Stubs `process.cwd()` for
 * the running test.
 *
 * @param {string | null} yaml
 * @param {object} [app]
 * @returns {object}
 */
export function appFor(yaml, app = {}) {
    useSiteCwd(yaml === null ? {} : { [CONFIG]: yaml })
    return getAppData({ app })
}

/**
 * The shipped template rendered with `app`.
 *
 * @param {object} app
 * @returns {string}
 */
export function render(app) {
    return pug.renderFile(path.join(VIEWS, 'social-media-links.pug'), { app })
}
