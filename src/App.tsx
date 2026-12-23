import React from 'react';
import { RouterProvider, useRouter } from './utils/router';
import { HomePage } from './pages/HomePage';
import { JobsPage } from './pages/JobsPage';
import { JobDetailPage } from './pages/JobDetailPage';
import { ApplyPage } from './pages/ApplyPage';
import { AdminPage } from './pages/AdminPage';

function AppRoutes() {
  const { pathname, search } = useRouter();
  const normalized = pathname !== '/' && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

  if (normalized === '/' || normalized === '') {
    return <HomePage />;
  }
  if (normalized === '/jobs') {
    return <JobsPage />;
  }
  if (normalized.startsWith('/jobs/')) {
    const jobId = normalized.slice('/jobs/'.length).split('/')[0];
    return <JobDetailPage key={jobId} jobId={jobId} />;
  }
  if (normalized === '/apply') {
    return <ApplyPage key={search} />;
  }
  if (normalized === '/admin') {
    return <AdminPage />;
  }

  // Fallback for unknown SPA routes
  return <HomePage />;
}

export default function App() {
  return (
    <RouterProvider>
      <AppRoutes />
    </RouterProvider>
  );
}
