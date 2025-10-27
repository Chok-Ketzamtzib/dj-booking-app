<template>
  <h1>Bookings</h1>
  <p>
    <button class="btn" @click="fetchBookings">Refresh</button>
    <a class="btn" :href="'/api/admin/export.csv'" target="_blank">Export CSV</a>
    <button class="btn" @click="logout">Logout</button>
  </p>
  <table class="table" v-if="bookings.length">
    <thead>
      <tr><th>Created</th><th>Date</th><th>Name</th><th>Contact</th><th>Venue</th><th>City</th><th>Message</th><th>Status</th><th>Action</th></tr>
    </thead>
    <tbody>
      <tr v-for="b in bookings" :key="b.id">
        <td>{{ new Date(b.created_at).toLocaleString() }}</td>
        <td>{{ b.event_date }}</td>
        <td>{{ b.name }}</td>
        <td>{{ b.email }}<br />{{ b.phone || '' }}</td>
        <td>{{ b.venue || '' }}</td>
        <td>{{ b.city || '' }}</td>
        <td style="max-width: 300px">{{ b.message || '' }}</td>
        <td>{{ b.status }}</td>
        <td>
          <select v-model="b._status">
            <option value="new">new</option>
            <option value="contacted">contacted</option>
            <option value="confirmed">confirmed</confirmed>
            <option value="rejected">rejected</option>
          </select>
          <button class="btn" @click="save(b)">Save</button>
        </td>
      </tr>
    </tbody>
  </table>
  <p v-else class="notice">No bookings yet.</p>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const bookings = ref([])

async function fetchBookings() {
  const res = await fetch('/api/admin/bookings')
  if (res.ok) {
    const data = await res.json()
    bookings.value = data.map(d => ({ ...d, _status: d.status }))
  } else if (res.status === 401) {
    window.location.href = '/admin/login'
  }
}

async function save(b) {
  const res = await fetch('/api/admin/status/' + b.id, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: b._status })
  })
  if (res.ok) await fetchBookings()
  else alert('Save failed')
}

async function logout() {
  await fetch('/api/admin/logout', { method: 'POST' })
  window.location.href = '/admin/login'
}

onMounted(fetchBookings)
</script>
