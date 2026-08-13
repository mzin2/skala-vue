<script setup>
import { computed } from 'vue'
import { ArrowRight, Search } from 'lucide-vue-next'
import { ElButton, ElInput } from 'element-plus'

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '도시 이름을 입력하세요',
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'search'])

const query = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const canSearch = computed(() => query.value.trim().length > 0 && !props.loading)

function submitSearch() {
  if (!canSearch.value) return
  emit('search', query.value.trim())
}
</script>

<template>
  <form class="search-bar" role="search" @submit.prevent="submitSearch">
    <label class="search-bar__label" for="atmos-city-search">전 세계 도시 검색</label>
    <div class="search-bar__control">
      <ElInput
        id="atmos-city-search"
        v-model="query"
        class="search-bar__input"
        :placeholder="placeholder"
        :disabled="loading"
        clearable
        autocomplete="off"
        aria-describedby="atmos-city-search-hint"
      >
        <template #prefix>
          <Search :size="20" aria-hidden="true" />
        </template>
      </ElInput>
      <ElButton
        class="search-bar__button"
        native-type="submit"
        :loading="loading"
        :disabled="!canSearch"
      >
        도시 찾기
        <ArrowRight :size="18" aria-hidden="true" />
      </ElButton>
    </div>
    <p id="atmos-city-search-hint" class="search-bar__hint">
      한글 또는 영문 도시·지역명을 입력하세요. 국가명을 함께 입력하면 더 정확합니다.
    </p>
  </form>
</template>

<style scoped>
.search-bar {
  width: 100%;
  color: var(--navy);
}

.search-bar__label {
  display: block;
  margin-bottom: 0.65rem;
  font-size: 0.78rem;
  font-weight: 750;
  letter-spacing: 0.06em;
}

.search-bar__control {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.search-bar__input {
  --el-input-height: 3.75rem;
  --el-input-bg-color: var(--white);
  --el-input-border-color: var(--line);
  --el-input-hover-border-color: var(--blue);
  --el-input-focus-border-color: var(--blue);
  --el-input-text-color: var(--navy);
  --el-input-placeholder-color: var(--muted);
}

.search-bar__input :deep(.el-input__wrapper) {
  padding-inline: 1.2rem;
  border-radius: 999px;
  box-shadow: 0 0 0 1px var(--el-input-border-color) inset;
}

.search-bar__input :deep(.el-input__wrapper.is-focus) {
  box-shadow:
    0 0 0 1px var(--el-input-focus-border-color) inset,
    0 0 0 4px rgb(39 100 216 / 13%);
}

.search-bar__input :deep(.el-input__inner) {
  font-size: 1rem;
}

.search-bar__button {
  --el-button-bg-color: var(--navy);
  --el-button-border-color: var(--navy);
  --el-button-text-color: var(--white);
  --el-button-hover-bg-color: var(--blue);
  --el-button-hover-border-color: var(--blue);
  --el-button-hover-text-color: var(--white);
  width: 100%;
  min-height: 3.75rem;
  gap: 0.45rem;
  padding-inline: 1.5rem;
  font-size: 0.9rem;
  font-weight: 750;
  border-radius: 12px;
}

.search-bar__hint {
  margin: 0.55rem 0 0 1.2rem;
  color: var(--muted);
  font-size: 0.72rem;
}
</style>
