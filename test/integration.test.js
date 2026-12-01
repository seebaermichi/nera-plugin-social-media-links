import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { $, buildSite, makeSite, readPublic } from '@nera-static/test-utils'
import { ROOT, VIEWS } from './helpers.js'

// End to end through core's real pipeline: a throwaway site loads this
// repo's index.js as a local plugin, carries the shipped view under
// views/vendor/plugin-social-media-links/ as `npx nera-social-media-links`
// puts it there, includes it in its layout, and `run()` builds it.

const ENTRY = path.join(ROOT, 'index.js')

const FILES = {
    'views/vendor/plugin-social-media-links/social-media-links.pug': fs.readFileSync(
        path.join(VIEWS, 'social-media-links.pug'),
        'utf-8',
    ),
    'views/layout.pug': [
        'doctype html',
        'html',
        '    body',
        '        main!= content',
        '        footer',
        '            include /vendor/plugin-social-media-links/social-media-links',
    ].join('\n'),
    'pages/index.md': '---\nlayout: layout.pug\n---\nHome\n',
    'pages/about/me.md': '---\nlayout: layout.pug\n---\nMe\n',
}

/** The links of the built page's social navigation, as plain objects. */
function links(html) {
    const doc = $(html)
    return doc('footer nav.social-media-links > ul.social-media-links__list > li.social-media-links__item > a.social-media-links__link')
        .map((_, el) => ({
            href: doc(el).attr('href'),
            title: doc(el).attr('title'),
            target: doc(el).attr('target'),
            rel: doc(el).attr('rel'),
            icon: doc(el).find('.social-media-links__icon').html(),
            label: doc(el).find('.social-media-links__label').text(),
        }))
        .get()
}

describe('a site with social media links', () => {
    let root
    let warnings

    beforeAll(async () => {
        root = makeSite({
            plugins: { 'social-media-links': ENTRY },
            files: {
                ...FILES,
                'config/social-media-links.yaml': [
                    'aria_label: Follow us',
                    'open_in_new_tab: false',
                    'social_media_links:',
                    '    - name: GitHub',
                    '      href: https://github.com/example',
                    '      icon: <svg aria-hidden="true"></svg>',
                    '      icon_raw: true',
                    '    - name: Mastodon',
                    '      href: https://social.example/@me',
                    '      icon: <not an icon>',
                ].join('\n'),
            },
        })
        warnings = (await buildSite(root)).warnings
    }, 60_000)

    it('builds without warnings', () => {
        expect(warnings).toEqual([])
    })

    it('renders the navigation on every page', () => {
        const expected = [
            {
                href: 'https://github.com/example',
                title: 'GitHub',
                target: undefined,
                rel: 'noopener noreferrer',
                icon: '<svg aria-hidden="true"></svg>',
                label: 'GitHub',
            },
            {
                href: 'https://social.example/@me',
                title: 'Mastodon',
                target: undefined,
                rel: 'noopener noreferrer',
                icon: '&lt;not an icon&gt;',
                label: 'Mastodon',
            },
        ]

        expect(links(readPublic(root, 'index.html'))).toEqual(expected)
        expect(links(readPublic(root, 'about/me.html'))).toEqual(expected)
    })

    it('labels the <nav>', () => {
        expect($(readPublic(root, 'index.html'))('nav.social-media-links').attr('aria-label')).toBe('Follow us')
    })
})

describe('a site without config/social-media-links.yaml', () => {
    let root
    let warnings

    beforeAll(async () => {
        root = makeSite({ plugins: { 'social-media-links': ENTRY }, files: FILES })
        warnings = (await buildSite(root)).warnings
    }, 60_000)

    it('builds without warnings and renders no navigation', () => {
        expect(warnings).toEqual([])
        expect($(readPublic(root, 'index.html'))('footer').html().trim()).toBe('')
    })
})

describe('a site whose config has mistakes', () => {
    let root
    let warnings

    beforeAll(async () => {
        root = makeSite({
            plugins: { 'social-media-links': ENTRY },
            files: {
                ...FILES,
                'config/social-media-links.yaml': [
                    'open_in_new_tab: sometimes',
                    'social_media_links:',
                    '    - name: GitHub',
                    '      href: https://github.com/example',
                    '    -',
                ].join('\n'),
            },
        })
        warnings = (await buildSite(root)).warnings
    }, 60_000)

    it('names each mistake and builds on', () => {
        expect(warnings).toEqual([
            '⚠️ plugin-social-media-links: config/social-media-links.yaml: invalid open_in_new_tab "sometimes", using true',
            '⚠️ plugin-social-media-links: config/social-media-links.yaml: ignoring social_media_links[1], expected a mapping with name and href',
        ])
    })

    it('renders the usable link, in a new tab', () => {
        expect(links(readPublic(root, 'index.html'))).toEqual([
            {
                href: 'https://github.com/example',
                title: 'GitHub',
                target: '_blank',
                rel: 'noopener noreferrer',
                icon: '',
                label: 'GitHub',
            },
        ])
    })
})
