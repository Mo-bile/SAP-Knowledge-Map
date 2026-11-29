import { test, expect } from '@playwright/test'

const maps = [
  ['01.comprehensive%20map.html', [['PROG', '03.ABAP%20program.html'], ['SQL', '04.Open%20SQL.html'], ['DDIC', '02.DDIC.html']]],
  ['02.DDIC.html', [['TBL_DEF', '03.ABAP%20program.html'], ['DB', '04.Open%20SQL.html']]],
  ['03.ABAP%20program.html', [['GLO', '02.DDIC.html'], ['SQL_GATE', '04.Open%20SQL.html']]],
  ['04.Open%20SQL.html', [['REQ', '03.ABAP%20program.html'], ['DB', '02.DDIC.html'], ['MEM', '03.ABAP%20program.html']]]
]

for (const [source, links] of maps) {
  test(`${source}: node links navigate inline and in fullscreen`, async ({ page }, testInfo) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    for (const fullscreen of [false, true]) {
      for (const [node, target] of links) {
        await page.goto(source)
        const diagram = page.locator('.mermaid')
        await expect(diagram.locator('svg')).toBeVisible()
        if (fullscreen) {
          await diagram.focus()
          await page.keyboard.press('Enter')
        }
        const scope = fullscreen ? page.getByRole('dialog', { name: 'Diagram viewer' }) : diagram
        const link = scope.locator('svg a').filter({ has: page.locator(`[id*="-flowchart-${node}-"]`) })
        await expect(link).toHaveCount(1)
        if (testInfo.project.name === 'mobile') await link.tap()
        else await link.click()
        await expect(page).toHaveURL(new URL(target, page.url()).href)
        await expect(page.locator('.mermaid svg')).toBeVisible()
        await expect(page.getByRole('dialog', { name: 'Diagram viewer' })).toHaveCount(0)
      }
    }
    expect(errors).toEqual([])
  })
}
