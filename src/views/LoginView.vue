<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import '@/assets/styles/auth.css'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

// Set by RegisterView after a successful sign-up.
const justRegistered = route.query.registered === '1'

/** Where to go after sign-in: ?redirect=/my-bookings, only paths inside this app. */
function redirectTarget() {
  const target = route.query.redirect
  return typeof target === 'string' && target.startsWith('/') && !target.startsWith('//')
    ? target
    : '/'
}

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

async function handleLogin() {
  error.value = ''

  if (!email.value.trim() || !password.value) {
    error.value = 'Please enter your email and password.'
    return
  }

  loading.value = true

  try {
    await auth.signIn(email.value.trim(), password.value)

    // Members and admins both go back where they came from (or Home).
    // Change the ADMIN redirect when an admin dashboard exists.
    await router.push(redirectTarget())
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unable to sign in.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <!-- HEADER -->
    <header class="auth-header">
      <RouterLink to="/" class="auth-brand">
        <img src="/images/logo.png" alt="BookingBus Logo" class="auth-logo" />
      </RouterLink>

      <RouterLink to="/" class="back-link"> ← Back to Home </RouterLink>
    </header>

    <!-- MAIN CONTENT -->
    <main class="auth-layout">
      <!-- LEFT SIDE -->
      <section class="auth-intro">
        <span class="eyebrow">WELCOME BACK</span>

        <h1>
          Your Journey
          <br />
          Starts Here.
        </h1>

        <p>
          Sign in to manage your bookings, choose your favorite seats, and travel across Cambodia.
        </p>

        <div class="auth-benefits">
          <div>
            <span class="check-icon">✓</span>
            Find available bus trips
          </div>

          <div>
            <span class="check-icon">✓</span>
            Select your preferred seat
          </div>

          <div>
            <span class="check-icon">✓</span>
            View and cancel your bookings
          </div>
        </div>

        <div class="auth-decoration">
          <img src="/images/bus-hero.png" alt="BookingBus transportation" class="auth-bus-image" />
        </div>
      </section>

      <!-- RIGHT SIDE LOGIN CARD -->
      <section class="auth-card">
        <div class="auth-symbol">
          <img src="/images/logo.png" alt="BookingBus" class="auth-card-logo" />
        </div>

        <h2>Sign In</h2>

        <p class="auth-subtitle">Welcome back to BookingBus</p>

        <form @submit.prevent="handleLogin">
          <!-- EMAIL -->
          <div class="form-group">
            <label for="login-email"> Email Address </label>

            <input
              id="login-email"
              v-model.trim="email"
              type="email"
              placeholder="Enter your email address"
              autocomplete="email"
              required
            />
          </div>

          <!-- PASSWORD -->
          <div class="form-group">
            <label for="login-password"> Password </label>

            <div class="password-input">
              <input
                id="login-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Enter your password"
                autocomplete="current-password"
                required
              />

              <button
                type="button"
                class="password-toggle"
                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </div>
          </div>

          <!-- SUCCESS (after register) -->
          <p v-if="justRegistered && !error" class="form-success" role="status">
            Account created. Sign in with your new email and password.
          </p>

          <!-- ERROR -->
          <p v-if="error" class="form-error" role="alert">
            {{ error }}
          </p>

          <!-- SUBMIT -->
          <button type="submit" class="primary-button" :disabled="loading">
            <span v-if="loading">Signing In...</span>
            <span v-else>Sign In</span>
          </button>
        </form>

        <div class="auth-divider">
          <span>New to BookingBus?</span>
        </div>

        <RouterLink to="/register" class="register-button"> Create an Account </RouterLink>

        <p class="auth-footer-text">© 2026 BookingBus. All rights reserved.</p>
      </section>
    </main>
  </div>
</template>
