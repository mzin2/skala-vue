<script setup>
import { computed } from 'vue'
import { Thermometer } from 'lucide-vue-next'
import { useConfigStore } from '@/stores/configStore.js'

const configStore = useConfigStore()
const unit = computed(() => configStore.unit)
const unitOptions = [
  { value: 'celsius', label: '°C' },
  { value: 'fahrenheit', label: '°F' },
]

function setUnit(nextUnit) {
  if (unit.value === nextUnit) return
  configStore.toggleUnit()
}
</script>

<template>
  <div class="unit-toggler" role="group" aria-label="온도 단위 선택">
    <Thermometer :size="17" aria-hidden="true" />
    <button
      v-for="option in unitOptions"
      :key="option.value"
      type="button"
      :class="{ 'is-active': unit === option.value }"
      :aria-pressed="unit === option.value"
      @click="setUnit(option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.unit-toggler {
  display: inline-flex;
  gap: 0.25rem;
  align-items: center;
  padding: 0.3rem;
  color: var(--navy);
  background: var(--sky);
  border: 1px solid var(--line);
  border-radius: 999px;
}

.unit-toggler > svg {
  margin-inline: 0.35rem 0.15rem;
  color: var(--teal);
}

.unit-toggler button {
  min-width: 2.9rem;
  min-height: 2.25rem;
  padding: 0.35rem 0.65rem;
  color: var(--muted);
  font: inherit;
  font-size: 0.75rem;
  font-weight: 800;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 999px;
}

.unit-toggler button.is-active {
  color: var(--white);
  background: var(--navy);
}

.unit-toggler button:focus-visible {
  outline: 3px solid rgb(39 100 216 / 25%);
  outline-offset: 2px;
}
</style>
