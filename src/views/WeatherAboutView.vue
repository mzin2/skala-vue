<script setup>
import { RouterLink } from 'vue-router'
import { ArrowRight, CloudSun, Search, Scale } from 'lucide-vue-next'
</script>

<template>
  <div class="page about-view">
    <div class="app-container">
      <header class="page-heading">
        <div>
          <span class="eyebrow">ABOUT ATMOS</span>
          <h1>도시의 오늘을 읽는 간단한 방법</h1>
          <p>
            ATMOS는 낯선 도시의 날씨를 빠르게 찾고, 꼭 필요한 예보만 편안하게 살펴보도록 만든
            서비스입니다.
          </p>
        </div>
      </header>

      <section class="about-panel">
        <div class="about-symbol"><CloudSun :size="56" :stroke-width="1.35" /></div>
        <div>
          <h2>검색하고, 살펴보고, 비교하세요.</h2>
          <p>
            도시를 검색하면 현재 기온과 체감온도를 확인할 수 있습니다. 상세 화면에서는 앞으로의
            예보를, 비교 화면에서는 두 도시의 차이를 한눈에 살펴볼 수 있습니다.
          </p>
        </div>
      </section>

      <section class="use-grid" aria-label="ATMOS 사용 방법">
        <article>
          <Search :size="24" />
          <span>01</span>
          <h3>도시 검색</h3>
          <p>궁금한 도시 이름을 입력해 현재 날씨를 찾습니다.</p>
        </article>
        <article>
          <CloudSun :size="24" />
          <span>02</span>
          <h3>예보 확인</h3>
          <p>도시 상세 화면에서 5일·3시간 예보를 확인합니다.</p>
        </article>
        <article>
          <Scale :size="24" />
          <span>03</span>
          <h3>도시 비교</h3>
          <p>두 도시의 기온과 강수 가능성을 나란히 비교합니다.</p>
        </article>
      </section>

      <RouterLink class="about-link" to="/">도시 날씨 찾기 <ArrowRight :size="17" /></RouterLink>
    </div>
  </div>
</template>

<style scoped>
.about-panel {
  display: grid;
  padding: 42px;
  border: 1px solid #cbd9e8;
  border-radius: 24px;
  grid-template-columns: 120px 1fr;
  align-items: center;
  gap: 34px;
  background: linear-gradient(135deg, var(--blue-soft), var(--teal-soft));
}

.about-symbol {
  display: grid;
  width: 112px;
  height: 112px;
  border-radius: 28px;
  place-items: center;
  background: var(--white);
  color: var(--blue);
  box-shadow: var(--shadow);
}

.about-panel h2 {
  margin-bottom: 10px;
  font-size: 30px;
  font-weight: 730;
  letter-spacing: -0.03em;
}

.about-panel p {
  max-width: 760px;
  margin-bottom: 0;
  color: var(--muted);
}

.use-grid {
  display: grid;
  margin-top: 24px;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

.use-grid article {
  position: relative;
  min-height: 210px;
  padding: 26px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--white);
}

.use-grid svg {
  margin-bottom: 42px;
  color: var(--teal);
}

.use-grid span {
  position: absolute;
  top: 26px;
  right: 26px;
  color: var(--blue);
  font-size: 12px;
  font-weight: 700;
}

.use-grid h3 {
  margin-bottom: 7px;
  font-size: 18px;
  font-weight: 700;
}

.use-grid p {
  margin-bottom: 0;
  color: var(--muted);
  font-size: 14px;
}

.about-link {
  display: inline-flex;
  min-height: 44px;
  padding: 10px 18px;
  margin-top: 24px;
  border-radius: 11px;
  align-items: center;
  gap: 8px;
  background: var(--navy);
  color: var(--white);
  font-size: 14px;
  font-weight: 650;
}
</style>
