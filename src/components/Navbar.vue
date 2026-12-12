<script setup lang="ts">
import UserMenu from './UserMenu.vue'
defineOptions({ name: 'AppNavbar' })
defineProps<{ prefix: string; routesLabel?: string }>()
</script>
<template>
  <header :class="`${prefix}-navbar`">
    <RouterLink to="/" :class="`${prefix}-logo`"><img src="/images/logo.png" alt="BookingBus" /></RouterLink>
    <nav :class="`${prefix}-nav`">
      <RouterLink to="/">Home</RouterLink><RouterLink to="/trips">{{ routesLabel || 'Routes' }}</RouterLink>
      <RouterLink to="/my-bookings">My Bookings</RouterLink><RouterLink to="/">Help</RouterLink>
    </nav>
    <div :class="`${prefix}-account`"><UserMenu :prefix="prefix" /></div>
  </header>
</template>
