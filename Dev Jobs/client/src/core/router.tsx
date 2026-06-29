import { createBrowserRouter } from 'react-router-dom';
import { Layout } from '../shared/ui/Layout';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { HomePage } from '../features/jobs/presentation/HomePage';
import { JobsPage } from '../features/jobs/presentation/JobsPage';
import { JobDetailsPage } from '../features/jobs/presentation/JobDetailsPage';
import { CreateJobPage } from '../features/jobs/presentation/CreateJobPage';
import { ApplyPage } from '../features/applications/presentation/ApplyPage';
import { ApplicationDetailsPage } from '../features/applications/presentation/ApplicationDetailsPage';
import { BookmarksPage } from '../features/bookmarks/presentation/BookmarksPage';
import { DashboardPage } from '../features/dashboard/presentation/DashboardPage';
import { LoginPage } from '../features/auth/presentation/LoginPage';
import { RegisterPage } from '../features/auth/presentation/RegisterPage';
import { ProfilePage } from '../features/auth/presentation/ProfilePage';

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/jobs', element: <JobsPage /> },
      {
        path: '/jobs/new',
        element: (
          <ProtectedRoute roles={['EMPLOYER']}>
            <CreateJobPage />
          </ProtectedRoute>
        ),
      },
      { path: '/jobs/:id', element: <JobDetailsPage /> },
      {
        path: '/jobs/:id/apply',
        element: (
          <ProtectedRoute roles={['CANDIDATE']}>
            <ApplyPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/dashboard',
        element: (
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/application/:id',
        element: (
          <ProtectedRoute>
            <ApplicationDetailsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/bookmarks',
        element: (
          <ProtectedRoute roles={['CANDIDATE']}>
            <BookmarksPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/profile',
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

function NotFound() {
  return <h1>404 — Page not found</h1>;
}
