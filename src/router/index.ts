import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '@/components/layout/MainLayout.vue'
import TrainingPlanDetailView from '@/views/TrainingPlanDetailView.vue'
import TrainingPlansView from '@/views/TrainingPlansView.vue'
import ExerciseEditView from '@/views/ExerciseEditView.vue'
import DiscoverView from '@/views/DiscoverView.vue'

const routes = [
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: '',
        redirect: '/training-plans'
      },
      {
        path: 'training-plans',
        name: 'TrainingPlans',
        component: TrainingPlansView,
        meta: {
          title: 'My Workouts',
          subtitle: 'Build your perfect training routine',
          showBottomNav: true
        }
      },
      {
        path: 'discover',
        name: 'Discover',
        component: DiscoverView,
        meta: {
          title: 'Discover Exercises',
          subtitle: 'Explore new exercises',
          showBottomNav: true
        }
      },
      {
        path: 'training-plan/:id',
        name: 'TrainingPlanDetail',
        component: TrainingPlanDetailView,
        props: true,
        meta: {
          title: 'Workout',
          subtitle: 'your workout',
          showBottomNav: false,
          showBack: true
        }
      },
      {
        path: 'exercise/edit',
        name: 'ExerciseEdit',
        component: ExerciseEditView,
        meta: {
          title: 'Edit Exercise',
          subtitle: 'Modify your exercise details',
          showBottomNav: false,
          showBack: true
        }
      }
    ]
  },
  {
    path: '/training-plan',
    redirect: '/training-plans'
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/training-plans'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
