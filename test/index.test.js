import { beforeEach, describe, expect, it } from 'vitest'
import { captureConsole, useSiteCwd, writeFiles } from '@nera-static/test-utils'
import * as plugin from '../index.js'
import { CONFIG, appFor } from './helpers.js'

const LINKS = `
social_media_links:
    - name: Facebook
      href: https://facebook.com/yourpage
      icon: <i class="fab fa-facebook" aria-hidden="true"></i>
      icon_raw: true
    - name: GitHub
      href: https://github.com/yourusername
      icon: GH
`

const FACEBOOK = {
    name: 'Facebook',
    href: 'https://facebook.com/yourpage',
    icon: '<i class="fab fa-facebook" aria-hidden="true"></i>',
    icon_raw: true,
}
const GITHUB = { name: 'GitHub', href: 'https://github.com/yourusername', icon: 'GH' }

// Every warning as the logger prints it: the plugin, then the file.
const PREFIX = '⚠️ plugin-social-media-links: config/social-media-links.yaml'

let warnings

beforeEach(() => {
    warnings = captureConsole('warn')
})

describe('plugin hooks', () => {
    it('exports the hook and nothing else', () => {
        expect(Object.keys(plugin)).toEqual(['getAppData'])
    })

    it('exports a synchronous hook, as core expects', () => {
        expect(plugin.getAppData.constructor.name).toBe('Function')
    })

    it('returns an empty app when called without app data and without links', () => {
        useSiteCwd()

        expect(plugin.getAppData()).toEqual({})
        expect(plugin.getAppData({})).toEqual({})
    })
})

describe('getAppData', () => {
    it('writes the links, the label and the new-tab flag to app, keeping the rest', () => {
        expect(appFor(LINKS, { title: 'Test Site' })).toEqual({
            title: 'Test Site',
            socialMediaLinks: [FACEBOOK, GITHUB],
            socialMediaLinksLabel: 'Social media',
            socialMediaLinksNewTab: true,
        })
        expect(warnings()).toEqual([])
    })

    it('takes the label and the new-tab flag from the config', () => {
        const app = appFor(`aria_label: Follow us\nopen_in_new_tab: false\n${LINKS}`)

        expect(app.socialMediaLinksLabel).toBe('Follow us')
        expect(app.socialMediaLinksNewTab).toBe(false)
    })

    it('does not change the app it was given', () => {
        const app = { title: 'Test Site' }

        expect(appFor(LINKS, app)).not.toBe(app)
        expect(app).toEqual({ title: 'Test Site' })
    })

    it.each([
        ['a site without the file', null],
        ['an empty file', ''],
        ['a file of comments', '# social_media_links:\n#     - name: Facebook\n'],
        ['a file without a list', 'aria_label: Follow us\nopen_in_new_tab: false\n'],
        ['an empty list', 'social_media_links: []\n'],
    ])('returns app as it came for %s, without a warning', (_, yaml) => {
        const app = { title: 'Test Site', socialMediaLinks: 'set by someone else' }

        expect(appFor(yaml, app)).toBe(app)
        expect(warnings()).toEqual([])
    })

    it('returns app as it came when social_media_links is no list, and says so', () => {
        const app = { title: 'Test Site' }

        expect(appFor('social_media_links: nope\n', app)).toBe(app)
        expect(warnings()).toEqual([
            `${PREFIX}: invalid social_media_links "nope", using []`,
        ])
    })

    it('leaves out the entries that are no mapping, and says which', () => {
        const app = appFor([
            'social_media_links:',
            '    - name: Facebook',
            '      href: https://f.example',
            '    -',
            '    - https://scalar.example',
            '    - [nested, list]',
        ].join('\n'))

        expect(app.socialMediaLinks).toEqual([{ name: 'Facebook', href: 'https://f.example' }])
        expect(warnings()).toEqual([1, 2, 3].map((index) => (
            `${PREFIX}: ignoring social_media_links[${index}], expected a mapping with name and href`
        )))
    })

    it('returns app as it came when no entry is a mapping', () => {
        const app = { title: 'Test Site' }

        expect(appFor('social_media_links:\n    -\n    - [nested]\n', app)).toBe(app)
        expect(warnings()).toHaveLength(2)
    })

    it('reads the config again on every call, so `nera dev` sees an edit', () => {
        const site = useSiteCwd({ [CONFIG]: LINKS })
        expect(plugin.getAppData({ app: {} }).socialMediaLinks).toHaveLength(2)

        writeFiles(site, { [CONFIG]: 'social_media_links:\n    - name: Only\n      href: https://example.com\n' })

        expect(plugin.getAppData({ app: {} }).socialMediaLinks).toEqual([{ name: 'Only', href: 'https://example.com' }])
    })

    it('reads the config folder the build uses', () => {
        useSiteCwd({ 'settings/social-media-links.yaml': LINKS })

        expect(plugin.getAppData({ app: { folders: { config: 'settings' } } }).socialMediaLinks).toHaveLength(2)
        expect(plugin.getAppData({ app: {} })).toEqual({})
    })

    it('warns with the plugin name and the file', () => {
        appFor(`aria_label: 5\nlabel: Follow us\n${LINKS}`)

        expect(warnings()).toEqual([
            `${PREFIX}: invalid aria_label 5, using "Social media"`,
            `${PREFIX}: ignoring unknown key "label"`,
        ])
    })
})
