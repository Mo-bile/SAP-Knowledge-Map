import { test, expect } from '@playwright/test'

const november = '2026.11.25 · Open SQL 지도 추가 및 실행 흐름 정리'
const december = '2026.12.01 · ABAP 메모리·조회·디버깅 관계 정리'
const combined = '2026.12.12~13 · Report와 선택 화면 흐름 개선 전'
const abap = '03.ABAP%20program.html'
const ddic = '02.DDIC.html'

test('a past version changes only the selected map and other links open current pages', async ({ page }, testInfo) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const mobile = testInfo.project.name === 'mobile'
  const sidebar = page.locator('.VPSidebar')
  const main = page.locator('main')
  const mapHeader = page.locator('.map-heading')
  const diagram = page.locator('.mermaid').first()
  const pastMaps = mapHeader.getByText('과거 MAP 보기', { exact: true })

  await page.goto('./')
  await expect(page.getByRole('link', { name: 'MAP 히스토리', exact: true, includeHidden: true })).toHaveCount(0)
  await main.getByRole('link', { name: 'ABAP Program Map', exact: true }).click()
  await expect(page).toHaveURL(url => url.pathname === `/SAP-Knowledge-Map/${abap}`)
  await pastMaps.click({ timeout: 5_000 })
  await expect(mapHeader.getByRole('link', { name: /^2026\.12\.1[23]/ })).toHaveCount(1)
  await expect(mapHeader.getByRole('link', { name: combined, exact: true })).toBeVisible()
  await expect(mapHeader.locator('a[href*="2026-12-12/03."]')).toHaveCount(1)
  await expect(mapHeader.getByRole('link', { name: november, exact: true })).toHaveAttribute('href', `/SAP-Knowledge-Map/history/2026-11-25/${abap}`)
  await expect(mapHeader.getByRole('link', { name: december, exact: true })).toHaveAttribute('href', `/SAP-Knowledge-Map/history/2026-12-01/${abap}`)
  await mapHeader.getByRole('link', { name: november, exact: true }).click()
  await expect(page).toHaveURL(url => url.pathname === `/SAP-Knowledge-Map/history/2026-11-25/${abap}`)
  await expect(mapHeader.getByText(november, { exact: true })).toBeVisible()
  await expect(diagram.locator('svg')).toBeVisible()

  if (mobile) await page.getByRole('button', { name: '문서 목록', exact: true }).click()
  const ddicMenu = sidebar.getByRole('link', { name: '02. DDIC Map', exact: true })
  await expect(ddicMenu).toHaveAttribute('href', `/SAP-Knowledge-Map/${ddic}`, { timeout: 5_000 })
  await expect(sidebar.locator('a[href*="/history/"]')).toHaveCount(0)
  const week2 = sidebar.locator('.VPSidebarItem.level-1').filter({ hasText: '멘토링 2주차' })
  await expect(week2.getByRole('link', { name: '퀴즈', exact: true })).toBeVisible()
  await ddicMenu.click()
  await expect(page).toHaveURL(url => url.pathname === `/SAP-Knowledge-Map/${ddic}`)
  await expect(mapHeader.getByRole('link', { name: '현재 MAP 보기', exact: true })).toHaveCount(0)

  await pastMaps.click()
  await expect(mapHeader.getByRole('link', { name: december, exact: true })).toHaveCount(0)
  await mapHeader.getByRole('link', { name: november, exact: true }).click()
  await expect(page).toHaveURL(url => url.pathname === `/SAP-Knowledge-Map/history/2026-11-25/${ddic}`)
  await page.reload()
  await expect(mapHeader.getByText(november, { exact: true })).toBeVisible()
  await mapHeader.getByRole('link', { name: '현재 MAP 보기', exact: true }).click()
  await expect(page).toHaveURL(url => url.pathname === `/SAP-Knowledge-Map/${ddic}`)

  await page.goto(`history/2026-12-01/${abap}`)
  await expect(page).toHaveURL(url => url.pathname === `/SAP-Knowledge-Map/history/2026-12-01/${abap}`)
  await expect(mapHeader.getByText(december, { exact: true })).toBeVisible()
  await expect(diagram.locator('svg')).toBeVisible()

  await diagram.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Diagram viewer' })
  const link = dialog.locator('svg a').filter({ has: page.locator('[id*="-flowchart-GLO-"]') })
  if (mobile) await link.tap()
  else await link.click()
  await expect(page).toHaveURL(url => url.pathname === `/SAP-Knowledge-Map/${ddic}`)
  await expect(dialog).toHaveCount(0)
  await expect(mapHeader.getByRole('heading', { name: 'DDIC Map' })).toBeVisible()
  await expect(mapHeader.getByRole('link', { name: '현재 MAP 보기', exact: true })).toHaveCount(0)
  expect(errors).toEqual([])
})

test('the combined entry opens the first available Screen snapshot', async ({ page }) => {
  await page.goto('05.Screen.html')
  const header = page.locator('.map-heading')
  await header.getByText('과거 MAP 보기', { exact: true }).click()
  await header.getByRole('link', { name: combined, exact: true }).click()
  await expect(page).toHaveURL(/history\/2026-12-13\/05\.Screen\.html$/)
  await expect(header.getByText(combined, { exact: true })).toBeVisible()
})
