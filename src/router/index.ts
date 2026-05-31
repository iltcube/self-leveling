import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'character', component: () => import('../pages/character/CharacterPage.vue') },
  { path: '/dailies', name: 'dailies', component: () => import('../pages/dailies/DailiesPage.vue') },
  {
    path: '/dailies/new',
    name: 'daily-create',
    component: () => import('../pages/daily-create/DailyCreatePage.vue'),
  },
  {
    path: '/dailies/:id',
    name: 'daily-detail',
    component: () => import('../pages/daily-detail/DailyDetailPage.vue'),
  },
  { path: '/progress', name: 'progress', component: () => import('../pages/progress/ProgressPage.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})
