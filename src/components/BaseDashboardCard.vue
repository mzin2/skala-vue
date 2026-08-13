<template>
  <section class="dashboard-card">
    <header v-if="$slots.header" class="dashboard-card__header">
      <slot name="header" />
    </header>
    <div class="dashboard-card__body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.dashboard-card {
  min-width: 0;
  color: var(--navy);
  background: var(--white);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.dashboard-card__header {
  display: flex;
  gap: 1.5rem;
  align-items: flex-end;
  justify-content: space-between;
  padding: 1.65rem 1.75rem 1.25rem;
  border-bottom: 1px solid var(--line);
}

.dashboard-card__body {
  min-width: 0;
  padding: 1.75rem;
}
</style>
