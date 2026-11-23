import { createRouter, createWebHistory } from 'vue-router'
import { getUser } from '../composables/auth'
import LoginView from '../views/auth/LoginView.vue'
import RegisterView from '../views/auth/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'
import QuizSetupView from '../views/quiz/QuizSetupView.vue'
import QuizQuestionView from '../views/quiz/QuizQuestionView.vue'
import QuizRecapView from '../views/quiz/QuizRecapView.vue'
import ExploreView from '../views/ExploreView.vue'
import AdminUsersView from '../views/admin/AdminUsersView.vue'
import AdminCountriesView from '../views/admin/AdminCountriesView.vue'
import NotFoundView from '../views/NotFoundView.vue'
import SettingsView from '../views/SettingsView.vue'
import CountryCard from '../components/CountryCard.vue'
import CountryDetailView from '../views/CountryDetailView.vue'

const routes = [
  { path: '/', redirect: '/dashboard' },
  { name: 'login', path: '/login', component: LoginView, meta: { guestOnly: true } },
  { name: 'register', path: '/register', component: RegisterView, meta: { guestOnly: true } },
  { path: '/dashboard', component: DashboardView, meta: { requiresAuth: true } },
  { path: '/quiz/setup', component: QuizSetupView, meta: { requiresAuth: true } },
  {
    path: '/quiz/:quizId/question/:questionNumber',
    component: QuizQuestionView,
    meta: { requiresAuth: true },
  },
  { path: '/quiz/:quizId/recap', component: QuizRecapView, meta: { requiresAuth: true } },
  { path: '/explore', component: ExploreView, meta: { requiresAuth: true } },
  {
    path: '/admin/users',
    component: AdminUsersView,
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  {
    path: '/admin/countries',
    component: AdminCountriesView,
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  {
    path: '/:pathMatch(.*)*',
    component: NotFoundView
  },
  {
    path: '/settings',
    component: SettingsView,
    meta: { requiresAuth: true }
  },
  {
    path: '/country-card',
    component: CountryCard,
    meta: { requiresAuth: true }
  },
  {
    path:'/countries/:id',
    component: CountryDetailView,
    meta:{ requiresAuth: true}
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const user = getUser()

  if (to.meta.requiresAuth && !user)
    return { name: 'login', path: '/login', query: { redirect: to.fullPath } }
  if (to.meta.guestOnly && user) return '/dashboard'
  if (to.meta.requiresAdmin && user?.role !== 'admin') return '/dashboard'
})

export default router
