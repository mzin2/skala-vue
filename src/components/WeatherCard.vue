<script setup>
import { computed } from 'vue'
import { Cloud, Droplets, LocateFixed, Plus, Thermometer } from 'lucide-vue-next'
import { ElButton, ElCard, ElTag } from 'element-plus'
import { useConfigStore } from '@/stores/configStore.js'

const props = defineProps({
  weather: {
    type: Object,
    required: true,
  },
  selected: {
    type: Boolean,
    default: false,
  },
  compareDisabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['select', 'detail', 'compare'])
const configStore = useConfigStore()

const city = computed(() => props.weather?.city ?? props.weather ?? {})
const current = computed(() => props.weather?.current ?? props.weather?.weather?.current ?? {})
const unit = computed(() => configStore.unit)
const unitSymbol = computed(() => configStore.unitSymbol)

function convertTemperature(celsius) {
  const value = Number(celsius)
  if (!Number.isFinite(value)) return null
  return unit.value === 'fahrenheit' ? (value * 9) / 5 + 32 : value
}

const temperature = computed(() => convertTemperature(current.value?.temp))
const hasTemperature = computed(() => temperature.value !== null)
const temperatureLabel = computed(() =>
  hasTemperature.value ? Math.round(temperature.value) : null,
)
const feelsLikeLabel = computed(() => {
  const value = convertTemperature(current.value?.feelsLike)
  return value === null ? '—' : `${Math.round(value)}${unitSymbol.value}`
})
const isWarmDay = computed(
  () => Number.isFinite(Number(current.value?.temp)) && Number(current.value.temp) >= 20,
)
const conditionLabel = computed(
  () => current.value?.condition || current.value?.description || '날씨 정보 없음',
)
const cityLabel = computed(() => {
  const labels = [
    city.value?.name,
    city.value?.state,
    city.value?.countryName || city.value?.country,
  ].filter(Boolean)
  return [...new Set(labels)].join(', ') || '선택한 도시'
})

function selectCard() {
  emit('select', props.weather)
}
</script>

<template>
  <ElCard class="weather-card" :class="{ 'is-selected': selected }" shadow="never">
    <button
      class="weather-card__select-button"
      type="button"
      :aria-label="`${cityLabel} 날씨 선택`"
      :aria-pressed="selected"
      @click="selectCard"
    />
    <div class="weather-card__topline">
      <span class="weather-card__location">
        <LocateFixed :size="16" aria-hidden="true" />
        {{ cityLabel }}
      </span>
    </div>

    <div class="weather-card__reading">
      <div>
        <p v-if="hasTemperature" class="weather-card__temperature">
          <strong>{{ temperatureLabel }}</strong
          ><span>{{ unitSymbol }}</span>
        </p>
        <p v-else class="weather-card__temperature weather-card__temperature--empty">
          온도 정보 없음
        </p>
        <div class="weather-card__condition-row">
          <p class="weather-card__condition">{{ conditionLabel }}</p>
          <ElTag v-if="isWarmDay" class="weather-card__day-label" effect="plain">따뜻한 날</ElTag>
          <ElTag v-else class="weather-card__day-label weather-card__day-label--cool" effect="plain"
            >선선한 날</ElTag
          >
        </div>
      </div>
      <Cloud class="weather-card__weather-icon" :size="46" :stroke-width="1.4" aria-hidden="true" />
    </div>

    <dl class="weather-card__metrics">
      <div>
        <dt><Thermometer :size="14" aria-hidden="true" /> 체감온도</dt>
        <dd>{{ feelsLikeLabel }}</dd>
      </div>
      <div>
        <dt><Droplets :size="14" aria-hidden="true" /> 습도</dt>
        <dd>
          {{
            Number.isFinite(Number(current.humidity))
              ? `${Math.round(Number(current.humidity))}%`
              : '—'
          }}
        </dd>
      </div>
    </dl>

    <div class="weather-card__actions" aria-label="도시 작업">
      <ElButton
        class="weather-card__detail-button"
        native-type="button"
        @click.stop="emit('detail', weather)"
      >
        상세 보기
      </ElButton>
      <ElButton
        class="weather-card__compare-button"
        native-type="button"
        :disabled="compareDisabled"
        @click.stop="emit('compare', weather)"
      >
        <Plus :size="15" aria-hidden="true" />
        비교 추가
      </ElButton>
    </div>
  </ElCard>
</template>

<style scoped>
.weather-card {
  --el-card-border-color: var(--line);
  position: relative;
  min-width: 0;
  min-height: 19rem;
  color: var(--navy);
  cursor: pointer;
  background: linear-gradient(145deg, var(--white), var(--sky));
  border: 1px solid var(--line);
  border-radius: var(--radius);
  outline: none;
  box-shadow: var(--shadow);
  transition: 180ms ease;
  transition-property: transform, border-color, background-color;
}

.weather-card :deep(.el-card__body) {
  display: flex;
  min-height: 19rem;
  flex-direction: column;
  padding: 1.45rem;
}

.weather-card__select-button {
  position: absolute;
  z-index: 1;
  inset: 0;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: inherit;
  background: transparent;
}

.weather-card:hover {
  border-color: var(--blue);
  transform: translateY(-3px);
}

.weather-card:focus-visible {
  box-shadow: 0 0 0 4px rgb(39 100 216 / 20%);
}

.weather-card.is-selected {
  background: var(--blue-soft);
  border-color: var(--blue);
}

.weather-card__topline,
.weather-card__reading,
.weather-card__metrics > div,
.weather-card__metrics dt {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  pointer-events: none;
}

.weather-card__topline,
.weather-card__reading {
  justify-content: space-between;
}

.weather-card__actions {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.weather-card__location {
  display: inline-flex;
  min-width: 0;
  gap: 0.4rem;
  align-items: center;
  overflow: hidden;
  font-size: 0.78rem;
  font-weight: 750;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.weather-card__reading {
  gap: 1rem;
  margin-block: 2.2rem 1.75rem;
}

.weather-card__temperature,
.weather-card__condition {
  margin: 0;
}

.weather-card__temperature {
  display: flex;
  align-items: flex-start;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.05em;
}

.weather-card__temperature strong {
  font-size: 3.75rem;
  font-weight: 720;
  line-height: 0.9;
}

.weather-card__temperature span {
  margin: 0.25rem 0 0 0.2rem;
  color: var(--muted);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0;
}

.weather-card__temperature--empty {
  max-width: 8rem;
  color: var(--muted);
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.weather-card__condition-row {
  display: flex;
  gap: 0.55rem;
  align-items: center;
  margin-top: 0.65rem;
}

.weather-card__condition {
  color: var(--muted);
  font-size: 0.82rem;
}

.weather-card__day-label {
  --el-tag-bg-color: var(--blue-soft);
  --el-tag-border-color: rgb(39 100 216 / 24%);
  --el-tag-text-color: var(--blue);
  height: 1.55rem;
  font-size: 0.64rem;
  border-radius: 999px;
}

.weather-card__day-label--cool {
  --el-tag-bg-color: var(--sky);
  --el-tag-border-color: rgb(20 125 120 / 24%);
  --el-tag-text-color: var(--teal);
}

.weather-card__weather-icon {
  flex: 0 0 auto;
  color: var(--blue);
}

.weather-card__metrics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
  margin: 0 0 1.4rem;
}

.weather-card__metrics > div {
  justify-content: space-between;
  padding: 0.7rem 0.8rem;
  background: var(--sky);
  border-radius: calc(var(--radius) - 8px);
}

.weather-card__metrics dt {
  gap: 0.3rem;
  color: var(--muted);
  font-size: 0.68rem;
}

.weather-card__metrics dd {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
}

.weather-card__actions {
  gap: 0.55rem;
  margin-top: auto;
}

.weather-card__actions .el-button {
  display: inline-flex;
  min-height: 2.65rem;
  gap: 0.35rem;
  align-items: center;
  justify-content: center;
  padding-inline: 0.9rem;
  color: var(--navy);
  font-size: 0.73rem;
  font-weight: 750;
  cursor: pointer;
  background: var(--white);
  border: 1px solid var(--line);
  border-radius: 999px;
}

.weather-card__actions .el-button:hover:not(:disabled) {
  color: var(--white);
  background: var(--blue);
  border-color: var(--blue);
}

.weather-card__actions .el-button:focus-visible {
  outline: 3px solid rgb(39 100 216 / 22%);
  outline-offset: 2px;
}

.weather-card__actions .el-button:disabled {
  cursor: not-allowed;
  opacity: 0.42;
}

.weather-card__detail-button {
  flex: 1;
}

.weather-card__compare-button {
  flex: 1.15;
}
</style>
