<script setup>
import { computed, reactive, ref, watch, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { LoaderCircle, MapPin, Search } from 'lucide-vue-next'
import BaseDashboardCard from '@/components/BaseDashboardCard.vue'
import SearchBar from '@/components/SearchBar.vue'
import WeatherCard from '@/components/WeatherCard.vue'
import { useWeatherStore } from '@/stores/weatherStore.js'

const router = useRouter()
const weatherStore = useWeatherStore()
const selectionNotice = ref('')
const searchState = reactive({
  query: '',
  message: '도시 이름을 검색해 주세요.',
  searched: false,
})

const filteredWeather = computed(() => {
  const keyword = searchState.query.trim().toLocaleLowerCase('ko-KR')
  if (!keyword) return weatherStore.searchResults
  return weatherStore.searchResults.filter(({ city }) =>
    [city.name, city.countryName, city.country, city.state, city.searchQuery].some((value) =>
      String(value ?? '')
        .toLocaleLowerCase('ko-KR')
        .includes(keyword),
    ),
  )
})

watch(
  () => weatherStore.selectedCity,
  (selected, _previous, onCleanup) => {
    if (!selected) {
      selectionNotice.value = ''
      return
    }

    selectionNotice.value = `${selected.city.name}이(가) 선택되었습니다.`
    const timer = window.setTimeout(() => {
      selectionNotice.value = ''
    }, 2500)
    onCleanup(() => window.clearTimeout(timer))
  },
)

watch(
  () => searchState.query,
  () => {
    searchState.searched = false
  },
)

watchEffect(() => {
  if (weatherStore.loading) searchState.message = '날씨 정보를 불러오는 중입니다.'
  else if (weatherStore.error) searchState.message = '검색을 완료하지 못했습니다.'
  else if (searchState.query && weatherStore.searchResults.length) {
    searchState.message = `${weatherStore.searchResults.length}개 도시를 찾았습니다.`
  } else if (searchState.query && searchState.searched) {
    searchState.message = '일치하는 도시를 찾지 못했습니다.'
  } else if (searchState.query) {
    searchState.message = '검색 버튼을 눌러 도시를 찾아보세요.'
  }
})

const handleSearch = async () => {
  searchState.searched = true
  await weatherStore.searchCities(searchState.query)
}

const selectWeather = (weather) => {
  weatherStore.selectCity(weather)
}

const openDetail = (weather) => {
  weatherStore.selectCity(weather)
  router.push(`/weather/${encodeURIComponent(weather.city.id)}`)
}

const addCompare = (weather) => {
  if (weatherStore.compareCities.some((item) => item.city.id === weather.city.id)) {
    ElMessage.info('이미 비교 목록에 있는 도시입니다.')
    return
  }
  if (weatherStore.compareCities.length >= 2) {
    ElMessage.warning('비교 도시는 최대 2개까지 선택할 수 있습니다.')
    return
  }
  const added = weatherStore.addCompareCity(weather)
  if (added) ElMessage.success(`${weather.city.name}을(를) 비교 목록에 추가했습니다.`)
}
</script>

<template>
  <div class="page home-view">
    <section class="app-container home-intro">
      <div>
        <span class="eyebrow">GLOBAL WEATHER</span>
        <h1>세계 도시의 날씨를<br />빠르게 확인하세요.</h1>
        <p>도시를 검색하고 현재 날씨와 예보를 확인하거나 두 도시를 간단히 비교할 수 있습니다.</p>
      </div>
      <div class="intro-mark" aria-hidden="true">
        <Search :size="48" :stroke-width="1.4" />
      </div>
    </section>

    <section class="app-container dashboard-area">
      <BaseDashboardCard>
        <template #header>
          <div>
            <span class="eyebrow">CITY SEARCH</span>
            <h2>도시 검색</h2>
          </div>
        </template>

        <SearchBar
          v-model="searchState.query"
          :loading="weatherStore.loading"
          @search="handleSearch"
        />
        <div class="status-message" role="status">
          <MapPin :size="16" aria-hidden="true" />
          {{ selectionNotice || searchState.message }}
        </div>
      </BaseDashboardCard>

      <section class="result-section" aria-live="polite" :aria-busy="weatherStore.loading">
        <div class="result-heading">
          <div>
            <span class="eyebrow">SEARCH RESULT</span>
            <h2 class="section-title">검색 결과</h2>
          </div>
          <span
            v-if="!weatherStore.loading && weatherStore.searchResults.length"
            class="result-count"
          >
            {{ weatherStore.searchResults.length }}개 도시
          </span>
        </div>

        <div v-if="weatherStore.loading" class="result-loading" role="status">
          <span class="result-loading__icon" aria-hidden="true">
            <LoaderCircle :size="30" :stroke-width="1.8" />
          </span>
          <strong>도시의 날씨를 찾고 있습니다.</strong>
          <p>현재 날씨와 앞으로의 예보를 함께 불러오는 중입니다.</p>
        </div>
        <p v-else-if="weatherStore.error" class="error-message">
          날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </p>
        <div v-else-if="filteredWeather.length" class="weather-grid">
          <WeatherCard
            v-for="weather in filteredWeather"
            :key="weather.city.id"
            :weather="weather"
            :selected="weatherStore.selectedCity?.city.id === weather.city.id"
            :compare-disabled="
              weatherStore.compareCities.length >= 2 &&
              !weatherStore.compareCities.some((item) => item.city.id === weather.city.id)
            "
            @select="selectWeather"
            @detail="openDetail"
            @compare="addCompare"
          />
        </div>
        <ElEmpty v-else description="검색 결과가 없습니다." />
      </section>
    </section>
  </div>
</template>

<style scoped>
.home-intro {
  display: grid;
  min-height: 300px;
  grid-template-columns: 1fr 240px;
  align-items: center;
  gap: 80px;
}

.home-intro h1 {
  margin-bottom: 18px;
  font-size: 52px;
  font-weight: 780;
  letter-spacing: -0.045em;
  line-height: 1.12;
}

.home-intro p {
  max-width: 650px;
  margin-bottom: 0;
  color: var(--muted);
  font-size: 17px;
}

.intro-mark {
  display: grid;
  width: 180px;
  height: 180px;
  border: 1px solid #cbd9e8;
  border-radius: 50%;
  place-items: center;
  background: linear-gradient(145deg, var(--blue-soft), var(--teal-soft));
  color: var(--blue);
  box-shadow: var(--shadow);
}

.dashboard-area {
  display: grid;
  grid-template-columns: 360px 1fr;
  align-items: start;
  gap: 28px;
}

.dashboard-area h2 {
  margin: 0;
  font-size: 23px;
  font-weight: 700;
}

.status-message {
  gap: 8px;
}

.result-section {
  min-height: 360px;
}

.result-loading {
  position: relative;
  display: grid;
  min-height: 320px;
  padding: 40px;
  overflow: hidden;
  border: 1px solid #cfdae7;
  border-radius: var(--radius);
  place-content: center;
  justify-items: center;
  background:
    radial-gradient(circle at 82% 18%, rgb(39 100 216 / 12%), transparent 150px),
    linear-gradient(145deg, var(--blue-soft), var(--teal-soft));
  color: var(--navy);
  text-align: center;
}

.result-loading__icon {
  display: grid;
  width: 58px;
  height: 58px;
  margin-bottom: 18px;
  border: 1px solid rgb(39 100 216 / 18%);
  border-radius: 50%;
  place-items: center;
  background: rgb(255 255 255 / 68%);
  color: var(--blue);
}

.result-loading__icon svg {
  animation: result-loading-spin 900ms linear infinite;
}

.result-loading strong {
  font-size: 17px;
  font-weight: 700;
}

.result-loading p {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 13px;
}

@keyframes result-loading-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .result-loading__icon svg {
    animation: none;
  }
}

.result-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
}

.result-count {
  margin-bottom: 18px;
  color: var(--muted);
  font-size: 13px;
  font-weight: 600;
}

.weather-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
</style>
