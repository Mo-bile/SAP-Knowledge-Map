import DefaultTheme from 'vitepress/theme'
import { h, onMounted, onUnmounted } from 'vue'
import { useData, withBase } from 'vitepress'
import 'vitepress-mermaid-viewer/style.css'
import './style.css'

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
      'doc-before': () => frontmatter.value.mapTitle && h('header', { class: 'map-heading' }, [
        h('h1', frontmatter.value.mapTitle),
        h('p', frontmatter.value.mapDescription),
        h('p', { class: 'map-help' }, '연결된 노드를 누르면 해당 지도로 이동합니다. 지도 여백을 누르면 전체 화면으로 열립니다. 휠·핀치로 확대하고 드래그로 이동하세요.')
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
