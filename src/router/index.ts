import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

declare module 'vue-router' {
  interface RouteMeta {
    /** Only for signed-in users; others go to /login and come back after. */
    requiresAuth?: boolean
    /** Only for guests (sign in / sign up); signed-in users go Home. */
    guestOnly?: boolean
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/RegisterView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/trips',
      name: 'trips',
      component: () => import('@/views/TripListView.vue'),
    },
    {
      path: '/trips/:id',
      name: 'trip-detail',
      component: () => import('@/views/TripDetailView.vue'),
      props: true,
    },
    {
      path: '/my-bookings',
      name: 'my-bookings',
      component: () => import('@/views/MyBookingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/account',
      name: 'account',
      component: () => import('@/views/AccountView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/trips/:id/seats',
      name: 'seat-selection',
      component: () => import('@/views/SeatSelectionView.vue'),
      props: true,
    },
    {
      path: '/trips/:id/passengers',
      name: 'passenger-info',
      component: () => import('@/views/PassengerInfoView.vue'),
      props: true,
    },
    {
      path: '/trips/:id/payment',
      name: 'payment',
      component: () => import('@/views/PaymentView.vue'),
      props: true,
    },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  // On first load with a saved token, wait for GET /auth/me.
  await auth.ensureLoaded()

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guestOnly && auth.isLoggedIn) {
    return { name: 'home' }
  }
})

export default router
