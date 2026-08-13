import axios from 'axios'

const OPENWEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY?.trim() ?? ''
const GENERIC_ERROR = '날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'
const GEOCODE_LIMIT = 5
const GEOCODE_CACHE_LIMIT = 30
const geocodeCache = new Map()
let geocodeQueue = Promise.resolve()
let lastGeocodeRequestAt = 0

const weatherApi = axios.create({
  baseURL: 'https://api.openweathermap.org',
  timeout: 12_000,
  headers: { Accept: 'application/json' },
})

const geocodingApi = axios.create({
  baseURL: 'https://nominatim.openstreetmap.org',
  timeout: 12_000,
  headers: { Accept: 'application/json' },
})

const fallbackGeocodingApi = axios.create({
  baseURL: 'https://geocoding-api.open-meteo.com',
  timeout: 12_000,
  headers: { Accept: 'application/json' },
})

const regionNames = new Intl.DisplayNames(['ko-KR'], { type: 'region' })
const LOCATION_TYPES = new Set([
  'borough',
  'city',
  'country',
  'county',
  'district',
  'island',
  'locality',
  'municipality',
  'neighbourhood',
  'province',
  'region',
  'state',
  'suburb',
  'town',
  'village',
])

const WEATHER_CONDITIONS_KO = new Map([
  [200, '가벼운 빗줄기를 동반한 뇌우'],
  [201, '비를 동반한 뇌우'],
  [202, '폭우를 동반한 뇌우'],
  [210, '약한 뇌우'],
  [211, '뇌우'],
  [212, '강한 뇌우'],
  [221, '불규칙한 뇌우'],
  [230, '약한 이슬비를 동반한 뇌우'],
  [231, '이슬비를 동반한 뇌우'],
  [232, '강한 이슬비를 동반한 뇌우'],
  [300, '가벼운 이슬비'],
  [301, '이슬비'],
  [302, '굵은 이슬비'],
  [310, '가벼운 이슬비성 비'],
  [311, '이슬비성 비'],
  [312, '강한 이슬비성 비'],
  [313, '소나기와 이슬비'],
  [314, '강한 소나기와 이슬비'],
  [321, '소나기성 이슬비'],
  [500, '보슬비'],
  [501, '비'],
  [502, '세찬 비'],
  [503, '폭우'],
  [504, '매우 강한 폭우'],
  [511, '어는 비'],
  [520, '가벼운 소나기'],
  [521, '소나기'],
  [522, '강한 소나기'],
  [531, '불규칙한 소나기'],
  [600, '눈발'],
  [601, '눈'],
  [602, '폭설'],
  [611, '진눈깨비'],
  [612, '가벼운 진눈깨비'],
  [613, '진눈깨비 소나기'],
  [615, '가벼운 비와 눈'],
  [616, '비와 눈'],
  [620, '가벼운 소낙눈'],
  [621, '소낙눈'],
  [622, '강한 소낙눈'],
  [701, '옅은 안개'],
  [711, '연기'],
  [721, '연무'],
  [731, '모래·먼지 소용돌이'],
  [741, '안개'],
  [751, '모래바람'],
  [761, '먼지'],
  [762, '화산재'],
  [771, '돌풍'],
  [781, '토네이도'],
  [800, '맑음'],
  [801, '대체로 맑음'],
  [802, '구름 조금'],
  [803, '구름 많음'],
  [804, '흐림'],
])

function numberValue(value) {
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function needNumber(value) {
  const number = numberValue(value)
  if (number === null) throw new Error('INVALID_API_RESPONSE')
  return number
}

function textValue(value, maxLength = 100) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function round(value, digits = 1) {
  const scale = 10 ** digits
  return Math.round(value * scale) / scale
}

function cityId(lat, lon) {
  return `${lat.toFixed(4)},${lon.toFixed(4)}`
}

function countryName(code) {
  if (!code) return ''
  try {
    return regionNames.of(code) || code
  } catch {
    return code
  }
}

function comparableText(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .replace(/[\s_-]+/g, '')
    .toLocaleLowerCase('en-US')
}

function conditionOf(entry) {
  const weather = entry?.weather?.[0]
  const code = needNumber(weather?.id)
  const icon = textValue(weather?.icon, 10)
  const condition =
    WEATHER_CONDITIONS_KO.get(code) ||
    textValue(weather?.description, 60) ||
    textValue(weather?.main, 60)

  if (!condition) throw new Error('INVALID_API_RESPONSE')
  return { condition, code, icon }
}

function shiftedDate(seconds, timezone) {
  const date = new Date((seconds + timezone) * 1000)
  if (Number.isNaN(date.getTime())) throw new Error('INVALID_API_RESPONSE')
  return date
}

function forecastPoint(item, timezone) {
  const seconds = needNumber(item?.dt)
  const shifted = shiftedDate(seconds, timezone)
  const { condition, code, icon } = conditionOf(item)

  return {
    date: shifted.toISOString().slice(0, 10),
    min: round(needNumber(item?.main?.temp_min)),
    max: round(needNumber(item?.main?.temp_max)),
    timestamp: new Date(seconds * 1000).toISOString(),
    localLabel: new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'UTC',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(shifted),
    temp: round(needNumber(item?.main?.temp)),
    feelsLike: round(needNumber(item?.main?.feels_like)),
    humidity: Math.round(needNumber(item?.main?.humidity)),
    windSpeed: round(needNumber(item?.wind?.speed)),
    clouds: Math.round(needNumber(item?.clouds?.all)),
    pop: round(numberValue(item?.pop) ?? 0, 2),
    condition,
    code,
    icon,
    isDay: item?.sys?.pod ? item.sys.pod === 'd' : icon.endsWith('d'),
  }
}

function dailyForecast(points) {
  const groups = new Map()
  for (const point of points) groups.set(point.date, [...(groups.get(point.date) ?? []), point])

  return [...groups.entries()].slice(0, 5).map(([date, entries]) => {
    const representative = entries.reduce((best, item) => (item.pop > best.pop ? item : best))
    return {
      date,
      min: Math.min(...entries.map((item) => item.min)),
      max: Math.max(...entries.map((item) => item.max)),
      pop: Math.max(...entries.map((item) => item.pop)),
      condition: representative.condition,
      code: representative.code,
      icon: representative.icon,
    }
  })
}

function normalizeWeather(current, forecast, lat, lon) {
  if (!Array.isArray(forecast?.list) || !forecast.list.length) {
    throw new Error('INVALID_API_RESPONSE')
  }

  const timezone = needNumber(current?.timezone ?? forecast?.city?.timezone)
  const points = forecast.list.slice(0, 40).map((item) => forecastPoint(item, timezone))
  const hourly = points.map((point) => ({
    timestamp: point.timestamp,
    localLabel: point.localLabel,
    temp: point.temp,
    feelsLike: point.feelsLike,
    humidity: point.humidity,
    windSpeed: point.windSpeed,
    clouds: point.clouds,
    pop: point.pop,
    condition: point.condition,
    code: point.code,
    icon: point.icon,
    isDay: point.isDay,
  }))
  const name = textValue(current?.name ?? forecast?.city?.name, 80)
  const country = textValue(current?.sys?.country ?? forecast?.city?.country, 10).toUpperCase()
  const timestamp = needNumber(current?.dt)
  const { condition, code, icon } = conditionOf(current)
  const sunrise = numberValue(current?.sys?.sunrise)
  const sunset = numberValue(current?.sys?.sunset)

  if (!name) throw new Error('INVALID_API_RESPONSE')

  return {
    city: {
      id: cityId(lat, lon),
      name,
      country,
      countryName: countryName(country),
      lat,
      lon,
      timezone,
    },
    current: {
      timestamp: new Date(timestamp * 1000).toISOString(),
      temp: round(needNumber(current?.main?.temp)),
      feelsLike: round(needNumber(current?.main?.feels_like)),
      humidity: Math.round(needNumber(current?.main?.humidity)),
      windSpeed: round(needNumber(current?.wind?.speed)),
      clouds: Math.round(needNumber(current?.clouds?.all)),
      pop: hourly[0]?.pop ?? 0,
      tempMin: round(needNumber(current?.main?.temp_min)),
      tempMax: round(needNumber(current?.main?.temp_max)),
      condition,
      code,
      icon,
      isDay:
        sunrise !== null && sunset !== null
          ? timestamp >= sunrise && timestamp < sunset
          : icon.endsWith('d'),
    },
    hourly,
    daily: dailyForecast(points),
  }
}

function normalizeLocation(feature) {
  const geocoding = feature?.properties?.geocoding
  const coordinates = feature?.geometry?.coordinates
  const lat = needNumber(coordinates?.[1])
  const lon = needNumber(coordinates?.[0])
  const name = textValue(geocoding?.name, 80)
  const country = textValue(geocoding?.country_code, 10).toUpperCase()

  if (!name || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    throw new Error('INVALID_API_RESPONSE')
  }

  const adminNames = Object.entries(geocoding?.admin ?? {})
    .sort(
      ([first], [second]) =>
        Number(second.replace('level', '')) - Number(first.replace('level', '')),
    )
    .map(([, value]) => value)
  const isSubregion = ['borough', 'district', 'neighbourhood', 'suburb'].includes(geocoding?.type)
  const parentCandidates = isSubregion
    ? [geocoding?.city, geocoding?.county, geocoding?.state, ...adminNames]
    : [geocoding?.state, geocoding?.county, geocoding?.city, ...adminNames]
  const state = parentCandidates
    .map((value) => textValue(value))
    .find((value) => value && comparableText(value) !== comparableText(name))

  return {
    id: cityId(lat, lon),
    name,
    country,
    countryName: textValue(geocoding?.country) || countryName(country),
    lat,
    lon,
    state: state ?? '',
  }
}

function normalizeFallbackLocation(item) {
  const lat = needNumber(item?.latitude)
  const lon = needNumber(item?.longitude)
  const name = textValue(item?.name, 80)
  const country = textValue(item?.country_code, 10).toUpperCase()

  if (!name || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    throw new Error('INVALID_API_RESPONSE')
  }

  const state = [item?.admin1, item?.admin2, item?.admin3, item?.admin4]
    .map((value) => textValue(value))
    .find((value) => value && comparableText(value) !== comparableText(name))

  return {
    id: cityId(lat, lon),
    name,
    country,
    countryName: textValue(item?.country) || countryName(country),
    lat,
    lon,
    state: state ?? '',
  }
}

function uniqueLocations(locations) {
  const ids = new Set()
  return locations.filter((location) => {
    if (ids.has(location.id)) return false
    ids.add(location.id)
    return true
  })
}

function cacheLocations(key, locations) {
  if (geocodeCache.size >= GEOCODE_CACHE_LIMIT) {
    geocodeCache.delete(geocodeCache.keys().next().value)
  }
  geocodeCache.set(key, locations)
}

async function requestNominatim(query) {
  const waitTime = Math.max(0, 1000 - (Date.now() - lastGeocodeRequestAt))
  if (waitTime) await new Promise((resolve) => window.setTimeout(resolve, waitTime))
  lastGeocodeRequestAt = Date.now()

  const { data } = await geocodingApi.get('/search', {
    params: {
      q: query,
      format: 'geocodejson',
      addressdetails: 1,
      layer: 'address',
      limit: 10,
      dedupe: 1,
      'accept-language': 'ko,en',
    },
  })

  if (!Array.isArray(data?.features)) throw new Error('INVALID_API_RESPONSE')
  return uniqueLocations(
    data.features
      .filter((feature) => LOCATION_TYPES.has(feature?.properties?.geocoding?.type))
      .map(normalizeLocation),
  ).slice(0, GEOCODE_LIMIT)
}

async function requestFallbackGeocoding(query) {
  const { data } = await fallbackGeocodingApi.get('/v1/search', {
    params: {
      name: query,
      count: 10,
      language: 'ko',
      format: 'json',
    },
  })

  if (data?.results === undefined) return []
  if (!Array.isArray(data.results)) throw new Error('INVALID_API_RESPONSE')
  return uniqueLocations(data.results.map(normalizeFallbackLocation)).slice(0, GEOCODE_LIMIT)
}

function searchLocations(query) {
  const key = comparableText(query)
  if (geocodeCache.has(key)) return Promise.resolve(geocodeCache.get(key))

  const queuedRequest = geocodeQueue.then(async () => {
    let locations = await requestNominatim(query)
    if (!locations.length) locations = await requestFallbackGeocoding(query)
    cacheLocations(key, locations)
    return locations
  })
  geocodeQueue = queuedRequest.then(
    () => undefined,
    () => undefined,
  )
  return queuedRequest
}

function cityCoordinates(cityIdValue) {
  const decodedId = decodeURIComponent(String(cityIdValue ?? '')).trim()
  const coordinates = decodedId.split(',')
  if (coordinates.length !== 2) throw new Error('INVALID_CITY_ID')

  const lat = Number(coordinates[0])
  const lon = Number(coordinates[1])
  if (
    !Number.isFinite(lat) ||
    lat < -90 ||
    lat > 90 ||
    !Number.isFinite(lon) ||
    lon < -180 ||
    lon > 180
  ) {
    throw new Error('INVALID_CITY_ID')
  }
  return { lat, lon }
}

async function requestWeather(lat, lon) {
  if (!OPENWEATHER_API_KEY) throw new Error('OPENWEATHER_NOT_CONFIGURED')
  const params = {
    lat,
    lon,
    appid: OPENWEATHER_API_KEY,
    units: 'metric',
    lang: 'kr',
  }
  const [current, forecast] = await Promise.all([
    weatherApi.get('/data/2.5/weather', { params }),
    weatherApi.get('/data/2.5/forecast', { params }),
  ])
  return normalizeWeather(current.data, forecast.data, lat, lon)
}

export async function searchCities(query) {
  const normalizedQuery = String(query ?? '').trim()
  if (!normalizedQuery) return []

  try {
    if (!OPENWEATHER_API_KEY) throw new Error('OPENWEATHER_NOT_CONFIGURED')
    const locations = await searchLocations(normalizedQuery)
    if (!locations.length) return []

    const results = await Promise.allSettled(
      locations.map(async (location) => {
        const weather = await requestWeather(location.lat, location.lon)
        return {
          ...weather,
          city: {
            ...weather.city,
            ...location,
            searchQuery: normalizedQuery,
          },
        }
      }),
    )
    const weatherResults = results
      .filter((result) => result.status === 'fulfilled')
      .map((result) => result.value)

    if (!weatherResults.length) throw new Error('WEATHER_REQUEST_FAILED')
    return weatherResults
  } catch {
    throw new Error(GENERIC_ERROR)
  }
}

export async function getWeatherByCityId(cityIdValue) {
  try {
    const { lat, lon } = cityCoordinates(cityIdValue)
    return await requestWeather(lat, lon)
  } catch {
    throw new Error(GENERIC_ERROR)
  }
}

export { cityCoordinates }
