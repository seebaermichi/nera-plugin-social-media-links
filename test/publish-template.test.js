import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { listFiles, publishTemplateSuite } from '@nera-static/test-utils'
import { ROOT, TEMPLATES, VIEWS } from './helpers.js'

// `npx nera-social-media-links` (bin/publish-template.js): the fleet's
// standard cases, run against the real bin in a temporary Nera project.

publishTemplateSuite({
    root: ROOT,
    pluginName: 'plugin-social-media-links',
    templates: TEMPLATES,
})

describe('publish-template command', () => {
    it('publishes every file under views/', () => {
        expect(listFiles(VIEWS)).toEqual(TEMPLATES)
    })

    // A bin named `publish-template` collides in node_modules/.bin with any
    // other package that claims the name, so the prefixed one is the only bin.
    it('is the package bin, under the prefixed name only, and the npm script', () => {
        const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'))

        expect(pkg.bin).toEqual({ 'nera-social-media-links': 'bin/publish-template.js' })
        expect(pkg.scripts['publish-template']).toBe('node ./bin/publish-template.js')
    })

    // index.js imports src/, so a tarball without it fails on import.
    it('ships the config, the entry point, src/ and the views with their bin', () => {
        const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'))

        expect(pkg.files).toEqual(['bin', 'config', 'index.js', 'src', 'views', 'CHANGELOG.md'])
    })
})
