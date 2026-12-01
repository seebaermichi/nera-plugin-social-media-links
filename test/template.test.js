import { describe, expect, it } from 'vitest'
import { appFor, render } from './helpers.js'

// The shipped view, rendered from what the hook returns for a config: the
// chain a build runs, YAML → getAppData → template. Markup and class names
// are the public contract a site styles against.

const item = ({ href, name, icon = '', target = ' target="_blank"' }) => (
    '<li class="social-media-links__item">' +
        `<a class="social-media-links__link" href="${href}" title="${name}"${target} rel="noopener noreferrer">` +
        `<span class="social-media-links__icon">${icon}</span>` +
        `<span class="social-media-links__label">${name}</span>` +
        '</a></li>'
)

const nav = (items, label = 'Social media') => (
    `<nav class="social-media-links" aria-label="${label}"><ul class="social-media-links__list">${items}</ul></nav>`
)

const LINKS = `
social_media_links:
    - name: Facebook
      href: https://facebook.com/yourpage
      icon: <i class="fab fa-facebook" aria-hidden="true"></i>
      icon_raw: true
    - name: GitHub
      href: https://github.com/yourusername
`

describe('views/social-media-links.pug', () => {
    // The README's "Generated Output" section shows exactly this markup.
    it('renders the links as a labelled navigation, opening in a new tab', () => {
        expect(render(appFor(LINKS))).toBe(nav(
            item({
                href: 'https://facebook.com/yourpage',
                name: 'Facebook',
                icon: '<i class="fab fa-facebook" aria-hidden="true"></i>',
            }) +
            item({ href: 'https://github.com/yourusername', name: 'GitHub' }),
        ))
    })

    it('puts aria_label on the <nav>', () => {
        expect(render(appFor(`aria_label: Follow us\n${LINKS}`))).toContain(
            '<nav class="social-media-links" aria-label="Follow us">',
        )
    })

    it('drops the target with open_in_new_tab: false, keeping rel', () => {
        expect(render(appFor('open_in_new_tab: false\nsocial_media_links:\n    - { name: GitHub, href: /gh }\n'))).toBe(
            nav(item({ href: '/gh', name: 'GitHub', target: '' })),
        )
    })

    it('keeps the target with open_in_new_tab: true', () => {
        expect(render(appFor(`open_in_new_tab: true\n${LINKS}`))).toContain('target="_blank"')
    })

    it('opens in a new tab for a template published before 2.3.0, which sets no flag', () => {
        expect(render({ socialMediaLinks: [{ name: 'GitHub', href: '/gh' }] })).toBe(
            nav(item({ href: '/gh', name: 'GitHub' })),
        )
    })

    it('escapes an icon by default', () => {
        const html = render(appFor('social_media_links:\n    - name: Evil\n      href: https://example.com\n      icon: <script>alert(1)</script>\n'))

        expect(html).toContain('<span class="social-media-links__icon">&lt;script&gt;alert(1)&lt;/script&gt;</span>')
    })

    // Raw output for one entry must not unescape the others.
    it('writes an icon as HTML only for the entry that sets icon_raw', () => {
        const html = render(appFor([
            'social_media_links:',
            '    - name: Trusted',
            '      href: https://a.example',
            '      icon: <i class="fab fa-github"></i>',
            '      icon_raw: true',
            '    - name: Untrusted',
            '      href: https://b.example',
            '      icon: <img src=x onerror=alert(1)>',
        ].join('\n')))

        expect(html).toContain('<span class="social-media-links__icon"><i class="fab fa-github"></i></span>')
        expect(html).toContain('<span class="social-media-links__icon">&lt;img src=x onerror=alert(1)&gt;</span>')
    })

    it('escapes the name and the href', () => {
        const html = render(appFor('social_media_links:\n    - name: <b>Tom & Co</b>\n      href: https://example.com/?a=1&b="2"\n'))

        expect(html).toContain('href="https://example.com/?a=1&amp;b=&quot;2&quot;"')
        expect(html).toContain('title="&lt;b&gt;Tom &amp; Co&lt;/b&gt;"')
        expect(html).toContain('<span class="social-media-links__label">&lt;b&gt;Tom &amp; Co&lt;/b&gt;</span>')
    })

    it.each([
        ['a site without the file', null],
        ['an empty list', 'social_media_links: []\n'],
        ['a list without a mapping', 'social_media_links:\n    -\n    -\n'],
    ])('renders nothing for %s', (_, yaml) => {
        expect(render(appFor(yaml))).toBe('')
    })
})
