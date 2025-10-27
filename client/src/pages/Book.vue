<template>
  <h1>Book Me</h1>
  <form class="form" @submit.prevent="submit">
    <label>Date* <input type="date" v-model="form.event_date" required /></label>
    <label>Name* <input type="text" v-model="form.name" required /></label>
    <label>Email* <input type="email" v-model="form.email" required /></label>
    <label>Phone <input type="tel" v-model="form.phone" /></label>
    <label>Venue <input type="text" v-model="form.venue" /></label>
    <label>City <input type="text" v-model="form.city" /></label>
    <label>Details <textarea rows="5" v-model="form.message" placeholder="Type of event, times, expected crowd..."></textarea></label>
    <button class="btn primary" :disabled="loading">{{ loading ? 'Sending…' : 'Send Request' }}</button>
    <p v-if="ok" class="notice">Thanks! Your request was received.</p>
    <p v-if="error" class="error">{{ error }}</p>
  </form>
</template>

<script setup>
import dayjs from 'dayjs'
import { reactive, ref } from 'vue'

const form = reactive({
  event_date: dayjs().format('YYYY-MM-DD'),
  name: '', email: '', phone: '', venue: '', city: '', message: ''
})
const loading = ref(false)
const ok = ref(false)
const error = ref('')

async function submit() {
  loading.value = true; ok.value = false; error.value = ''
  try {
    const res = await fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    if (!res.ok) throw new Error((await res.json()).error || 'Request failed')
    ok.value = true
    form.message = ''; form.phone = ''
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>
