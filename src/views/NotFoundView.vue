<script setup>
import { RouterLink } from 'vue-router'
import { ArrowLeft, CloudOff } from 'lucide-vue-next'
</script>

<template>
  <div class="page not-found-view">
    <section class="app-container not-found-card">
      <CloudOff :size="64" :stroke-width="1.25" aria-hidden="true" />
      <strong>404</strong>
      <h1>요청한 페이지를 찾을 수 없습니다.</h1>
      <p>주소를 다시 확인하거나 메인 화면에서 도시 날씨를 검색해 주세요.</p>
      <RouterLink to="/"><ArrowLeft :size="17" /> 메인으로 이동</RouterLink>
    </section>
  </div>
</template>

<style scoped>
.not-found-card {
  display: grid;
  min-height: 530px;
  border: 1px solid var(--line);
  border-radius: 26px;
  place-items: center;
  align-content: center;
  background: linear-gradient(145deg, var(--white), var(--sky));
  text-align: center;
  box-shadow: var(--shadow);
}

.not-found-card > svg {
  margin-bottom: 14px;
  color: var(--teal);
}

.not-found-card > strong {
  color: var(--blue);
  font-size: 78px;
  font-weight: 800;
  letter-spacing: -0.06em;
  line-height: 1;
}

.not-found-card h1 {
  margin: 16px 0 8px;
  font-size: 30px;
  font-weight: 730;
  letter-spacing: -0.03em;
}

.not-found-card p {
  margin-bottom: 24px;
  color: var(--muted);
}

.not-found-card a {
  display: inline-flex;
  min-height: 44px;
  padding: 10px 18px;
  border-radius: 11px;
  align-items: center;
  gap: 8px;
  background: var(--navy);
  color: var(--white);
  font-weight: 650;
}
</style>
