import { describe, expect, it } from 'vitest'
import { useSiteCwd } from '@nera-static/test-utils'
import { CONFIG_FILE, defaults, loadConfig, normalizeConfig } from '../src/config.js'
import { CONFIG } from './helpers.js'

/** `raw` normalized, plus the warnings it gave. */
function read(raw) {
    const warnings = []
    return { config: normalizeConfig(raw, { warn: (message) => warnings.push(message) }), warnings }
}

const FACEBOOK = { name: 'Facebook', href: 'https://f.example' }

describe('defaults', () => {
    it('names no link, the label "Social media" and the new tab', () => {
        expect(defaults()).toEqual({ aria_label: 'Social media', open_in_new_tab: true, social_media_links: [] })
    })

    it('returns a fresh copy on every call', () => {
        defaults().social_media_links.push(FACEBOOK)

        expect(defaults().social_media_links).toEqual([])
    })
})

describe('normalizeConfig', () => {
    it.each([[{}], [null], [undefined]])('gives the defaults for %o, without a warning', (raw) => {
        expect(read(raw)).toEqual({ config: defaults(), warnings: [] })
    })

    it.each([[['a', 'b']], ['hello'], [5]])('warns about a top level that is no mapping: %o', (raw) => {
        expect(read(raw)).toEqual({
            config: defaults(),
            warnings: [`${CONFIG_FILE}: expected a mapping at the top level, using defaults`],
        })
    })

    it('warns about an unknown key and ignores it', () => {
        expect(read({ links: [FACEBOOK], toString: 1 })).toEqual({
            config: defaults(),
            warnings: [
                `${CONFIG_FILE}: ignoring unknown key "links"`,
                `${CONFIG_FILE}: ignoring unknown key "toString"`,
            ],
        })
    })

    it('keeps the default of a key without a value', () => {
        expect(read({ aria_label: null, open_in_new_tab: null, social_media_links: null })).toEqual({
            config: defaults(),
            warnings: [],
        })
    })

    describe('aria_label', () => {
        it('is taken as written', () => {
            expect(read({ aria_label: ' Follow us ' }).config.aria_label).toBe(' Follow us ')
        })

        it.each([
            ['', '""'],
            ['   ', '"   "'],
            [5, '5'],
            [0, '0'],
            [true, 'true'],
            [false, 'false'],
            [['a', 'b'], '["a","b"]'],
            [{ en: 'Follow us' }, '{"en":"Follow us"}'],
        ])('warns about %o and keeps the default', (value, shown) => {
            expect(read({ aria_label: value })).toEqual({
                config: defaults(),
                warnings: [`${CONFIG_FILE}: invalid aria_label ${shown}, using "Social media"`],
            })
        })
    })

    describe('open_in_new_tab', () => {
        it.each([[true], [false]])('takes %o', (value) => {
            expect(read({ open_in_new_tab: value })).toEqual({
                config: { ...defaults(), open_in_new_tab: value },
                warnings: [],
            })
        })

        // Only an explicit `false` ever turned the new tab off.
        it.each([
            ['false', '"false"'],
            ['no', '"no"'],
            [0, '0'],
            [[], '[]'],
        ])('warns about %o and keeps the new tab', (value, shown) => {
            expect(read({ open_in_new_tab: value })).toEqual({
                config: defaults(),
                warnings: [`${CONFIG_FILE}: invalid open_in_new_tab ${shown}, using true`],
            })
        })
    })

    describe('social_media_links', () => {
        it('takes every mapping as it is written, extra keys included', () => {
            const links = [
                { ...FACEBOOK, icon: '<i class="fab fa-facebook"></i>', icon_raw: true },
                { name: 'GitHub', href: 'https://g.example', rel_me: true },
                { name: 'no href' },
                {},
            ]

            expect(read({ social_media_links: links })).toEqual({
                config: { ...defaults(), social_media_links: links },
                warnings: [],
            })
        })

        it.each([
            ['nope', '"nope"'],
            [3, '3'],
            [{ facebook: FACEBOOK }, '{"facebook":{"name":"Facebook","href":"https://f.example"}}'],
        ])('warns about %o, which is no list, and names no link', (value, shown) => {
            expect(read({ social_media_links: value })).toEqual({
                config: defaults(),
                warnings: [`${CONFIG_FILE}: invalid social_media_links ${shown}, using []`],
            })
        })

        // A dangling `-` parses to null. It once reached the template and
        // failed the whole build.
        it('leaves out an entry that is no mapping, with a warning that names it', () => {
            const ignoring = (index) => (
                `${CONFIG_FILE}: ignoring social_media_links[${index}], expected a mapping with name and href`
            )

            expect(read({ social_media_links: [FACEBOOK, null, 'https://scalar.example', 5, true] })).toEqual({
                config: { ...defaults(), social_media_links: [FACEBOOK] },
                warnings: [ignoring(1), ignoring(2), ignoring(3), ignoring(4)],
            })
        })

        // 2.x took a nested list for a link and rendered an empty <a>.
        it('leaves out an entry that is a list', () => {
            const { config, warnings } = read({ social_media_links: [['x', 'y'], FACEBOOK, []] })

            expect(config.social_media_links).toEqual([FACEBOOK])
            expect(warnings).toHaveLength(2)
        })
    })
})

describe('loadConfig', () => {
    it('gives the defaults for a site without the file', () => {
        expect(loadConfig({ cwd: useSiteCwd() })).toEqual(defaults())
    })

    it('reads config/social-media-links.yaml below cwd', () => {
        const cwd = useSiteCwd({ [CONFIG]: 'aria_label: Follow us\nopen_in_new_tab: false\n' })

        expect(loadConfig({ cwd })).toEqual({ ...defaults(), aria_label: 'Follow us', open_in_new_tab: false })
    })

    it('reads the folder the build uses for its config', () => {
        const cwd = useSiteCwd({
            [CONFIG]: 'aria_label: default folder\n',
            'settings/social-media-links.yaml': 'aria_label: moved folder\n',
        })

        expect(loadConfig({ cwd, app: { folders: { config: 'settings' } } }).aria_label).toBe('moved folder')
        expect(loadConfig({ cwd, app: {} }).aria_label).toBe('default folder')
    })

    it('hands warnings to the given function', () => {
        const warnings = []
        const cwd = useSiteCwd({ [CONFIG]: 'label: Follow us\n' })

        loadConfig({ cwd, warn: (message) => warnings.push(message) })

        expect(warnings).toEqual([`${CONFIG_FILE}: ignoring unknown key "label"`])
    })
})
