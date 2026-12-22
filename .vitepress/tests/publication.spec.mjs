import { test, expect } from '@playwright/test'
import { existsSync, readFileSync } from 'node:fs'

test('README and guidelines are excluded from the public site', async ({ request }) => {
  for (const path of ['GUIDELINES.html', 'readme.html', 'README.html', 'GUIDELINES.md', 'readme.md']) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(404)
  }
  const routes = Object.keys(JSON.parse(readFileSync('.vitepress/dist/hashmap.json', 'utf8')))
  expect(routes.filter(route => /readme|guidelines/i.test(route))).toEqual([])
  expect(existsSync('.vitepress/dist/GUIDELINES.html')).toBe(false)
})

test('home introduces learning pages and sidebar ends with the changelog', async ({ page }, testInfo) => {
  await page.goto('./')
  const main = page.locator('main')
  for (const title of ['Comprehensive Map', 'DDIC Map', 'ABAP Program Map', 'Open SQL Map', 'Screen Map', 'Modularization Map']) {
    await expect(main.getByRole('link', { name: title, exact: true })).toBeVisible()
  }
  const week1Problem = main.locator('a[href$="/first-week/problem.html"]')
  const week1Solution = main.locator('a[href$="/first-week/solution.html"]')
  await expect(week1Problem).toHaveText('퀴즈')
  await expect(week1Solution).toHaveText('정답 및 해설')
  await expect(main).not.toContainText('로컬 실행')
  await expect(main).not.toContainText('GUIDELINES')
  const links = page.locator('.VPSidebar .VPSidebarItem a[href]')
  await expect(links).toHaveText([
    '01. Comprehensive Map', '02. DDIC Map', '03. ABAP Program Map', '04. Open SQL Map', '05. Screen Map', '06. Modularization Map',
    '퀴즈', '정답 및 해설', '퀴즈', '정답 및 해설', '퀴즈', '정답 및 해설', '퀴즈', '정답 및 해설', '퀴즈'
  ])
  const mentoring = page.locator('.VPSidebar .VPSidebarItem.level-1').filter({ hasText: '멘토링 1주차' })
  await expect(mentoring).toHaveCount(1)
  await expect(mentoring.locator('a[href]')).toHaveText(['퀴즈', '정답 및 해설'])
  await expect(page.locator('.VPSidebar')).not.toContainText('작성 원칙')
  await week1Problem.click()
  await expect(page).toHaveURL(/mentoring\/first-week\/problem\.html$/)
  await expect(page.locator('main')).toContainText('문제')
  await page.locator('.VPDocFooter').getByRole('link', { name: /정답 및 해설/ }).click()
  await expect(page).toHaveURL(/mentoring\/first-week\/solution\.html$/)
  await expect(page.locator('main')).toContainText('해설')
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: '문서 목록', exact: true }).click()
  await page.locator('.VPSidebar').getByRole('link', { name: '업데이트 이력', exact: true }).click()
  await expect(page).toHaveURL(/changelog\.html$/)
  await expect(page.locator('main h1')).toHaveText('업데이트 이력')
  await expect(main.locator('h2#_2026-11-25')).toHaveText('2026.11.25')
  await expect(page.locator('main')).toContainText('Open SQL')
  await expect(page.locator('main')).toContainText('퀴즈')
  await page.reload()
  await expect(page.locator('main h1')).toHaveText('업데이트 이력')
})

test('week 2 answers are discoverable from the sidebar, footer and home', async ({ page, request }, testInfo) => {
  const solutionPath = 'mentoring/second-week/solution.html'
  expect((await request.get(solutionPath)).status()).toBe(200)
  await page.goto('./')
  await page.locator('main').getByRole('link', { name: '디버깅 실습 & 개념 퀴즈', exact: true }).click()
  await expect(page).toHaveURL(/mentoring\/second-week\/problem\.html$/)
  await expect(page.locator('main h1')).toHaveText('2주차 디버깅 실습 & 핵심 개념 퀴즈')
  await expect(page.locator('main pre')).toContainText('CLEAR : gs_menu, gt_menu.')
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: '문서 목록', exact: true }).click()
  const week2 = page.locator('.VPSidebar .VPSidebarItem.level-1').filter({ hasText: '멘토링 2주차' })
  await expect(week2.locator('a[href]')).toHaveText(['퀴즈', '정답 및 해설'])
  await week2.getByRole('link', { name: '정답 및 해설', exact: true }).click()
  await expect(page).toHaveURL(/mentoring\/second-week\/solution\.html$/)
  await expect(page.locator('main h1')).toHaveText('디버깅 해설 & 퀴즈 정답')
  await expect(page.locator('main')).toContainText('TRANSPORTING menu')
  await expect(page.locator('main')).toContainText('INTO CORRESPONDING FIELDS OF TABLE')
  await expect(page.locator('main')).toContainText('SELECT-OPTIONS so_curr FOR gv_curr.')
  await page.reload()
  await expect(page.locator('main h1')).toHaveText('디버깅 해설 & 퀴즈 정답')
  await expect(page.locator('.VPSidebarItem.is-active > .item > a[href*="second-week/solution"]')).toHaveCount(1)
  await page.goto('mentoring/second-week/problem.html')
  await page.locator('.VPDocFooter a[href$="/mentoring/second-week/solution.html"]').click()
  await expect(page).toHaveURL(/mentoring\/second-week\/solution\.html$/)
  await page.goto('./')
  await page.locator('main').getByRole('link', { name: '디버깅 해설 & 퀴즈 정답', exact: true }).click()
  await expect(page).toHaveURL(/mentoring\/second-week\/solution\.html$/)
})

test('week 3 quiz has collapsed hints and the answer is accessible from the sidebar', async ({ page }, testInfo) => {
  await page.goto('./')
  const main = page.locator('main')
  const problemLink = main.locator('a[href$="/third-week/problem.html"]')
  await expect(problemLink).toHaveText('퀴즈')
  await problemLink.click()
  await expect(page).toHaveURL(/mentoring\/third-week\/problem\.html$/)
  await expect(main.locator('a[href$="/images/detail-result.png"] img')).toBeVisible()
  await expect(main.locator('img[src$="/images/summary-result.png"]')).toBeVisible()

  const hints = main.locator('details')
  await expect(hints).toHaveCount(6)
  await expect(main.locator('details[open]')).toHaveCount(0)
  const codeHints = hints.filter({ has: page.locator('pre') })
  await expect(codeHints).toHaveCount(2)
  for (const hint of await codeHints.all()) {
    await expect(hint.locator('pre')).toBeHidden()
    await hint.locator('summary').click()
    await expect(hint.locator('pre')).toBeVisible()
    await expect(hint.locator('pre')).toContainText('SELECT')
    await hint.locator('summary').click()
    await expect(hint.locator('pre')).toBeHidden()
  }

  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: '문서 목록', exact: true }).click()
  const week3 = page.locator('.VPSidebar .VPSidebarItem.level-1').filter({ hasText: '멘토링 3주차' })
  await expect(week3.locator('a[href]')).toHaveText(['퀴즈', '정답 및 해설'])
  await week3.getByRole('link', { name: '정답 및 해설', exact: true }).click()
  await expect(page).toHaveURL(/mentoring\/third-week\/answer\.html$/)
  await expect(main.locator('h1')).toHaveText('3주차 멘토링 정답 및 해설')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
  await expect(main.locator('img[src$="/images/count-result.png"]')).toBeVisible()
})

test('week 4 answers are linked from home, sidebar and quiz', async ({ page }) => {
  await page.goto('./')
  const main = page.locator('main')
  const quiz = main.locator('a[href$="/fourth-week/problem.html"]')
  const answer = 'a[href$="/fourth-week/answer.html"]'
  await expect(quiz).toHaveText('퀴즈')
  await expect(main.locator(answer)).toHaveText('정답 및 해설')
  await expect(page.locator('a[href*="/fifth-week/answer"]')).toHaveCount(0)
  await quiz.click()
  await expect(main.locator('h2')).toHaveCount(5)
  await expect(main.locator('pre')).toHaveCount(3)
  for (const title of ['03. ABAP Program Map', '05. Screen Map', '3주차 문제 1']) {
    const link = main.getByRole('link', { name: title, exact: true }).first()
    const url = await link.evaluate(a => a.href)
    expect((await page.request.get(url)).status(), url).toBe(200)
  }
  const week4 = page.locator('.VPSidebar .VPSidebarItem.level-1').filter({ hasText: '멘토링 4주차' })
  await expect(week4.locator('a[href]')).toHaveText(['퀴즈', '정답 및 해설'])
  await expect(week4.locator(answer)).toHaveCount(1)
  await page.locator('.VPDocFooter').locator(answer).click()
  await expect(main.locator('h1')).toHaveText('4주차 멘토링 정답 및 해설')
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0)
  await expect(page.locator('.VPDocFooter a[href$="/fourth-week/problem.html"]')).toHaveCount(1)
  await expect(main).toContainText('SCREEN-ACTIVE')
  await expect(main).toContainText('PERFORM process_data.')
})

for (const document of ['problem', 'solution']) {
  test(`week 1 ${document}: legacy links redirect to the canonical mentoring URL`, async ({ page, request }, testInfo) => {
    const canonicalPath = `mentoring/first-week/${document}.html`
    expect((await request.get(canonicalPath)).status()).toBe(200)
    await page.goto(`fisrt%20week/${document}.html?from=bookmark#legacy-bookmark`)
    await expect(page).toHaveURL(new RegExp(`mentoring/first-week/${document}\\.html\\?from=bookmark#legacy-bookmark$`))
    await expect(page.locator('main')).toContainText(document === 'problem' ? '문제' : '해설')
    await page.reload()
    if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: '문서 목록', exact: true }).click()
    await expect(page.locator(`.VPSidebarItem.is-active > .item > a[href$="/${canonicalPath}"]`)).toHaveCount(1)
  })
}
