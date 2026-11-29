import { test, expect } from '@playwright/test'

test('ABAP runtime and state observation stay compact', async ({ page }) => {
  await page.goto('03.ABAP%20program.html')
  const diagram = page.locator('.mermaid')
  await expect(diagram.locator('svg')).toBeVisible()
  await expect(diagram.locator('.node circle')).toHaveCount(0)
  await expect(diagram).not.toContainText('연결 관계 — 선 번호와 대응')
  await expect(diagram).toContainText('1행 추출 (LOOP / READ)')
  await expect(diagram).toContainText('1행 적재·수정 (APPEND / MODIFY)')
  await expect(diagram).toContainText('메모리 조건(WHERE) · 결과 적재')
  await expect(diagram).toContainText('실행 제어 · 메모리·상태 관찰')
  for (const pair of ['ELEM_SCR_GATE', 'ITAB_SCR_GATE', 'STEP2_SQL_LAYER', 'ITAB_LOGIC', 'WA_LOGIC']) {
    await expect(diagram.locator(`.flowchart-link[id*="-L_${pair}_"]`)).toHaveCount(1)
  }
  for (const pair of ['ELEM_SQL_GATE', 'ITAB_SQL_GATE', 'WA_SQL_GATE']) {
    await expect(diagram.locator(`.flowchart-link[id*="-L_${pair}_"]`)).toHaveCount(0)
  }
  const databaseLink = diagram.locator('.flowchart-link[id*="-L_STEP2_SQL_LAYER_"]')
  await expect(databaseLink).toHaveAttribute('marker-start', /pointStart/)
  await expect(databaseLink).toHaveAttribute('marker-end', /pointEnd/)
  // The fallback observes the whole runtime, including memory, below STEP3.
  await expect(diagram.locator('.flowchart-link[id*="-L_STEP2_DEBUG_"]')).toHaveCount(0)
  const executionLink = diagram.locator('.flowchart-link[id*="-L_STEP3_DEBUG_LAYER_"]')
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
    const roleX = id => svg.querySelector(`.node[id*="-flowchart-${id}-"]`).getBoundingClientRect().x
    const element = svg.querySelector('.node[id*="-flowchart-ELEM-"]').getBoundingClientRect()
    const like = svg.querySelector('.node[id*="-flowchart-CLONE-"]').getBoundingClientRect()
    const labels = [...svg.querySelectorAll('.edgeLabel > .label')].filter(node => node.textContent.trim()).map(node => node.getBoundingClientRect())
    const nodeBounds = [...svg.querySelectorAll('.node')].map(node => node.getBoundingClientRect())
    const labelNodeOverlaps = labels.filter(a => nodeBounds.some(b => Math.min(a.right,b.right) > Math.max(a.left,b.left) + 1 && Math.min(a.bottom,b.bottom) > Math.max(a.top,b.top) + 1)).length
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
      likeBelowElement: like.top > element.bottom && like.bottom <= memory.bottom,
      labelNodeOverlaps,
      overlappingLabels,
      clippedNodes,
      roleOrder: roleX('SCR_GATE') < roleX('SQL_GATE') && roleX('SQL_GATE') < roleX('LOGIC'),
      observerBelowRuntime: observer.top >= bounds.bottom,
      bottomGap: bounds.bottom - Math.max(...roleBounds.map(rect => rect.bottom)),
      observationGap: observer.top - bounds.bottom,
      roleHeight: Math.max(...roleBounds.map(rect => rect.height))
    }
  })
  expect(layout.roleCount).toBe(3)
  expect(layout.likeBelowElement).toBe(true)
  expect(layout.overlappingLabels).toBe(0)
  expect(layout.labelNodeOverlaps).toBe(0)
  expect(layout.clippedNodes).toEqual([])
  expect(layout.roleOrder).toBe(true)
  expect(layout.observerBelowRuntime).toBe(true)
  // Leave normal cluster padding, but catch the several empty node rows caused
  // by routing the observation edge from the whole subgraph.
  expect(layout.bottomGap).toBeLessThanOrEqual(layout.roleHeight)
  // Allow room for the observation caption, but not several empty node rows.
  expect(layout.observationGap).toBeLessThanOrEqual(layout.roleHeight * 1.5)
})

test('ABAP arrowheads reach the SQL and debugging cards', async ({ page }) => {
  await page.goto('03.ABAP%20program.html')
  const diagram = page.locator('.mermaid')
  await expect(diagram.locator('svg')).toBeVisible()
  for (const theme of ['light', 'dark']) {
    const before = await diagram.locator('svg').innerHTML()
    const changed = await page.evaluate(theme => {
      const dark = theme === 'dark'
      const changed = document.documentElement.classList.contains('dark') !== dark
      document.documentElement.classList.toggle('dark', dark)
      return changed
    }, theme)
    if (changed) await page.waitForFunction(before => {
      const svg = document.querySelector('.mermaid svg')
      return svg && svg.innerHTML !== before
    }, before)
    for (const fullscreen of [false, true]) {
      if (fullscreen) {
        await diagram.focus()
        await page.keyboard.press('Enter')
      }
      const scope = fullscreen ? page.getByRole('dialog', { name: 'Diagram viewer' }) : diagram
      await expect(scope.locator('svg')).toBeVisible()
      await expect.poll(() => scope.locator('svg').evaluate(svg => {
        return [['STEP2_SQL_LAYER', 'SQL_GATE'], ['STEP3_DEBUG_LAYER', 'DEBUG']].flatMap(([edge, target]) => {
          const path = svg.querySelector(`.flowchart-link[id*="-L_${edge}_"]`)
          const card = svg.querySelector(`.node[id*="-flowchart-${target}-"] .label-container`).getBoundingClientRect()
          const matrix = path.getScreenCTM()
          const end = path.getPointAtLength(path.getTotalLength()).matrixTransform(matrix)
          const gap = (card.top - end.y) / Math.hypot(matrix.c, matrix.d)
          // Leave only the normal arrowhead clearance, not an invisible group's padding.
          return gap < -1 || gap > 12 || Math.abs(end.x - (card.left + card.width / 2)) > 1
            ? [{ target, gap }] : []
        })
      }), { timeout: 5_000 }).toEqual([])
      if (fullscreen) {
        await page.keyboard.press('Escape')
        await expect(page.getByRole('dialog', { name: 'Diagram viewer' })).toHaveCount(0)
      }
    }
  }
})
