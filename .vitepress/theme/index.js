import DefaultTheme from 'vitepress/theme'
import { h, onMounted, onUnmounted } from 'vue'
import { useData } from 'vitepress'
import 'vitepress-mermaid-viewer/style.css'
import './style.css'

export default {
  extends: DefaultTheme,
  setup() {
    // Keep SVG links native: the viewer must not turn them into drag/open actions.
    // VitePress handles navigation in its earlier window capture listener.
    const preserveMapLink = event => {
      if (event.type === 'keydown' && event.key !== 'Enter') return
      if (event.target instanceof Element && event.target.closest('.mermaid svg a, .mermaid-view-content svg a')) {
        event.stopPropagation()
      }
    }
    const events = ['pointerdown', 'click', 'keydown']
    onMounted(() => events.forEach(type => document.addEventListener(type, preserveMapLink, true)))
    onUnmounted(() => events.forEach(type => document.removeEventListener(type, preserveMapLink, true)))
  },
  Layout() {
    const { frontmatter } = useData()
    return h(DefaultTheme.Layout, null, {
      'doc-before': () => frontmatter.value.mapTitle && h('header', { class: 'map-heading' }, [
        h('h1', frontmatter.value.mapTitle),
        h('p', frontmatter.value.mapDescription),
        h('p', { class: 'map-help' }, '연결된 노드를 누르면 해당 지도로 이동합니다. 지도 여백을 누르면 전체 화면으로 열립니다. 휠·핀치로 확대하고 드래그로 이동하세요.')
      ]),
      'sidebar-nav-after': () => h('footer', { class: 'site-owner' }, [
        h('span', '© Mo'),
        h('a', { href: 'mailto:mojy476@gmail.com' }, 'mojy476@gmail.com')
      ])
    })
  }
}
