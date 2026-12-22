import { test, expect } from '@playwright/test'

const maps = [
  ['01.comprehensive%20map.html', [['FM', '06.Modularization.html'], ['SCR', '05.Screen.html'], ['PROG', '03.ABAP%20program.html'], ['SQL', '04.Open%20SQL.html'], ['DDIC', '02.DDIC.html']]],
  ['02.DDIC.html', [['TBL_DEF', '03.ABAP%20program.html'], ['DB', '04.Open%20SQL.html']]],
  ['03.ABAP%20program.html', [['MOD_GATE', '06.Modularization.html'], ['SCR_GATE', '05.Screen.html'], ['E2', '05.Screen.html', 1], ['GLO', '02.DDIC.html'], ['SQL_GATE', '04.Open%20SQL.html']]],
  ['04.Open%20SQL.html', [['REQ', '03.ABAP%20program.html'], ['DB', '02.DDIC.html'], ['MEM', '03.ABAP%20program.html']]],
  ['05.Screen.html', [['UI_EL', '03.ABAP%20program.html'], ['BACK_ABAP', '03.ABAP%20program.html'], ['PROCESS', '03.ABAP%20program.html', 1], ['REUSE', '06.Modularization.html', 1]]],
  ['06.Modularization.html', [['CALLER', '03.ABAP%20program.html'], ['REQUEST', '03.ABAP%20program.html', 1]]]
]

test('map links stay underlined and cursors distinguish zoom, pan and navigation', async ({ page }, testInfo) => {
  await page.goto('02.DDIC.html')
  const diagram = page.locator('.mermaid')
  await expect(diagram.locator('svg')).toBeVisible()
  for (const fullscreen of [false, true]) {
    if (fullscreen) {
      await diagram.focus()
      await page.keyboard.press('Enter')
    }
    const scope = fullscreen ? page.getByRole('dialog', { name: 'Diagram viewer' }) : diagram
    const linkLabel = scope.locator('svg a .nodeLabel p').first()
    await expect(linkLabel).toHaveCSS('text-decoration-line', 'underline')
    await expect(linkLabel).toHaveCSS('cursor', 'pointer')
    const plainLabel = scope.locator('svg .nodeLabel p')
    const plainIndex = await plainLabel.evaluateAll(nodes => nodes.findIndex(node => !node.closest('a')))
    await expect(plainLabel.nth(plainIndex)).toHaveCSS('cursor', fullscreen ? 'grab' : 'zoom-in')
    if (fullscreen && testInfo.project.name === 'desktop') {
      await scope.getByRole('button', { name: 'Zoom in', exact: true }).click()
      await page.mouse.move(20, 20)
      await page.mouse.down()
      await expect(linkLabel).toHaveCSS('cursor', 'grabbing')
      await page.mouse.up()
      await expect(linkLabel).toHaveCSS('cursor', 'pointer')
    }
  }
})

for (const [source, links] of maps) {
  test(`${source}: node links navigate inline and in fullscreen`, async ({ page }, testInfo) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    for (const fullscreen of [false, true]) {
      for (const [node, target, index = 0] of links) {
        await page.goto(source)
        const diagram = page.locator('.mermaid').nth(index)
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
        await expect(page.locator('.mermaid svg').first()).toBeVisible()
        await expect(page.getByRole('dialog', { name: 'Diagram viewer' })).toHaveCount(0)
      }
    }
    expect(errors).toEqual([])
  })
}

test('sidebar toggle and title home link have separate targets', async ({ page, isMobile }) => {
  await page.goto('changelog.html')
  const title = page.locator('.VPNavBarTitle a')
  const toggle = page.locator('.sidebar-toggle')
  if (isMobile) {
    await expect(toggle).toBeHidden()
    await page.getByRole('button', { name: '문서 목록' }).click()
    await expect(page.locator('.VPSidebar')).toBeInViewport()
    await page.keyboard.press('Escape')
  } else {
    const content = page.locator('.VPContent')
    const padding = await content.evaluate(el => getComputedStyle(el).paddingLeft)
    await toggle.click()
    await expect(page.locator('.VPSidebar')).toBeHidden()
    await expect(content).toHaveCSS('padding-left', '0px')
    await toggle.click()
    await expect(page.locator('.VPSidebar')).toBeVisible()
    await expect(content).toHaveCSS('padding-left', padding)
    const box = await title.boundingBox()
    await page.mouse.click(box.x + box.width + 5, box.y + box.height / 2)
    await expect(page).toHaveURL(/changelog.html$/)
  }
  await title.click()
  await expect(page).toHaveURL(/SAP-Knowledge-Map\/$/)
})
