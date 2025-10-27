<template>
  <h1>Admin Login</h1>
  <form class="form" @submit.prevent="login">
    <label>Password <input type="password" v-model="password" required /></label>
    <button class="btn primary" :disabled="loading">{{ loading ? 'Logging in…' : 'Log in' }}</button>
    <p v-if="error" class="error">{{ error }}</p>
  </form>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const password = ref('')
const loading = ref(false)
const error = ref('')

async function login() {
  loading.value = true; error.value = ''
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: password.value })
    })
    if (!res.ok) throw new Error((await res.json()).error || 'Login failed')
    router.push('/admin')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>
