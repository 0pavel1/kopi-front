import { RouterProvider } from '@tanstack/react-router';
import './styles/tokens.css';
import './styles/global.css';
import { AppProviders } from './providers/AppProviders';
import { router } from './router/router';

export function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  );
}
