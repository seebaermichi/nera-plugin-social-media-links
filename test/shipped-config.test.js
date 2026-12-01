import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadYaml } from '@nera-static/test-utils'
import { defaults, normalizeConfig } from '../src/config.js'
import { ROOT } from './helpers.js'

// `nera add social-media-links` copies this file into a site that has none.
// Active placeholder accounts would render dead links on every page, so the
// example list is commented out.
const shipped = path.join(ROOT, 'config/social-media-links.yaml')

describe('config/social-media-links.yaml', () => {
    it('reads without a warning and equals the defaults', () => {
        const warnings = []

        expect(normalizeConfig(loadYaml(shipped), { warn: (message) => warnings.push(message) })).toEqual(defaults())
        expect(warnings).toEqual([])
    })

    it('lists no placeholder links', () => {
        expect(loadYaml(shipped)).not.toHaveProperty('social_media_links')
    })
})
