<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import Navbar from '@/components/Navbar.vue'
import { useAuthStore } from '@/stores/authStore'
import '@/assets/styles/my-bookings.css'
import '@/assets/styles/account.css'

const router = useRouter()
const auth = useAuthStore()
const refreshing = ref(false)

/** Rows shown in the profile card, all from GET /auth/me. */
const details = computed(() => {
  const user = auth.user
  if (!user) return []
  return [
    { label: 'Username', value: user.username || 'Not set' },
    { label: 'Email Address', value: user.email },
    { label: 'Account Type', value: auth.roleLabel },
    { label: 'Member Since', value: auth.memberSince },
    { label: 'Account ID', value: `#${String(user.id).padStart(6, '0')}` },
  ]
})

async function refresh() {
  refreshing.value = true
  await auth.fetchUser()
  refreshing.value = false
  if (!auth.isLoggedIn) await router.push({ name: 'login', query: { redirect: '/account' } })
}

function signOut() {
  auth.signOut()
  router.push('/login')
}

onMounted(() => {
  // Always show the latest data from the backend.
  void refresh()
})
</script>

<template>
  <div class="my-bookings-page">
    <Navbar prefix="mb" />

    <!-- HERO -->
    <section class="mb-hero">
      <div class="mb-hero-overlay">
        <div class="mb-hero-content">
          <h1>My Account</h1>
          <p>Your BookingBus profile and account details.</p>
        </div>
      </div>
    </section>

    <main class="mb-container">
      <div class="mb-breadcrumb">
        <RouterLink to="/">Home</RouterLink>
        <span>›</span>
        <strong>My Account</strong>
      </div>

      <div v-if="auth.user" class="mb-layout">
        <!-- SIDEBAR -->
        <aside class="mb-sidebar">
          <div class="mb-profile">
            <div class="mb-profile-avatar">{{ auth.initials }}</div>
            <div class="mb-profile-text">
              <strong>{{ auth.displayName }}</strong>
              <small>{{ auth.user.email }}</small>
              <span class="mb-role" :class="{ 'mb-role-admin': auth.isAdmin }">
                {{ auth.roleLabel }}
              </span>
            </div>
          </div>

          <div class="mb-sidebar-menu">
            <RouterLink to="/my-bookings">▣ My Bookings</RouterLink>
            <RouterLink to="/account" class="mb-menu-active">♙ Account</RouterLink>
            <button type="button" @click="signOut">↪ Sign Out</button>
          </div>
        </aside>

        <!-- CONTENT -->
        <section class="acc-content">
          <!-- WELCOME CARD -->
          <div class="acc-welcome">
            <div class="acc-welcome-avatar">{{ auth.initials }}</div>
            <div class="acc-welcome-text">
              <span class="acc-eyebrow">WELCOME BACK</span>
              <h2>{{ auth.displayName }}</h2>
              <p>
                {{ auth.isAdmin ? 'Administrator account' : 'Passenger account' }} · Member since
                {{ auth.memberSince }}
              </p>
            </div>
            <span class="acc-badge" :class="{ 'acc-badge-admin': auth.isAdmin }">
              {{ auth.roleLabel }}
            </span>
          </div>

          <!-- PROFILE DETAILS -->
          <div class="acc-card">
            <div class="acc-card-head">
              <h3>Profile Information</h3>
              <button type="button" class="acc-refresh" :disabled="refreshing" @click="refresh">
                {{ refreshing ? 'Refreshing…' : '↻ Refresh' }}
              </button>
            </div>

            <dl class="acc-details">
              <div v-for="row in details" :key="row.label" class="acc-row">
                <dt>{{ row.label }}</dt>
                <dd>{{ row.value }}</dd>
              </div>
            </dl>
          </div>

          <!-- QUICK ACTIONS -->
          <div class="acc-actions">
            <RouterLink to="/trips" class="acc-action">
              <span class="acc-action-icon">⌕</span>
              <span>
                <strong>Find a Bus</strong>
                <small>Search routes across Cambodia</small>
              </span>
            </RouterLink>
            <RouterLink to="/my-bookings" class="acc-action">
              <span class="acc-action-icon">▣</span>
              <span>
                <strong>My Bookings</strong>
                <small>View and manage your tickets</small>
              </span>
            </RouterLink>
          </div>
        </section>
      </div>

      <p v-else class="acc-loading">Loading your account…</p>
    </main>
  </div>
</template>
