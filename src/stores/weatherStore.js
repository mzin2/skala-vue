import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getWeatherByCityId, searchCities as requestCitySearch } from '@/services/weatherApi.js'

const MAX_COMPARE_CITIES = 2
const GENERIC_ERROR = '날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'

function weatherId(weather) {
  return weather?.city?.id ?? weather?.id ?? ''
}

export const useWeatherStore = defineStore('weather', () => {
  const selectedCity = ref(null)
  const searchResults = ref([])
  const compareCities = ref([])
  const loading = ref(false)
  const error = ref('')

  async function searchCities(query) {
    const normalizedQuery = String(query ?? '').trim()
    if (!normalizedQuery) {
      searchResults.value = []
      error.value = ''
      return []
    }

    loading.value = true
    error.value = ''

    try {
      const cities = await requestCitySearch(normalizedQuery)
      searchResults.value = cities
      return cities
    } catch {
      searchResults.value = []
      error.value = GENERIC_ERROR
      return []
    } finally {
      loading.value = false
    }
  }

  async function loadWeatherByCityId(cityId) {
    loading.value = true
    error.value = ''

    try {
      const weather = await getWeatherByCityId(cityId)
      if (!weather) throw new Error(GENERIC_ERROR)
      const previousCity = selectedCity.value?.city
      if (previousCity?.id === weather.city?.id) {
        weather.city = { ...weather.city, ...previousCity }
      }
      selectedCity.value = weather
      return weather
    } catch {
      selectedCity.value = null
      error.value = GENERIC_ERROR
      return null
    } finally {
      loading.value = false
    }
  }

  function selectCity(weather) {
    selectedCity.value = weather ?? null
    error.value = ''
    return selectedCity.value
  }

  function addCompareCity(weather) {
    const cityId = weatherId(weather)
    if (!cityId || compareCities.value.some((item) => weatherId(item) === cityId)) return false
    if (compareCities.value.length >= MAX_COMPARE_CITIES) return false
    compareCities.value.push(weather)
    return true
  }

  function removeCompareCity(weather) {
    const cityId = weatherId(weather)
    compareCities.value = compareCities.value.filter((city) => weatherId(city) !== cityId)
    error.value = ''
  }

  function clearCompareCities() {
    compareCities.value = []
    error.value = ''
  }

  return {
    selectedCity,
    searchResults,
    compareCities,
    loading,
    error,
    searchCities,
    selectCity,
    loadWeatherByCityId,
    addCompareCity,
    removeCompareCity,
    clearCompareCities,
  }
})
