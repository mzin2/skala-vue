<script setup>
import { computed } from 'vue'
import {
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSun,
  Snowflake,
  Sun,
  TrendingUp,
  Umbrella,
  Wind,
} from 'lucide-vue-next'
import { useConfigStore } from '@/stores/configStore.js'

const props = defineProps({
  daily: {
    type: Array,
    default: () => [],
  },
  hourly: {
    type: Array,
    default: () => [],
  },
})

const configStore = useConfigStore()
const unit = computed(() => configStore.unit)
const unitSymbol = computed(() => configStore.unitSymbol)

function toDate(value) {
  if (value instanceof Date) return value
  if (typeof value === 'number') return new Date(value < 10_000_000_000 ? value * 1000 : value)
  const text = String(value || '')
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(`${text}T12:00:00`) : new Date(text)
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}

function formatTemperature(value) {
  const celsius = Number(value)
  if (!Number.isFinite(celsius)) return '—'
  const converted = unit.value === 'fahrenheit' ? (celsius * 9) / 5 + 32 : celsius
  return Math.round(converted)
}

function probability(value) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) return 0
  const percent = numeric <= 1 ? numeric * 100 : numeric
  return Math.max(0, Math.min(100, Math.round(percent)))
}

function weatherIcon(item) {
  const code = Number(item?.code)
  const condition = String(item?.condition || item?.description || '').toLowerCase()
  if ((code >= 200 && code < 300) || condition.includes('thunder')) return CloudLightning
  if ((code >= 300 && code < 600) || condition.includes('rain') || condition.includes('비'))
    return CloudRain
  if ((code >= 600 && code < 700) || condition.includes('snow') || condition.includes('눈'))
    return Snowflake
  if (code === 800 || condition.includes('clear') || condition.includes('맑')) return Sun
  if (code > 800 || condition.includes('cloud') || condition.includes('흐')) return Cloud
  return CloudSun
}

const dailyItems = computed(() =>
  props.daily.slice(0, 5).map((item, index) => {
    const date = toDate(item.date ?? item.timestamp)
    return {
      ...item,
      key: `${item.date ?? item.timestamp ?? index}-${index}`,
      weekday: new Intl.DateTimeFormat('ko-KR', { weekday: 'short' }).format(date),
      dateLabel: new Intl.DateTimeFormat('ko-KR', { month: 'numeric', day: 'numeric' }).format(
        date,
      ),
      minLabel: formatTemperature(item.min ?? item.tempMin),
      maxLabel: formatTemperature(item.max ?? item.tempMax),
      rain: probability(item.pop ?? item.precipitationProbability),
      icon: weatherIcon(item),
    }
  }),
)

const hourlyItems = computed(() =>
  props.hourly.slice(0, 40).map((item, index) => {
    const previous = props.hourly[index - 1]
    const rain = probability(item.pop ?? item.precipitationProbability)
    const previousRain = previous
      ? probability(previous.pop ?? previous.precipitationProbability)
      : rain
    const tempDelta = previous ? Math.abs(Number(item.temp) - Number(previous.temp)) : 0
    const windDelta = previous ? Math.abs(Number(item.windSpeed) - Number(previous.windSpeed)) : 0
    const date = toDate(item.timestamp)

    return {
      ...item,
      key: `${item.timestamp ?? index}-${index}`,
      day:
        item.localLabel?.split(' ')[0] ||
        new Intl.DateTimeFormat('ko-KR', { weekday: 'short' }).format(date),
      time:
        item.localLabel?.split(' ').slice(1).join(' ') ||
        new Intl.DateTimeFormat('ko-KR', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(date),
      temperatureLabel: formatTemperature(item.temp),
      rain,
      windLabel: Number.isFinite(Number(item.windSpeed))
        ? unit.value === 'fahrenheit'
          ? `${Math.round(Number(item.windSpeed) * 2.23694)} mph`
          : `${Math.round(Number(item.windSpeed) * 3.6)} km/h`
        : '—',
      icon: weatherIcon(item),
      changed: index > 0 && (tempDelta >= 4 || rain - previousRain >= 30 || windDelta >= 4),
    }
  }),
)
</script>

<template>
  <section class="forecast-list" aria-label="5일 및 3시간 단위 예보">
    <div class="forecast-list__section">
      <header class="forecast-list__heading">
        <div>
          <p>FIVE DAY OUTLOOK</p>
          <h2>5일 예보</h2>
        </div>
        <span>일별 최저·최고 기온과 강수 확률</span>
      </header>

      <p v-if="!dailyItems.length" class="forecast-list__empty" role="status">
        5일 예보가 없습니다.
      </p>
      <ol v-else class="forecast-list__daily">
        <li v-for="day in dailyItems" :key="day.key">
          <div class="forecast-list__date">
            <strong>{{ day.weekday }}</strong>
            <time :datetime="String(day.date)">{{ day.dateLabel }}</time>
          </div>
          <component :is="day.icon" :size="28" :stroke-width="1.5" aria-hidden="true" />
          <p>{{ day.condition || '예보' }}</p>
          <span class="forecast-list__rain"
            ><Umbrella :size="13" aria-hidden="true" />{{ day.rain }}%</span
          >
          <div
            class="forecast-list__range"
            :aria-label="`최저 ${day.minLabel}도, 최고 ${day.maxLabel}도`"
          >
            <span>{{ day.minLabel }}°</span>
            <i aria-hidden="true" />
            <strong>{{ day.maxLabel }}°</strong>
          </div>
        </li>
      </ol>
    </div>

    <div class="forecast-list__section forecast-list__section--hourly">
      <header class="forecast-list__heading">
        <div>
          <p>THREE HOUR PULSE</p>
          <h2>3시간 단위 흐름</h2>
        </div>
        <span><TrendingUp :size="14" aria-hidden="true" /> 변화 폭이 큰 구간을 표시합니다.</span>
      </header>

      <p v-if="!hourlyItems.length" class="forecast-list__empty" role="status">
        시간별 예보가 없습니다.
      </p>
      <div
        v-else
        class="forecast-list__timeline"
        tabindex="0"
        aria-label="가로로 탐색하는 3시간 단위 예보"
      >
        <ol>
          <li v-for="hour in hourlyItems" :key="hour.key" :class="{ 'has-change': hour.changed }">
            <span v-if="hour.changed" class="forecast-list__change">큰 변화</span>
            <span class="forecast-list__hour-day">{{ hour.day }}</span>
            <time :datetime="String(hour.timestamp)">{{ hour.time }}</time>
            <component :is="hour.icon" :size="25" :stroke-width="1.5" aria-hidden="true" />
            <strong>{{ hour.temperatureLabel }}{{ unitSymbol }}</strong>
            <span class="forecast-list__condition">{{ hour.condition || '예보' }}</span>
            <span><Umbrella :size="12" aria-hidden="true" />{{ hour.rain }}%</span>
            <span><Wind :size="12" aria-hidden="true" />{{ hour.windLabel }}</span>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.forecast-list {
  display: grid;
  gap: 1.5rem;
  min-width: 0;
  color: var(--navy);
}

.forecast-list__section {
  min-width: 0;
  padding: 1.65rem;
  background: var(--white);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.forecast-list__heading {
  display: flex;
  gap: 1.5rem;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 1.2rem;
}

.forecast-list__heading p,
.forecast-list__heading h2 {
  margin: 0;
}

.forecast-list__heading p {
  margin-bottom: 0.3rem;
  color: var(--blue);
  font-size: 0.64rem;
  font-weight: 850;
  letter-spacing: 0.14em;
}

.forecast-list__heading h2 {
  font-size: 1.45rem;
  font-weight: 720;
  letter-spacing: -0.035em;
}

.forecast-list__heading > span {
  display: inline-flex;
  gap: 0.35rem;
  align-items: center;
  color: var(--muted);
  font-size: 0.72rem;
}

.forecast-list__empty {
  padding: 2.4rem;
  margin: 0;
  color: var(--muted);
  text-align: center;
  background: var(--sky);
  border-radius: var(--radius);
}

.forecast-list__daily,
.forecast-list__timeline ol {
  padding: 0;
  margin: 0;
  list-style: none;
}

.forecast-list__daily {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.forecast-list__daily li {
  display: grid;
  min-width: 0;
  gap: 0.75rem;
  justify-items: center;
  padding: 1.15rem 0.9rem;
  border-right: 1px solid var(--line);
}

.forecast-list__daily li:last-child {
  border-right: 0;
}

.forecast-list__daily li > svg {
  color: var(--blue);
}

.forecast-list__date {
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
}

.forecast-list__date time,
.forecast-list__daily li > p,
.forecast-list__rain {
  color: var(--muted);
  font-size: 0.7rem;
}

.forecast-list__daily li > p {
  max-width: 100%;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.forecast-list__rain,
.forecast-list__range,
.forecast-list__timeline li > span:last-child,
.forecast-list__timeline li > span:nth-last-child(2) {
  display: inline-flex;
  gap: 0.3rem;
  align-items: center;
}

.forecast-list__range {
  width: 100%;
  justify-content: center;
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
}

.forecast-list__range i {
  width: 2rem;
  height: 3px;
  background: linear-gradient(90deg, var(--blue), var(--teal));
  border-radius: 999px;
}

.forecast-list__timeline {
  overflow-x: auto;
  padding-bottom: 0.55rem;
  scrollbar-color: var(--line) transparent;
}

.forecast-list__timeline:focus-visible {
  outline: 3px solid rgb(39 100 216 / 20%);
  outline-offset: 4px;
}

.forecast-list__timeline ol {
  display: flex;
  width: max-content;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.forecast-list__timeline li {
  position: relative;
  display: grid;
  width: 8.5rem;
  gap: 0.55rem;
  justify-items: center;
  padding: 1.35rem 0.8rem 1.1rem;
  border-right: 1px solid var(--line);
}

.forecast-list__timeline li.has-change {
  background: var(--blue-soft);
}

.forecast-list__change {
  position: absolute;
  top: 0;
  right: 0.45rem;
  padding: 0.22rem 0.42rem;
  color: var(--teal);
  font-size: 0.58rem;
  font-weight: 850;
  background: var(--sky);
  border-radius: 0 0 7px 7px;
}

.forecast-list__hour-day,
.forecast-list__timeline time,
.forecast-list__timeline li > span {
  color: var(--muted);
  font-size: 0.68rem;
}

.forecast-list__timeline li > svg {
  margin-block: 0.2rem;
  color: var(--blue);
}

.forecast-list__timeline li > strong {
  font-size: 1rem;
  font-variant-numeric: tabular-nums;
}

.forecast-list__condition {
  width: 100%;
  overflow: hidden;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
