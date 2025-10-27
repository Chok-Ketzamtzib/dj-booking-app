<template>
  <header>
    <a class="logo" href="/">🎧 DJ</a>
    <nav>
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/mixes">Mixes</RouterLink>
      <RouterLink to="/gallery">Gallery</RouterLink>
      <RouterLink class="cta" to="/book">Book Me</RouterLink>
    </nav>
  </header>
  <main class="container">
    <RouterView />
  </main>
  <footer>© {{ year }} DJ — All rights reserved.</footer>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
const year = new Date().getFullYear()
</script>
