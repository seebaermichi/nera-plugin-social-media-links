import fs from 'node:fs'
import path from 'node:path'
import pug from 'pug'
import { describe, expect, it } from 'vitest'
import { captureConsole } from '@nera-static/test-utils'
import { ROOT, appFor, render } from './helpers.js'

// What the README shows is what the plugin does: its examples are run here.

const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf-8')

/** The fenced blocks of language `lang` below the heading `heading`, up to the next `## `. */
function blocks(heading, lang) {
    const section = readme.split(`\n${heading}\n`)[1].split('\n## ')[0]
    return [...section.matchAll(new RegExp(`\`\`\`${lang}\\n([\\s\\S]*?)\`\`\``, 'g'))].map((match) => match[1])
}

const usageYaml = blocks('## 🧩 Usage', 'yaml')[0]

describe('README.md', () => {
    it('shows the shipped config file as it is', () => {
        const shipped = fs.readFileSync(path.join(ROOT, 'config/social-media-links.yaml'), 'utf-8')

        expect(blocks('## ⚙️ Configuration', 'yaml')).toEqual([shipped])
    })

    it('shows under Generated Output what the template renders for the Usage config', () => {
        const [html] = blocks('## 📊 Generated Output', 'html')

        expect(html.replace(/\n\s*/g, '')).toBe(render(appFor(usageYaml)))
    })

    it('shows under Generated Output what the hook writes for the Usage config', () => {
        const [js] = blocks('## 📊 Generated Output', 'js')
        const app = {}
        new Function('app', js)(app)

        expect(appFor(usageYaml)).toEqual(app)
    })

    it('shows markup of your own that renders like the shipped template', () => {
        const own = blocks('## 🧩 Usage', 'pug').at(-1)

        for (const yaml of [usageYaml, `aria_label: Follow us\nopen_in_new_tab: false\n${usageYaml}`]) {
            const app = appFor(yaml)

            expect(pug.render(own, { app })).toBe(render(app))
        }
    })

    it('lists every warning under Warnings as the build prints it', () => {
        const warnings = captureConsole('warn')

        appFor('social_media_links:\n    - { name: GitHub, href: /gh }\n    -\n')
        appFor('social_media_links: nope\n')
        appFor('aria_label: ""\n')
        appFor('open_in_new_tab: "no"\n')
        appFor('label: Follow us\n')
        appFor('- a list\n')

        expect(blocks('## ⚠️ Warnings', 'text')[0].trimEnd().split('\n')).toEqual(warnings())
    })
})
