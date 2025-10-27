import { createRouter, createWebHistory } from 'vue-router'
import Home from './pages/Home.vue'
import Mixes from './pages/Mixes.vue'
import Gallery from './pages/Gallery.vue'
import Book from './pages/Book.vue'
import AdminLogin from './pages/AdminLogin.vue'
import AdminDashboard from './pages/AdminDashboard.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/mixes', component: Mixes },
  { path: '/gallery', component: Gallery },
  { path: '/book', component: Book },
  { path: '/admin/login', component: AdminLogin },
  { path: '/admin', component: AdminDashboard }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
