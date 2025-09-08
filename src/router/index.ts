import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '@/components/ui/layout/MainLayout.vue'
import TrainingPlanDetailView from '@/views/TrainingPlanDetailView.vue'
import TrainingPlansView from '@/views/TrainingPlansView.vue'
import LogsView from '@/views/LogsView.vue'
import LibraryView from '@/views/LibraryView.vue'
import ExerciseTemplateView from '@/views/ExerciseTemplateView.vue'
import ProfileView from '@/views/ProfileView.vue'
import { useModalStore } from '@/stores/modalStore'
import ManageExerciseFormView from '@/views/ManageExerciseFormView.vue'

const routes = [
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: '',
        redirect: '/training-plans',
      },
      {
        path: 'training-plans',
        name: 'TrainingPlans',
        component: TrainingPlansView,
        meta: {
          title: 'My Workouts',
          subtitle: 'Build your perfect training routine',
        },
      },
      {
        path: 'library',
        name: 'Library',
        component: LibraryView,
        meta: {
          title: 'Library Exercises',
          subtitle: 'Explore exercises',
        },
      },
      {
        path: 'logs',
        name: 'Logs',
        component: LogsView,
        meta: {
          title: 'Exercise Logs',
          subtitle: 'View your exercise logs',
        },
      },
      {
        path: 'training-plan/:id',
        name: 'TrainingPlanDetail',
        component: TrainingPlanDetailView,
        props: (route: import('vue-router').RouteLocationNormalized) => ({ id: Number(route.params.id) }),
        meta: {
          title: 'Workout',
          subtitle: 'Your workout details',
        },
      },
      {
        path: 'exercise-template/:id',
        name: 'ExerciseTemplateDetail',
        component: ExerciseTemplateView,
        props: true,
        meta: {
          title: 'Exercise Template',
          subtitle: 'Exercise details',
        },
      },
      {
        path: 'exercise/new',
        name: 'ExerciseCreate',
        component: ManageExerciseFormView,
        meta: {
          title: 'New Exercise',
          subtitle: 'Create a new exercise',
          showBottomNav: false,
        },
      },
      {
        path: '/exercise/:id(\\d+)/edit',
        name: 'ExerciseEdit',
        component: ManageExerciseFormView,
        props: (route: import('vue-router').RouteLocationNormalized) => ({ id: Number(route.params.id) }),
        meta: {
          title: 'Edit Exercise',
          subtitle: 'Update exercise details',
          showBottomNav: false,
        },
      },
      {
        path: 'profile',
        name: 'Profile',
        component: ProfileView,
        props: true,
        meta: {
          title: 'User Profile',
          subtitle: 'Manage your profile',
        },
      },
    ],
  },
  {
    path: '/training-plan',
    redirect: '/training-plans',
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/training-plans',
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})
router.afterEach((to, from) => {
  const modalStore = useModalStore()
  // Only close modals if the route path actually changed (not just query params)
  if (to.path !== from.path) {
    modalStore.closeAll()
  }
})
export default router
