// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../../contexts/Auth/AuthContext.jsx';
import RoleRoute from './RoleRoute.jsx';

function renderProtectedRoute(authValue) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route path="/" element={<p>Home page</p>} />
          <Route
            path="/protected"
            element={<RoleRoute allowedRoles={['Admin']} />}
          >
            <Route index element={<p>Protected page</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('RoleRoute', () => {
  it('renders nested routes for a user with an allowed role', () => {
    renderProtectedRoute({ user: { role: ['Admin'] }, loading: false });

    expect(screen.getByText('Protected page')).toBeInTheDocument();
  });

  it('redirects signed-out users to login', () => {
    renderProtectedRoute({ user: null, loading: false });

    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('redirects users without an allowed role to home', () => {
    renderProtectedRoute({ user: { role: 'Subscriber' }, loading: false });

    expect(screen.getByText('Home page')).toBeInTheDocument();
  });

  it('waits while authentication is loading', () => {
    renderProtectedRoute({ user: null, loading: true });

    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
    expect(screen.queryByText('Protected page')).not.toBeInTheDocument();
  });
});
