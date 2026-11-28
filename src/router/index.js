import { route } from 'quasar/wrappers'
import { createRouter, createWebHistory } from 'vue-router'
import routes from './routes' // Import the routes

export default route(function (/* { store, ssrContext } */) {
  const Router = createRouter({
    history: createWebHistory(process.env.VUE_ROUTER_BASE),
    routes, // Use the imported routes here
  })

  return Router
})