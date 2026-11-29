import { test, expect } from '@playwright/test'

test('ABAP runtime and state observation stay compact', async ({ page }) => {
  await page.goto('03.ABAP%20program.html')
  const diagram = page.locator('.mermaid')
  await expect(diagram.locator('svg')).toBeVisible()
  await expect(diagram.locator('.node circle')).toHaveCount(0)
  await expect(diagram).not.toContainText('연결 관계 — 선 번호와 대응')
  await expect(diagram).toContainText('1행 추출 (LOOP / READ)')
  await expect(diagram).toContainText('1행 적재·수정 (APPEND / MODIFY)')
  for (const pair of ['ELEM_SCR_GATE', 'ITAB_SCR_GATE', 'STEP2_SQL_GATE', 'ITAB_LOGIC', 'WA_LOGIC']) {
    await expect(diagram.locator(`.flowchart-link[id*="-L_${pair}_"]`)).toHaveCount(1)
  }
  for (const pair of ['ELEM_SQL_GATE', 'ITAB_SQL_GATE', 'WA_SQL_GATE']) {
    await expect(diagram.locator(`.flowchart-link[id*="-L_${pair}_"]`)).toHaveCount(0)
  }
  const databaseLink = diagram.locator('.flowchart-link[id*="-L_STEP2_SQL_GATE_"]')
  await expect(databaseLink).toHaveAttribute('marker-start', /pointStart/)
  await expect(databaseLink).toHaveAttribute('marker-end', /pointEnd/)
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
    const roleX = id => svg.querySelector(`.node[id*="-flowchart-${id}-"]`).getBoundingClientRect().x
    const element = svg.querySelector('.node[id*="-flowchart-ELEM-"]').getBoundingClientRect()
    const like = svg.querySelector('.node[id*="-flowchart-CLONE-"]').getBoundingClientRect()
    const labels = [...svg.querySelectorAll('.edgeLabel > .label')].filter(node => node.textContent.trim()).map(node => node.getBoundingClientRect())
    let overlappingLabels = 0
    for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
      const a = labels[i], b = labels[j]
      if (Math.min(a.right,b.right) > Math.max(a.left,b.left) + 1 && Math.min(a.bottom,b.bottom) > Math.max(a.top,b.top) + 1) overlappingLabels++
    }
    const clippedNodes = [...svg.querySelectorAll('.node')].filter(node => {
      const box = node.querySelector('.label-container').getBoundingClientRect()
      return [...node.querySelectorAll('.nodeLabel')].some(text => {
        const label = text.getBoundingClientRect()
        return label.left < box.left - 1 || label.right > box.right + 1 || label.top < box.top - 1 || label.bottom > box.bottom + 1
      })
    }).map(node => node.id)
    return {
      roleCount: roles.length,
      likeBelowElement: like.top > element.bottom && like.left < element.right && like.right > element.left,
      overlappingLabels,
      clippedNodes,
      roleOrder: roleX('SCR_GATE') < roleX('SQL_GATE') && roleX('SQL_GATE') < roleX('LOGIC'),
      observerAlongsideMemory: (observer.left >= memory.right || observer.right <= memory.left) && observerCenterY >= memory.top && observerCenterY <= memory.bottom,
      bottomGap: bounds.bottom - Math.max(...roleBounds.map(rect => rect.bottom)),
      observationGap: observer.top - bounds.bottom,
      roleHeight: Math.max(...roleBounds.map(rect => rect.height))
    }
  })
  expect(layout.roleCount).toBe(3)
  expect(layout.likeBelowElement).toBe(true)
  expect(layout.overlappingLabels).toBe(0)
  expect(layout.clippedNodes).toEqual([])
  expect(layout.roleOrder).toBe(true)
  expect(layout.observerAlongsideMemory).toBe(true)
  // Leave normal cluster padding, but catch the several empty node rows caused
  // by routing the observation edge from the whole subgraph.
  expect(layout.bottomGap).toBeLessThanOrEqual(layout.roleHeight)
  expect(layout.observationGap).toBeLessThanOrEqual(layout.roleHeight)
})
