<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import '@/assets/styles/user-menu.css'

/** `prefix` keeps each page's own Sign In / Sign Up styles (e.g. bus-signup). */
const props = defineProps<{ prefix: string }>()

const auth = useAuthStore()
const router = useRouter()
const open = ref(false)
const root = ref<HTMLElement | null>(null)

function close() {
  open.value = false
}

function onDocumentClick(event: MouseEvent) {
  if (root.value && !root.value.contains(event.target as Node)) close()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})

async function signOut() {
  close()
  auth.signOut()
  await router.push('/login')
}
</script>

<template>
  <div v-if="auth.isLoggedIn && auth.user" ref="root" class="um">
    <button
      type="button"
      class="um-trigger"
      :aria-expanded="open"
      aria-haspopup="menu"
      @click="open = !open"
    >
      <span class="um-avatar" aria-hidden="true">{{ auth.initials }}</span>
      <span class="um-text">
        <span class="um-hello">Hello,</span>
        <span class="um-name">{{ auth.displayName }}</span>
      </span>
      <span class="um-chevron" :class="{ 'um-chevron-open': open }" aria-hidden="true">▾</span>
    </button>

    <Transition name="um-fade">
      <div v-if="open" class="um-menu" role="menu">
        <div class="um-head">
          <span class="um-avatar um-avatar-lg" aria-hidden="true">{{ auth.initials }}</span>
          <div class="um-head-text">
            <strong>{{ auth.displayName }}</strong>
            <small>{{ auth.user.email }}</small>
            <span class="um-role" :class="{ 'um-role-admin': auth.isAdmin }">
              {{ auth.roleLabel }}
            </span>
          </div>
        </div>

        <RouterLink to="/account" class="um-item" role="menuitem" @click="close">
          <span aria-hidden="true">♙</span> My Account
        </RouterLink>
        <RouterLink to="/my-bookings" class="um-item" role="menuitem" @click="close">
          <span aria-hidden="true">▣</span> My Bookings
        </RouterLink>
        <RouterLink to="/trips" class="um-item" role="menuitem" @click="close">
          <span aria-hidden="true">⌕</span> Find a Bus
        </RouterLink>

        <button type="button" class="um-item um-signout" role="menuitem" @click="signOut">
          <span aria-hidden="true">↪</span> Sign Out
        </button>
      </div>
    </Transition>
  </div>

  <template v-else>
    <RouterLink to="/login" :class="`${props.prefix}-signin`">Sign In</RouterLink>
    <RouterLink to="/register" :class="`${props.prefix}-signup`">Sign Up</RouterLink>
  </template>
</template>
