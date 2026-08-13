<script setup>
import { ElMessage } from 'element-plus'
import { Droplets, Trash2, Wind, X } from 'lucide-vue-next'
import BaseDashboardCard from '@/components/BaseDashboardCard.vue'
import { useConfigStore } from '@/stores/configStore.js'
import { useWeatherStore } from '@/stores/weatherStore.js'

const configStore = useConfigStore()
const weatherStore = useWeatherStore()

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

const removeCity = (city) => {
  weatherStore.removeCompareCity(city)
  ElMessage.success(`${city.city.name}을(를) 비교 목록에서 삭제했습니다.`)
}
</script>

<template>
  <div class="page compare-view">
    <div class="app-container">
      <header class="page-heading">
        <div>
          <span class="eyebrow">WEATHER COMPARE</span>
          <h1>두 도시 날씨 비교</h1>
          <p>현재 날씨와 5일 예보를 나란히 보고, 중요한 차이만 간단히 확인하세요.</p>
        </div>
        <ElButton
          v-if="weatherStore.compareCities.length"
          plain
          @click="weatherStore.clearCompareCities"
        >
          <Trash2 :size="16" /> 전체 초기화
        </ElButton>
      </header>

      <ElEmpty
        v-if="!weatherStore.compareCities.length"
        description="메인 화면에서 비교할 도시를 선택해 주세요."
      />

      <template v-else>
        <div class="compare-grid">
          <BaseDashboardCard v-for="weather in weatherStore.compareCities" :key="weather.city.id">
            <template #header>
              <div>
                <span class="eyebrow">{{ weather.city.countryName || weather.city.country }}</span>
                <h2>{{ weather.city.name }}</h2>
              </div>
              <ElButton
                class="remove-button"
                circle
                plain
                :aria-label="`${weather.city.name} 비교 목록에서 삭제`"
                @click="removeCity(weather)"
              >
                <X :size="17" />
              </ElButton>
            </template>

            <div class="compare-current">
              <strong>{{ displayTemp(weather.current.temp) }}{{ configStore.unitSymbol }}</strong>
              <div>
                <b>{{ weather.current.condition }}</b>
                <span
                  >체감 {{ displayTemp(weather.current.feelsLike)
                  }}{{ configStore.unitSymbol }}</span
                >
              </div>
            </div>

            <dl class="compare-metrics">
              <div>
                <dt><Droplets :size="16" /> 습도</dt>
                <dd>{{ weather.current.humidity }}%</dd>
              </div>
              <div>
                <dt><Wind :size="16" /> 풍속</dt>
                <dd>{{ displayWind(weather.current.windSpeed) }}</dd>
              </div>
              <div>
                <dt>강수확률</dt>
                <dd>{{ Math.round((weather.current.pop ?? 0) * 100) }}%</dd>
              </div>
            </dl>

            <h3>5일 예보</h3>
            <ul class="daily-compact">
              <li v-for="day in weather.daily" :key="day.date">
                <span>{{ day.dateLabel || day.date }}</span>
                <span>{{ day.condition }}</span>
                <strong>
                  {{ displayTemp(day.min) }}° / {{ displayTemp(day.max)
                  }}{{ configStore.unitSymbol }}
                </strong>
              </li>
            </ul>
          </BaseDashboardCard>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.compare-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.compare-grid h2 {
  margin: 0;
  font-size: 28px;
  font-weight: 720;
  letter-spacing: -0.03em;
}

.remove-button.el-button {
  width: 42px;
  min-width: 42px;
}

.compare-current {
  display: flex;
  padding: 8px 0 24px;
  align-items: center;
  gap: 22px;
}

.compare-current > strong {
  font-size: 54px;
  font-weight: 780;
  letter-spacing: -0.05em;
}

.compare-current div {
  display: grid;
}

.compare-current b {
  font-size: 17px;
}

.compare-current span {
  color: var(--muted);
  font-size: 13px;
}

.compare-metrics {
  display: grid;
  margin: 0 0 28px;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.compare-metrics div {
  padding: 13px;
  border-radius: 12px;
  background: var(--sky);
}

.compare-metrics dt {
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--muted);
  font-size: 11px;
}

.compare-metrics dd {
  margin: 4px 0 0;
  font-size: 16px;
  font-weight: 700;
}

.compare-grid h3 {
  margin-bottom: 10px;
  font-size: 15px;
  font-weight: 700;
}

.daily-compact {
  padding: 0;
  margin: 0;
  list-style: none;
}

.daily-compact li {
  display: grid;
  padding: 10px 0;
  border-top: 1px solid var(--line);
  grid-template-columns: 0.8fr 1fr 1fr;
  align-items: center;
  gap: 10px;
  color: var(--muted);
  font-size: 12px;
}

.daily-compact strong {
  justify-self: end;
  color: var(--navy);
  font-size: 13px;
}
</style>
