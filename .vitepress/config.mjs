import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-mermaid-viewer'
import { maps } from './maps.mjs'
import { dailySnapshots, snapshots } from './map-history.mjs'

const base = '/SAP-Knowledge-Map/'
const mapFilename = map => map.file.replace(/^maps\//, '')
const mapUrl = (map, folder = '') => `/${folder}${mapFilename(map).replace(/\.md$/, '.html')}`
const mapContent = (srcDir, file) => readFileSync(resolve(srcDir, file), 'utf8').replace(/\r\n/g, '\n')
const mapItems = maps.map((map, index) => ({
  text: `${String(index + 1).padStart(2, '0')}. ${map.title}`,
  link: mapUrl(map)
}))

const config = withMermaid(defineConfig({
  lang: 'ko-KR',
  title: 'SAP Knowledge Map',
  description: 'SAP 개념의 위치, 역할, 연결 관계와 작동 흐름을 탐색하는 지식 지도',
  base,
  head: [['link', {
    rel: 'icon',
    type: 'image/svg+xml',
    href: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#3451b2"/><text x="32" y="39" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="white">SAP</text></svg>')}`
  }]],
  // GitHub Pages serves real .html files without a rewrite server.
  cleanUrls: false,
  // VitePress 1.x prefetch expects HTML anchors' pathname, absent on SVG links.
  router: { prefetchLinks: false },
  srcExclude: ['node_modules/**', 'test-results/**', 'playwright-report/**', '**/AGENTS.md', 'readme.md', 'README.md', 'GUIDELINES.md'],
  // Preserve the maps' shared URLs; mentoring pages use their source paths.
  rewrites: {
    'maps/:page': ':page'
  },
  buildEnd(siteConfig) {
    // GitHub Pages needs actual files to redirect the old misspelled URLs.
    const legacyDir = resolve(siteConfig.outDir, 'fisrt week')
    mkdirSync(legacyDir, { recursive: true })
    for (const page of ['problem', 'solution']) {
      const target = `${base}mentoring/first-week/${page}.html`
      writeFileSync(resolve(legacyDir, `${page}.html`), `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><title>멘토링 1주차</title>
<link rel="canonical" href="${target}">
<script>location.replace(${JSON.stringify(target)} + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0;url=${target}">
</head><body><a href="${target}">멘토링 1주차 자료로 이동</a></body></html>`)
    }
  },
  markdown: {
    languages: ['abap'],
    config(md) {
      // Keep Markdown links valid in GitHub/Obsidian, but target the stable web URLs.
      md.core.ruler.after('inline', 'public-content-links', state => {
        for (const block of state.tokens) {
          for (const token of block.children || []) {
            if (token.type !== 'link_open') continue
            const href = token.attrGet('href')
            if (href) token.attrSet('href', href.replace(/^((?:\.\.?\/)+)maps\//, '$1'))
          }
        }
      })
      // Preserve the archived Markdown and update navigation only in the web diagram.
      md.core.ruler.push('current-map-diagram-links', state => {
        const snapshot = snapshots.find(version => state.env.relativePath?.startsWith(version.folder))
        if (!snapshot) return
        const targets = new Map(snapshot.maps.map(map => [
          `.${encodeURI(mapUrl(map))}`,
          maps.find(current => current.id === map.id)
        ]))
        for (const token of state.tokens) {
          if (token.type !== 'fence' || token.info.trim() !== 'mermaid') continue
          token.content = token.content.replace(/^([ \t]*click[ \t]+\S+[ \t]+)"(\.\/[^"\n]+)"([^\n]*)$/gm,
            (line, prefix, href, suffix) => {
              if (!targets.has(href)) return line
              const current = targets.get(href)
              return current ? `${prefix}"${base.slice(0, -1)}${encodeURI(mapUrl(current))}"${suffix}` : ''
            })
        }
      })
    }
  },
  mermaid: {
    // Enable the authored Mermaid `click` links between knowledge maps.
    securityLevel: 'loose',
    startOnLoad: false,
    theme: 'neutral',
    look: 'classic',
    fontFamily: 'Inter, "Noto Sans KR", system-ui, sans-serif',
    flowchart: {
      wrappingWidth: 280,
      curve: 'basis',
      nodeSpacing: 32,
      rankSpacing: 56
    },
    download: false,
    downloadPng: false
  },
  transformPageData(pageData, { siteConfig }) {
    const learningTitle = {
      'mentoring/first-week/problem.md': '멘토링 1주차 퀴즈',
      'mentoring/first-week/solution.md': '정답 및 해설',
      'mentoring/second-week/problem.md': '2주차 디버깅 실습 & 개념 퀴즈',
      'mentoring/second-week/solution.md': '2주차 디버깅 해설 & 퀴즈 정답',
      'mentoring/third-week/problem.md': '멘토링 3주차 퀴즈',
      'mentoring/third-week/answer.md': '멘토링 3주차 정답 및 해설',
      'mentoring/fifth-week/problem.md': '멘토링 5주차 퀴즈',
      'mentoring/fourth-week/problem.md': '멘토링 4주차 퀴즈',
      'mentoring/fourth-week/answer.md': '멘토링 4주차 정답 및 해설'
    }[pageData.filePath]
    if (learningTitle) pageData.title = learningTitle
    const snapshot = snapshots.find(version => pageData.filePath.startsWith(version.folder))
    const map = snapshot
      ? snapshot.maps.find(map => `${snapshot.folder}${map.file}` === pageData.filePath)
      : maps.find(map => map.file === pageData.filePath)
    if (map) {
      const currentMap = snapshot ? maps.find(entry => entry.id === map.id) : map
      const currentContent = currentMap ? mapContent(siteConfig.srcDir, currentMap.file) : null
      pageData.title = map.title
      pageData.description = map.description
      pageData.frontmatter.mapTitle = map.title
      pageData.frontmatter.mapDescription = map.description
      pageData.frontmatter.outline = false
      pageData.frontmatter.aside = false
      pageData.frontmatter.pageClass = 'knowledge-map'
      pageData.frontmatter.mapHasNodeLinks = snapshot?.hasNodeLinks !== false
      pageData.frontmatter.mapVersions = dailySnapshots
        .filter(version => version !== snapshot)
        .flatMap(version => {
          if (version.menuMapIds && !version.menuMapIds.includes(map.id)) return []
          const archivedMap = version.maps.find(entry => entry.id === map.id)
          if (!archivedMap) return []
          if (mapContent(siteConfig.srcDir, `${version.folder}${archivedMap.file}`) === currentContent) return []
          return [{ label: version.label, href: mapUrl(archivedMap, version.folder) }]
        })
      if (snapshot) {
        pageData.frontmatter.mapVersion = snapshot.label
        if (currentMap) pageData.frontmatter.currentMapUrl = mapUrl(currentMap)
        pageData.frontmatter.prev = false
        pageData.frontmatter.next = false
      }
    }
  },
  themeConfig: {
    sidebar: [
      { text: 'Knowledge Maps', items: mapItems },
      { text: '학습 자료', items: [
        { text: '멘토링 1주차', collapsed: false, items: [
          { text: '퀴즈', link: '/mentoring/first-week/problem' },
          { text: '정답 및 해설', link: '/mentoring/first-week/solution' }
        ] },
        { text: '멘토링 2주차', collapsed: false, items: [
          { text: '퀴즈', link: '/mentoring/second-week/problem' },
          { text: '정답 및 해설', link: '/mentoring/second-week/solution' }
        ] },
        { text: '멘토링 3주차', collapsed: false, items: [
          { text: '퀴즈', link: '/mentoring/third-week/problem' },
          { text: '정답 및 해설', link: '/mentoring/third-week/answer' }
        ] },
        { text: '멘토링 4주차', collapsed: false, items: [
          { text: '퀴즈', link: '/mentoring/fourth-week/problem' },
          { text: '정답 및 해설', link: '/mentoring/fourth-week/answer' }
        ] },
        { text: '멘토링 5주차', collapsed: false, items: [
          { text: '퀴즈', link: '/mentoring/fifth-week/problem' }
        ] }
      ] }
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/Mo-bile/SAP-Knowledge-Map' }],
    docFooter: { prev: '이전 문서', next: '다음 문서' },
    sidebarMenuLabel: '문서 목록',
    outline: { label: '이 페이지에서' },
    darkModeSwitchLabel: '화면 테마',
    lightModeSwitchTitle: '라이트 모드로 전환',
    darkModeSwitchTitle: '다크 모드로 전환',
    returnToTopLabel: '맨 위로'
  }
}))

// The viewer wrapper still prebundles `debug`, which Mermaid 12 no longer uses.
// Omit that obsolete hint instead of installing an unused dependency.
config.vite.optimizeDeps.include = config.vite.optimizeDeps.include.filter(name => name !== 'debug')

export default config
