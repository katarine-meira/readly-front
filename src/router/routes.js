const routes = [
  {
    path: '/',
    component: () => import('../layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('../pages/HomePage.vue'),
      },
      {
        path: 'profile',
        name: 'profile',
        component: () => import('../pages/ProfilePage.vue'),
      },
      {
        path: 'users/:id',
        name: 'public-profile',
        component: () => import('../pages/PublicProfilePage.vue'),
      },
      {
        path: 'QueroLer',
        name: 'QueroLer',
        component: () => import('../pages/QueroLerPage.vue'),
      },
      {
        path: 'Lendo',
        name: 'Lendo',
        component: () => import('../pages/LendoPage.vue'),
      },
      {
        path: 'Concluido',
        name: 'Concluido',
        component: () => import('../pages/concluidoPage.vue'),
      },
      {
        path: 'Favoritos',
        name: 'Favoritos',
        component: () => import('../pages/FavoritosPage.vue'),
      },
      {
        path: 'MinhasListas',
        name: 'MinhasListas',
        component: () => import('../pages/MinhasListasPage.vue'),
      },
      {
        path: 'lists/:listId',
        name: 'list-details',
        component: () => import('../pages/VisualizarListaPage.vue'),
      },
      {
        path: 'explorar',
        name: 'Explorar',
        component: () => import('../pages/ExplorarPage.vue'),
      },
      {
        path: 'details/:type/:externalId',
        name: 'details-item',
        component: () => import('../pages/DetalhesItemPage.vue'),
      },
      {
        path: 'clubes',
        name: 'clubs',
        component: () => import('../pages/ClubesPage.vue'),
      },
      {
        path: 'clubes/convite/:inviteToken',
        name: 'club-invite',
        component: () => import('../pages/ClubesPage.vue'),
      },
      {
        path: 'clubes/:clubId',
        name: 'club-details',
        component: () => import('../pages/ClubeDetalhePage.vue'),
      },

    ],
  },

  {
    path: '/',
    component: () => import('../layouts/AuthLayout.vue'),
    meta: {
      public: true,
    },
    children: [
      {
        path: 'login',
        name: 'login',
        component: () => import('../pages/loginPage.vue'),
        meta: {
          public: true,
        },
      },
      {
        path: 'register',
        name: 'register',
        component: () => import('../pages/RegisterPage.vue'),
        meta: {
          public: true,
        },
      },
    ],
  },



  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue'),
  }
]

export default routes
