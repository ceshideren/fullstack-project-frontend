export const cockpitRoute = {
  path: '/cockpit',
  name: 'Cockpit',
  component: () => import('@/views/Cockpit.vue'),
  meta: {
    title: '驾驶舱',
    icon: 'rocket-outline',
    hideInMenu: true
  }
}
