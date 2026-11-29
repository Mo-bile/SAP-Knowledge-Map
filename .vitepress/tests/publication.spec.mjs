import { test, expect } from '@playwright/test'
import { existsSync, readFileSync } from 'node:fs'

test('README and guidelines are excluded from the public site', async ({ request }) => {
  for (const path of ['GUIDELINES.html', 'readme.html', 'README.html', 'GUIDELINES.md', 'readme.md']) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(404)
  }
  const routes = Object.keys(JSON.parse(readFileSync('.vitepress/dist/hashmap.json', 'utf8')))
  expect(routes).toHaveLength(10) // Home, four maps, two weeks of problems/answers and changelog.
  expect(routes.filter(route => /readme|guidelines/i.test(route))).toEqual([])
  expect(existsSync('.vitepress/dist/GUIDELINES.html')).toBe(false)
})

test('home introduces learning pages and sidebar ends with the changelog', async ({ page }, testInfo) => {
  await page.goto('./')
  const main = page.locator('main')
  for (const title of ['Comprehensive Map', 'DDIC Map', 'ABAP Program Map', 'Open SQL Map', '퀴즈', '정답 및 해설']) {
    await expect(main.getByRole('link', { name: title, exact: true })).toBeVisible()
  }
  await expect(main).not.toContainText('로컬 실행')
  await expect(main).not.toContainText('GUIDELINES')
  const links = page.locator('.VPSidebar .VPSidebarItem a[href]')
  await expect(links).toHaveCount(7)
  await expect(links).toHaveText(['01. Comprehensive Map', '02. DDIC Map', '03. ABAP Program Map', '04. Open SQL Map', '퀴즈', '정답 및 해설', '디버깅 실습 & 개념 퀴즈'])
  const mentoring = page.locator('.VPSidebar .VPSidebarItem.level-1').filter({ hasText: '멘토링 1주차' })
  await expect(mentoring).toHaveCount(1)
  await expect(mentoring.locator('a[href]')).toHaveText(['퀴즈', '정답 및 해설'])
  await expect(page.locator('.VPSidebar')).not.toContainText('작성 원칙')
  await main.getByRole('link', { name: '퀴즈', exact: true }).click()
  await expect(page).toHaveURL(/fisrt%20week\/problem\.html$/)
  await expect(page.locator('main')).toContainText('문제')
  await page.locator('.VPDocFooter').getByRole('link', { name: /정답 및 해설/ }).click()
  await expect(page).toHaveURL(/fisrt%20week\/solution\.html$/)
  await expect(page.locator('main')).toContainText('해설')
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: '문서 목록', exact: true }).click()
  await page.locator('.VPSidebar').getByRole('link', { name: '업데이트 이력', exact: true }).click()
  await expect(page).toHaveURL(/changelog\.html$/)
  await expect(page.locator('main h1')).toHaveText('업데이트 이력')
  await expect(page.locator('main h2')).toHaveText(['2026.11.29', '2026.11.25', '2026.11.22'])
  await expect(page.locator('main')).toContainText('Open SQL')
  await expect(page.locator('main')).toContainText('퀴즈')
  await page.reload()
  await expect(page.locator('main h1')).toHaveText('업데이트 이력')
})

test('week 2 problems are discoverable while answers are accessible only by direct URL', async ({ page, request }, testInfo) => {
  const solutionPath = 'mentoring/second-week/solution.html'
  expect((await request.get(solutionPath)).status()).toBe(200)
  await page.goto('./')
  await page.locator('main').getByRole('link', { name: '디버깅 실습 & 개념 퀴즈', exact: true }).click()
  await expect(page).toHaveURL(/mentoring\/second-week\/problem\.html$/)
  await expect(page.locator('main h1')).toHaveText('2주차 디버깅 실습 & 개념 퀴즈')
  await expect(page.locator('main pre')).toContainText('REPORT z_mentoring_debug_week2.')
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: '문서 목록', exact: true }).click()
  const week2 = page.locator('.VPSidebar .VPSidebarItem.level-1').filter({ hasText: '멘토링 2주차' })
  await expect(week2.locator('a[href]')).toHaveText(['디버깅 실습 & 개념 퀴즈'])
  // Check home, existing learning pages and footer navigation for accidental answer links.
  for (const path of ['./', 'fisrt%20week/problem.html', 'fisrt%20week/solution.html', 'mentoring/second-week/problem.html', 'changelog.html']) {
    await page.goto(path)
    await expect(page.locator('a[href*="second-week/solution"]')).toHaveCount(0)
  }
  await page.goto(solutionPath)
  await expect(page.locator('main h1')).toHaveText('2주차 디버깅 해설 & 퀴즈 정답')
  await expect(page.locator('main')).toContainText('TRANSPORTING menu')
  await expect(page.locator('main')).toContainText('INTO CORRESPONDING FIELDS OF TABLE')
  await expect(page.locator('main')).toContainText('SELECT-OPTIONS so_curr FOR gv_curr.')
  await page.reload()
  await expect(page.locator('main h1')).toHaveText('2주차 디버깅 해설 & 퀴즈 정답')
  await expect(page.locator('.VPSidebar a[href*="second-week/solution"]')).toHaveCount(0)
})
