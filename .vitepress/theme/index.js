import DefaultTheme from 'vitepress/theme'
import { h, ref, onMounted, onUnmounted } from 'vue'
import { useData, withBase } from 'vitepress'
import 'vitepress-mermaid-viewer/style.css'
import './style.css'

const mapLink = path => withBase(encodeURI(path))

const SidebarToggle = {
  setup() {
    const expanded = ref(true)
    return () => {
      const label = expanded.value ? '맵 목록 접기' : '맵 목록 펼치기'
      return h('button', {
        class: 'sidebar-toggle',
        type: 'button',
        title: label,
        'aria-label': label,
        'aria-controls': 'VPSidebarNav',
        'aria-expanded': expanded.value,
        onClick: () => { expanded.value = !expanded.value }
      }, [
        h('svg', {
          width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none',
          stroke: 'currentColor', 'stroke-width': 1.7, 'aria-hidden': true
        }, [
          h('rect', { x: 2, y: 4, width: 20, height: 16, rx: 2 }),
          h('path', { d: expanded.value ? 'M9 4v16 M17 9l-3 3 3 3' : 'M9 4v16 M14 9l3 3-3 3' })
        ])
      ])
    }
  }
}

export default {
  extends: DefaultTheme,
  setup() {
    const clearViewerSelection = event => {
      if (event.button !== 0 || !(event.target instanceof Element)) return
      const viewer = event.target.closest('.mermaid-view-overlay')
      const selection = window.getSelection()
      if (!viewer || !selection || selection.isCollapsed) return
      // Panning prevents the browser's default selection reset on pointerdown.
      // Clear only viewer text, before the pan handler or native link selection.
      if (viewer.contains(selection.anchorNode) || viewer.contains(selection.focusNode)) {
        selection.removeAllRanges()
      }
    }
    // Keep SVG links native: the viewer must not turn them into drag/open actions.
    // VitePress handles navigation in its earlier window capture listener.
    const preserveMapLink = event => {
      if (event.type === 'keydown' && event.key !== 'Enter') return
      if (event.target instanceof Element && event.target.closest('.mermaid svg a, .mermaid-view-content svg a')) {
        event.stopPropagation()
      }
    }
    const events = ['pointerdown', 'click', 'keydown']
    onMounted(() => {
      document.addEventListener('pointerdown', clearViewerSelection, true)
      events.forEach(type => document.addEventListener(type, preserveMapLink, true))
    })
    onUnmounted(() => {
      document.removeEventListener('pointerdown', clearViewerSelection, true)
      events.forEach(type => document.removeEventListener(type, preserveMapLink, true))
    })
  },
  Layout() {
    const { frontmatter, page } = useData()
    return h(DefaultTheme.Layout, null, {
      'layout-top': () => h(SidebarToggle),
      'doc-before': () => frontmatter.value.mapTitle && h('header', { class: 'map-heading' }, [
        h('h1', frontmatter.value.mapTitle),
        h('p', frontmatter.value.mapDescription),
        h('div', { class: 'map-version' }, [
          frontmatter.value.mapVersion && h('span', { class: 'map-version-label' }, frontmatter.value.mapVersion),
          frontmatter.value.currentMapUrl && h('a', {
            href: mapLink(frontmatter.value.currentMapUrl)
          }, '현재 MAP 보기'),
          frontmatter.value.mapVersions.length > 0 && h('details', { key: page.value.relativePath }, [
            h('summary', '과거 MAP 보기'),
            h('ul', frontmatter.value.mapVersions.map(({ label, href }) =>
              h('li', { key: href }, [h('a', { href: mapLink(href) }, label)])))
          ])
        ]),
        h('p', { class: 'map-help' }, [
          frontmatter.value.mapHasNodeLinks && '연결된 노드를 누르면 해당 지도의 현재판으로 이동합니다. ',
          '지도 여백을 누르면 전체 화면으로 열립니다. 휠·핀치로 확대하고 드래그로 이동하세요.'
        ])
      ]),
      'sidebar-nav-after': () => h('div', { class: 'sidebar-bottom' }, [
        h('a', {
          class: 'sidebar-changelog',
          href: withBase('/changelog.html'),
          'aria-current': page.value.relativePath === 'changelog.md' ? 'page' : undefined
        }, '업데이트 이력'),
        h('footer', { class: 'site-owner' }, [
          h('span', '© Mo'),
          h('a', { href: 'mailto:mojy476@gmail.com' }, 'mojy476@gmail.com')
        ])
      ])
    })
  }
}
