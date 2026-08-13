<script setup>
import { computed, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowLeft, CloudSun, Droplets, Thermometer, Wind } from 'lucide-vue-next'
import ForecastList from '@/components/ForecastList.vue'
import { useConfigStore } from '@/stores/configStore.js'
import { useWeatherStore } from '@/stores/weatherStore.js'

const route = useRoute()
const configStore = useConfigStore()
const weatherStore = useWeatherStore()
const weather = computed(() => weatherStore.selectedCity)

const displayTemp = (value) => {
  const temperature = Number(value)
  if (!Number.isFinite(temperature)) return '—'
  return Math.round(configStore.unit === 'fahrenheit' ? (temperature * 9) / 5 + 32 : temperature)
}

const displayWind = (value) => {
  const speed = Number(value)
  if (!Number.isFinite(speed)) return '—'
  return configStore.unit === 'fahrenheit'
    ? `${Math.round(speed * 2.23694)} mph`
    : `${Math.round(speed * 3.6)} km/h`
}

watch(
  () => route.params.cityId,
  async (cityId) => {
    await weatherStore.loadWeatherByCityId(cityId)
  },
  { immediate: true },
)
</script>

<template>
  <div class="page detail-view">
    <div class="app-container">
      <RouterLink class="back-link" to="/"><ArrowLeft :size="16" /> 메인으로 돌아가기</RouterLink>

      <p v-if="weatherStore.error" class="error-message">
        날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
      </p>

      <template v-else-if="weather">
        <section class="detail-hero">
          <div class="city-copy">
            <span class="eyebrow">CURRENT WEATHER</span>
            <h1>{{ weather.city.name }}</h1>
            <p>
              {{ weather.city.countryName || weather.city.country }} ·
              {{ weather.current.condition }}
            </p>
          </div>

          <div class="temperature-block">
            <CloudSun :size="58" :stroke-width="1.35" aria-hidden="true" />
            <strong>{{ displayTemp(weather.current.temp) }}{{ configStore.unitSymbol }}</strong>
            <span
              >체감 {{ displayTemp(weather.current.feelsLike) }}{{ configStore.unitSymbol }}</span
            >
          </div>

          <div class="metric-grid">
            <article>
              <Droplets :size="20" aria-hidden="true" />
              <span>습도</span>
              <strong>{{ weather.current.humidity }}%</strong>
            </article>
            <article>
              <Wind :size="20" aria-hidden="true" />
              <span>풍속</span>
              <strong>{{ displayWind(weather.current.windSpeed) }}</strong>
            </article>
            <article>
              <Thermometer :size="20" aria-hidden="true" />
              <span>최고 기온</span>
              <strong
                >{{ displayTemp(weather.current.tempMax) }}{{ configStore.unitSymbol }}</strong
              >
            </article>
            <article>
              <Thermometer :size="20" aria-hidden="true" />
              <span>최저 기온</span>
              <strong
                >{{ displayTemp(weather.current.tempMin) }}{{ configStore.unitSymbol }}</strong
              >
            </article>
          </div>
        </section>

        <ForecastList :daily="weather.daily" :hourly="weather.hourly" />
      </template>

      <div v-else v-loading="weatherStore.loading" class="detail-loading">
        날씨 정보를 불러오는 중입니다.
      </div>
    </div>
  </div>
</template>

<style scoped>
.back-link {
  display: inline-flex;
  margin-bottom: 24px;
  align-items: center;
  gap: 7px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 600;
}

.detail-hero {
  display: grid;
  padding: 42px;
  border: 1px solid #cbd9e8;
  border-radius: 26px;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 34px;
  background: linear-gradient(135deg, #f8fbff, #e8f1fb 58%, #e4f3f0);
  box-shadow: var(--shadow);
}

.city-copy h1 {
  margin-bottom: 8px;
  font-size: 46px;
  font-weight: 780;
  letter-spacing: -0.045em;
}

.city-copy p {
  color: var(--muted);
}

.temperature-block {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  justify-self: end;
  column-gap: 20px;
  color: var(--blue);
}

.temperature-block strong {
  color: var(--navy);
  font-size: 66px;
  font-weight: 780;
  letter-spacing: -0.05em;
  line-height: 1;
}

.temperature-block span {
  grid-column: 2;
  color: var(--muted);
  font-size: 14px;
}

.metric-grid {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.metric-grid article {
  display: grid;
  min-height: 112px;
  padding: 18px;
  border: 1px solid rgb(16 42 67 / 10%);
  border-radius: 16px;
  grid-template-columns: auto 1fr;
  align-content: center;
  gap: 4px 10px;
  background: rgb(255 255 255 / 66%);
}

.metric-grid svg {
  grid-row: 1 / 3;
  align-self: center;
  color: var(--teal);
}

.metric-grid span {
  color: var(--muted);
  font-size: 12px;
}

.metric-grid strong {
  font-size: 17px;
  font-weight: 700;
}

.detail-loading {
  display: grid;
  min-height: 420px;
  place-items: center;
  color: var(--muted);
}

.detail-hero + .forecast-list {
  margin-top: 24px;
}
</style>
