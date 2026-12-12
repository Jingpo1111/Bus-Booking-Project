import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { ApiError, clearToken, getToken, setToken } from '@/services/api'
import { getMe, login, type CurrentUser } from '@/services/authService'

/** Who is signed in. The token lives in sessionStorage; the user comes from GET /auth/me. */
export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getToken())
  const user = ref<CurrentUser | null>(null)
  let loading: Promise<void> | null = null

  const isLoggedIn = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.role.name === 'ADMIN')

  /** Username, or the part of the email before @. */
  const displayName = computed(() => {
    if (!user.value) return ''
    return user.value.username?.trim() || user.value.email.split('@')[0] || 'User'
  })

  /** Up to two letters for the avatar, e.g. "Sok Dara" → "SD". */
  const initials = computed(() => {
    const words = displayName.value.split(/[\s._-]+/).filter(Boolean)
    const letters = words.length > 1 ? words[0]![0]! + words[1]![0]! : displayName.value.slice(0, 2)
    return letters.toUpperCase()
  })

  const roleLabel = computed(() => (isAdmin.value ? 'Admin' : 'Member'))

  const memberSince = computed(() =>
    user.value
      ? new Date(user.value.createdAt).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : '',
  )

  async function fetchUser() {
    if (!token.value) return
    try {
      user.value = await getMe()
    } catch (err) {
      // Expired or invalid token: sign out. Other errors (server down) keep the token.
      if (err instanceof ApiError && err.status === 401) signOut()
    }
  }

  /** Loads the user once (on app start); later calls wait for the same request. */
  function ensureLoaded() {
    if (user.value || !token.value) return Promise.resolve()
    loading ??= fetchUser().finally(() => (loading = null))
    return loading
  }

  async function signIn(email: string, password: string) {
    const result = await login(email, password)
    if (!result.accessToken) throw new Error('Invalid login response from server.')
    setToken(result.accessToken)
    token.value = result.accessToken
    await fetchUser()
    if (!user.value) throw new Error('Signed in, but could not load your account.')
  }

  function signOut() {
    clearToken()
    token.value = null
    user.value = null
  }

  return {
    token,
    user,
    isLoggedIn,
    isAdmin,
    displayName,
    initials,
    roleLabel,
    memberSince,
    ensureLoaded,
    fetchUser,
    signIn,
    signOut,
  }
})
