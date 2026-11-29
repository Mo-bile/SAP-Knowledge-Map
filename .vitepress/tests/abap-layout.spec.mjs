import { test, expect } from '@playwright/test'

test('ABAP runtime and state observation stay compact', async ({ page }) => {
  await page.goto('03.ABAP%20program.html')
  const diagram = page.locator('.mermaid')
  await expect(diagram.locator('svg')).toBeVisible()
  // The observation relationship belongs to the memory block, not only WA.
  await expect(diagram.locator('.flowchart-link[id*="-L_STEP2_DEBUG_"]')).toHaveCount(1)
  const executionLink = diagram.locator('.flowchart-link[id*="-L_DEBUG_STEP3_"]')
  await expect(executionLink).toHaveCount(1)
  await expect(executionLink).toHaveAttribute('marker-start', /pointStart/)
  await expect(executionLink).toHaveAttribute('marker-end', /pointEnd/)
  const layout = await diagram.locator('svg').evaluate(svg => {
    const group = svg.querySelector('.cluster[id$="-STEP3"]')
    const roles = [...svg.querySelectorAll('.node')].filter(node => /-flowchart-(SCR_GATE|LOGIC|SQL_GATE)-/.test(node.id))
    const bounds = group.getBoundingClientRect()
    const roleBounds = roles.map(node => node.getBoundingClientRect())
    const observer = svg.querySelector('.node[id*="-flowchart-DEBUG-"]').getBoundingClientRect()
    const memory = svg.querySelector('.cluster[id$="-STEP2"]').getBoundingClientRect()
    const observerCenterY = observer.top + observer.height / 2
    return {
      roleCount: roles.length,
      observerAlongsideMemory: (observer.left >= memory.right || observer.right <= memory.left) && observerCenterY >= memory.top && observerCenterY <= memory.bottom,
      bottomGap: bounds.bottom - Math.max(...roleBounds.map(rect => rect.bottom)),
      observationGap: observer.top - bounds.bottom,
      roleHeight: Math.max(...roleBounds.map(rect => rect.height))
    }
  })
  expect(layout.roleCount).toBe(3)
  expect(layout.observerAlongsideMemory).toBe(true)
  // Leave normal cluster padding, but catch the several empty node rows caused
  // by routing the observation edge from the whole subgraph.
  expect(layout.bottomGap).toBeLessThanOrEqual(layout.roleHeight)
  expect(layout.observationGap).toBeLessThanOrEqual(layout.roleHeight)
})
