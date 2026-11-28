const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('pages/IndexPage.vue') },
      //{ path: 'login', component: () => import('pages/LoginPage.vue') },
      { path: 'book/:id', component: () => import('pages/BookDetails.vue') },
    ]
  },
  {
    path: '/',
    component: () => import('layouts/AuthLayout.vue'),
    children: [
      { path: 'login', component: () => import('pages/LoginPage.vue') },
      // outras páginas de autenticação vão aqui
    ]
  },
  {
    path: '/admin',
    component: () => import('layouts/AdminLayout.vue'),
    children: [
      { path: '', component: () => import('pages/admin/AdminDashboard.vue') },
      { path: 'books', component: () => import('pages/admin/BookManagement.vue') },
    ]
  }
]

export default routes