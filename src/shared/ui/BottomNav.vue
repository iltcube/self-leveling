<script setup lang="ts">
// Нижняя навигация (mobile pattern) + плавающая кнопка создания дейлика.
const tabs = [
  { to: '/', label: 'Персонаж', icon: '◈' },
  { to: '/dailies', label: 'Дейлики', icon: '☑' },
  { to: '/progress', label: 'Прогресс', icon: '◔' },
] as const
</script>

<template>
  <nav class="nav">
    <RouterLink
      v-for="tab in tabs"
      :key="tab.to"
      :to="tab.to"
      class="tab"
      active-class="active"
      :exact-active-class="tab.to === '/' ? 'active' : undefined"
    >
      <span class="icon">{{ tab.icon }}</span>
      <span class="label">{{ tab.label }}</span>
    </RouterLink>

    <RouterLink to="/dailies/new" class="fab" aria-label="Создать дейлик">+</RouterLink>
  </nav>
</template>

<style scoped>
.nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: var(--z-nav);
  display: flex;
  justify-content: space-around;
  align-items: flex-start;
  /* высота панели = контент + зона home-indicator снизу,
     фон тянется до самого низа экрана и закрывает её */
  height: calc(var(--bottom-nav-h) + var(--safe-bottom));
  padding-top: var(--space-2);
  padding-bottom: var(--safe-bottom);
  background: var(--bg-elevated);
  border-top: 1px solid var(--border);
}
.tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  flex: 1;
  color: var(--text-faint);
  transition: color 0.2s ease;
}
.tab .icon {
  font-size: var(--fs-lg);
}
.tab .label {
  font-size: var(--fs-xs);
}
.tab.active {
  color: var(--accent);
}
.fab {
  position: absolute;
  right: var(--space-4);
  top: calc(-1 * var(--space-6));
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  font-size: var(--fs-2xl);
  font-weight: var(--fw-regular);
  color: #0b0b12;
  background: linear-gradient(135deg, var(--accent-2), var(--accent));
  box-shadow:
    var(--shadow-card),
    var(--glow) var(--accent-soft);
}
.fab:active {
  transform: scale(0.94);
}
</style>
