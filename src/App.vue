<script setup>
import { CloudSun } from 'lucide-vue-next'
import { RouterLink, RouterView } from 'vue-router'
import UnitToggler from '@/components/UnitToggler.vue'
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="app-container header-inner">
        <RouterLink
          class="brand"
          to="/"
          aria-label="ATMOS 첫 화면으로 이동"
          title="첫 화면으로 이동"
        >
          <span class="brand-mark"><CloudSun :size="24" aria-hidden="true" /></span>
          <span>ATMOS</span>
        </RouterLink>

        <nav aria-label="주요 메뉴">
          <RouterLink to="/">날씨</RouterLink>
          <RouterLink to="/compare">도시 비교</RouterLink>
          <RouterLink to="/about">소개</RouterLink>
        </nav>

        <UnitToggler />
      </div>
    </header>

    <main>
      <RouterView />
    </main>

    <footer class="app-footer">
      <div class="app-container footer-inner">
        <strong>ATMOS</strong>
        <div class="footer-copy">
          <span>세계 도시의 날씨를 한눈에 확인하세요.</span>
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
            지역 검색 © OpenStreetMap contributors
          </a>
          <span>·</span>
          <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.app-header {
  border-bottom: 1px solid var(--line);
  background: rgb(248 247 243 / 96%);
}

.header-inner {
  display: grid;
  min-height: 76px;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 36px;
}

.brand {
  display: inline-flex;
  width: max-content;
  align-items: center;
  gap: 10px;
  color: var(--navy);
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.brand-mark {
  display: grid;
  width: 40px;
  height: 40px;
  border-radius: 13px;
  place-items: center;
  background: var(--blue-soft);
  color: var(--blue);
}

nav {
  display: flex;
  gap: 8px;
}

nav a {
  padding: 9px 16px;
  border-radius: 999px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 600;
  transition:
    background 160ms ease,
    color 160ms ease;
}

nav a:hover,
nav a.router-link-exact-active {
  background: var(--white);
  color: var(--navy);
  box-shadow: 0 3px 12px rgb(15 39 66 / 7%);
}

.header-inner > :last-child {
  justify-self: end;
}

.app-footer {
  margin-top: 88px;
  border-top: 1px solid var(--line);
}

.footer-inner {
  display: flex;
  min-height: 104px;
  align-items: center;
  justify-content: space-between;
  color: var(--muted);
  font-size: 13px;
}

.footer-inner strong {
  color: var(--navy);
  letter-spacing: 0.08em;
}

.footer-copy {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 2px 5px;
}

.footer-copy > span:first-child {
  width: 100%;
  text-align: right;
}

.footer-copy a:hover {
  color: var(--blue);
}
</style>
