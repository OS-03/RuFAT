const API_BASE_URL = 'http://localhost:3001/api';

export interface User {
  email: string;
  name: string;
}

export interface AuthState {
  user: User | null;
  jwtToken: string | null;
  isAuthenticated: boolean;
}

// Get current authenticated user and token
export function getCurrentUser(): User | null {
  const raw = localStorage.getItem('currentUser');
  if (!raw) return null;
  const trimmed = String(raw).trim();

  // Clean obvious bad values
  if (!trimmed || trimmed === 'undefined' || trimmed === 'null') {
    localStorage.removeItem('currentUser');
    return null;
  }

  // If value is a quoted string like "\"{...}\"", unwrap it first
  let candidate: string = trimmed;
  try {
    if (candidate[0] === '"' && candidate[candidate.length - 1] === '"') {
      // unwrap once
      const unwrapped = JSON.parse(candidate); // may throw
      if (typeof unwrapped === 'string') candidate = unwrapped.trim();
      else candidate = String(unwrapped).trim();
    }
  } catch (e) {
    // If unwrap fails, fall back to candidate as-is
    candidate = trimmed;
  }

  // If it now looks like JSON, parse it
  if (candidate[0] === '{' || candidate[0] === '[') {
    try {
      const parsed = JSON.parse(candidate);
      return parsed;
    } catch (e) {
      // corrupted JSON — remove and return null
      localStorage.removeItem('currentUser');
      return null;
    }
  }

  // Not JSON (e.g., plain string), remove and return null
  localStorage.removeItem('currentUser');
  return null;
}

export function getJwtToken(): string | null {
  return localStorage.getItem('jwt_token');
}

// helper to notify app about auth state changes
function emitAuthChange(user: User | null) {
  try {
    window.dispatchEvent(new CustomEvent('auth-changed', { detail: { user } }));
  } catch (e) {
    // ignore in older browsers
  }
}

// small helper to set a flash and emit an event the UI can listen to
function setFlash(type: 'success' | 'info' | 'error', message: string) {
  const flash = { type, message, ts: Date.now() };
  try { sessionStorage.setItem('flash', JSON.stringify(flash)); } catch (e) { /* ignore */ }
  try { window.dispatchEvent(new CustomEvent('auth-flash', { detail: flash })); } catch (e) { /* ignore */ }
}

// Login user using backend API
export async function login(email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      return { success: false, error: data.error || 'Login failed' };
    }
    // Store JWT token and user info
    localStorage.setItem('jwt_token', data.token);
    localStorage.setItem('currentUser', JSON.stringify(data.user));
    emitAuthChange(data.user);
    return { success: true, user: data.user };
  } catch (err) {
    return { success: false, error: 'Network error' };
  }
}

// Register new user using backend API
export async function register(name: string, email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      const errMsg = data.error || 'Registration failed';
      // if user already exists, show info flash and redirect to dashboard (as requested)
      if (res.status === 409 || /exist/i.test(errMsg)) {
        setFlash('info', errMsg);
        // emit auth change with existing user if present
        const current = getCurrentUser();
        emitAuthChange(current);
        window.location.href = '/dashboard';
        return { success: false, error: errMsg };
      }
      return { success: false, error: errMsg };
    }
    // Store JWT token and user info
    localStorage.setItem('jwt_token', data.token);
    localStorage.setItem('currentUser', JSON.stringify(data.user));
    emitAuthChange(data.user);
    setFlash('success', 'Registration successful');
    // redirect to dashboard
    window.location.href = '/dashboard';
    return { success: true, user: data.user };
  } catch (err) {
    setFlash('error', 'Network error');
    return { success: false, error: 'Network error' };
  }
}

// Logout user
export function logout(): void {
  localStorage.removeItem('currentUser');
  localStorage.removeItem('jwt_token');
  emitAuthChange(null);
}

// Update user profile (stub, implement if needed)
export async function updateProfile(updates: Partial<{ name: string; email: string }>): Promise<{ success: boolean; user?: User; error?: string }> {
  // Implement profile update via backend if needed
  return { success: false, error: 'Not implemented' };
}
