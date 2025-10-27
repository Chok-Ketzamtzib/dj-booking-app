<template>
  <section class="hero">
    <h1>DJ <span class="accent">YourName</span></h1>
    <p>Open-format | House | Hip-Hop | Weddings • Clubs • Corporate</p>
    <div class="actions">
      <RouterLink class="btn" to="/mixes">Listen</RouterLink>
      <RouterLink class="btn primary" to="/book">Book Me</RouterLink>
    </div>
  </section>

  <section>
    <h2>About</h2>
    <p>I’m a versatile DJ with <strong>club and private event</strong> experience. I mix across genres, read the room, and keep the energy high.</p>
  </section>

  <section>
    <h2>Upcoming Gigs</h2>
    <p v-if="loading" class="notice">Loading…</p>
    <p v-else-if="gigs.length===0">No public gigs posted yet. Check back soon!</p>
    <ul v-else class="list">
      <li v-for="g in gigs" :key="g.id"><strong>{{ g.event_date }}</strong> — {{ g.venue || 'TBA' }} ({{ g.city || '' }})</li>
    </ul>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const gigs = ref([])
const loading = ref(true)
onMounted(async () => {
  try {
    const res = await fetch('/api/gigs')
    gigs.value = await res.json()
  } finally {
    loading.value = false
  }
})
</script>
