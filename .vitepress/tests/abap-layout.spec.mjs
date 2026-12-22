import { test, expect } from '@playwright/test'

test('ABAP runtime and state observation stay compact', async ({ page }) => {
  await page.goto('03.ABAP%20program.html')
  const diagram = page.locator('.mermaid').first()
  await expect(diagram.locator('svg')).toBeVisible()
  await expect(diagram.locator('.node circle')).toHaveCount(0)
  await expect(diagram.locator('.node[id*="-flowchart-CLONE-"]')).toHaveCount(0)
  await expect(diagram.locator('.flowchart-link[id*="-L_ELEM_CLONE_"]')).toHaveCount(0)
  const declaration = diagram.locator('.node[id*="-flowchart-DECL-"]')
  await expect(declaration).toContainText('TYPE (설계도 참조)')
  await expect(declaration).toContainText('LIKE (기존 메모리 객체 참조)')
  await expect(diagram).not.toContainText('연결 관계 — 선 번호와 대응')
  const rowLabel = diagram.locator('.edgeLabel foreignObject').filter({ hasText: '1행 추출' })
  await expect(rowLabel.locator('p')).toHaveText('1행 추출 (LOOP / READ) 1행 적재·수정 (APPEND / MODIFY)', { useInnerText: true })
  await expect(rowLabel.locator('br')).toHaveCount(2)
  await expect(diagram).toContainText('단건 결과 적재')
  await expect(diagram).toContainText('다건 결과 적재')
  await expect(diagram).toContainText('메모리 · 상태 관찰')
  await expect(diagram).toContainText('실행 제어 · 위치 확인')
  for (const pair of ['SCR_GATE_LOGIC', 'LOGIC_SCR_GATE', 'LOGIC_SQL_GATE', 'ELEM_SCR_GATE', 'ITAB_SCR_GATE', 'ELEM_SQL_GATE', 'WA_SQL_GATE', 'ITAB_SQL_GATE', 'ITAB_LOGIC', 'WA_LOGIC']) {
    await expect(diagram.locator(`.flowchart-link[id*="-L_${pair}_"]`)).toHaveCount(1)
  }
  for (const pair of ['ELEM_MOD_GATE', 'WA_MOD_GATE', 'ITAB_MOD_GATE', 'STEP2_SQL_LAYER', 'STEP2_SQL_GATE']) {
    await expect(diagram.locator(`.flowchart-link[id*="-L_${pair}_"]`)).toHaveCount(0)
  }
  for (const pair of ['LOGIC_MOD_GATE', 'ITAB_ELEM', 'WA_SQL_GATE', 'ITAB_SQL_GATE']) {
    const bidirectionalLink = diagram.locator(`.flowchart-link[id*="-L_${pair}_"]`)
    await expect(bidirectionalLink).toHaveAttribute('marker-start', /pointStart/)
    await expect(bidirectionalLink).toHaveAttribute('marker-end', /pointEnd/)
  }
  // Memory observation belongs to the whole block, not only WA.
  const memoryObservation = diagram.locator('.flowchart-link[id*="-L_STEP2_DEBUG_LAYER_"]')
  await expect(memoryObservation).toHaveCount(1)
  await expect(memoryObservation).toHaveAttribute('marker-end', /pointEnd/)
  const executionLink = diagram.locator('.flowchart-link[id*="-L_STEP3_DEBUG_LAYER_"]')
  await expect(executionLink).toHaveCount(1)
  await expect(executionLink).toHaveAttribute('marker-start', /pointStart/)
  await expect(executionLink).toHaveAttribute('marker-end', /pointEnd/)
  const layout = await diagram.locator('svg').evaluate(svg => {
    const group = svg.querySelector('.cluster[id$="-STEP3"]')
    const roles = [...svg.querySelectorAll('.node')].filter(node => /-flowchart-(SCR_GATE|LOGIC|SQL_GATE|MOD_GATE)-/.test(node.id))
    const bounds = group.getBoundingClientRect()
    const roleBounds = roles.map(node => node.getBoundingClientRect())
    const observer = svg.querySelector('.node[id*="-flowchart-DEBUG-"]').getBoundingClientRect()
    const memory = svg.querySelector('.cluster[id$="-STEP2"]').getBoundingClientRect()
    const roleY = id => svg.querySelector(`.node[id*="-flowchart-${id}-"]`).getBoundingClientRect().y
    const memoryObjects = ['ELEM', 'ITAB', 'WA'].map(id => svg.querySelector(`.node[id*="-flowchart-${id}-"]`).getBoundingClientRect())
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
      memoryObjectsContained: memoryObjects.every(box => box.left >= memory.left - 1 && box.right <= memory.right + 1 && box.top >= memory.top - 1 && box.bottom <= memory.bottom + 1),
      labelNodeOverlaps,
      overlappingLabels,
      clippedNodes,
      roleOrder: bounds.top >= memory.bottom && roleY('SCR_GATE') < roleY('LOGIC') && roleY('LOGIC') < roleY('SQL_GATE'),
      observerBelowRuntime: observer.top >= bounds.bottom,
      bottomGap: bounds.bottom - Math.max(...roleBounds.map(rect => rect.bottom)),
      observationGap: observer.top - bounds.bottom,
      roleHeight: Math.max(...roleBounds.map(rect => rect.height))
    }
  })
  expect(layout.roleCount).toBe(4)
  await expect(diagram).toContainText('4가지 역할')
  expect(layout.memoryObjectsContained).toBe(true)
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

test('ABAP arrowheads connect conditions, results and debugging to their cards', async ({ page }) => {
  await page.goto('03.ABAP%20program.html')
  const diagram = page.locator('.mermaid').first()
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
        const endpoints = [
          ['ELEM_SQL_GATE', 'SQL_GATE', 'end'],
          ['WA_SQL_GATE', 'SQL_GATE', 'end'],
          ['ITAB_SQL_GATE', 'SQL_GATE', 'end'],
          ['WA_SQL_GATE', 'WA', 'start'],
          ['ITAB_SQL_GATE', 'ITAB', 'start'],
          ['STEP2_DEBUG_LAYER', 'DEBUG', 'end'],
          ['STEP3_DEBUG_LAYER', 'DEBUG', 'end']
        ]
        return endpoints.flatMap(([edge, target, endpoint]) => {
          const path = svg.querySelector(`.flowchart-link[id*="-L_${edge}_"]`)
          const card = svg.querySelector(`.node[id*="-flowchart-${target}-"] .label-container`).getBoundingClientRect()
          const matrix = path.getScreenCTM()
          const end = path.getPointAtLength(endpoint === 'start' ? 0 : path.getTotalLength()).matrixTransform(matrix)
          const scale = Math.hypot(matrix.a, matrix.b)
          const dx = Math.max(card.left - end.x, end.x - card.right, 0)
          const dy = Math.max(card.top - end.y, end.y - card.bottom, 0)
          const gap = Math.hypot(dx, dy) / scale
          const inside = end.x > card.left + scale && end.x < card.right - scale && end.y > card.top + scale && end.y < card.bottom - scale
          // Leave only the normal arrowhead clearance, not an invisible group's padding.
          return inside || gap > 12 ? [{ target, endpoint, gap }] : []
        })
      }), { timeout: 5_000 }).toEqual([])
      if (fullscreen) {
        await page.keyboard.press('Escape')
        await expect(page.getByRole('dialog', { name: 'Diagram viewer' })).toHaveCount(0)
      }
    }
  }
})

test('Report events run down the right column or below the program on mobile', async ({ page }, testInfo) => {
  await page.goto('03.ABAP%20program.html')
  const diagrams = page.locator('.abap-diagrams .mermaid svg')
  await expect(diagrams).toHaveCount(2)
  const program = await diagrams.first().boundingBox()
  const report = await diagrams.last().boundingBox()
  if (testInfo.project.name === 'mobile') {
    expect(report.y).toBeGreaterThan(program.y + program.height)
  } else {
    expect(report.x).toBeGreaterThan(program.x + program.width)
    expect(report.y).toBeCloseTo(program.y, 0)
    expect(Math.abs(report.height - program.height)).toBeLessThan(program.height * 0.04)
  }
  let bottom = report.y
  for (let i = 0; i <= 4; i++) {
    const box = await diagrams.last().locator(`.node[id*="-flowchart-E${i}-"]`).boundingBox()
    expect(box.y).toBeGreaterThan(bottom)
    bottom = box.y + box.height
  }
})
