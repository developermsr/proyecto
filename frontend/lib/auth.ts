export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
}

export interface Permissions {
  cobranzas: {
    canRead: boolean;
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
  };
  ventas: {
    canRead: boolean;
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
  };
  inventario: {
    canRead: boolean;
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
  };
}

export interface AuthUser extends User {
  permissions?: Permissions;
}

// Token storage utilities
const TOKEN_KEY = 'payload_token';

export function setToken(token: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function getToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
}

export function removeToken(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const token = getToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Use Authorization header if we have a token, otherwise fallback to cookies
    if (token) {
      headers['Authorization'] = `JWT ${token}`;
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/users/me`, {
      headers,
      // Always use 'omit' to avoid CORS issues since we're using JWT tokens
      credentials: 'omit',
    });

    console.log('Response status:', response.status);
    console.log('Response ok:', response.ok);
    console.log('Using token auth:', !!token);

    if (response.ok) {
      const userData = await response.json();
      console.log('Raw user data from API:', userData);

      // Handle different response structures from Payload
      const user = userData.user || userData;

      if (!user || !user.id || !user.email) {
        console.warn('No valid user data found in response');
        return null;
      }

      // Create user object only if we have valid data
      const result = {
        id: user.id,
        email: user.email,
        name: user.name || user.email || 'Usuario',
        role: user.role || 'user',
        permissions: undefined,
      };

      // Fetch permissions if needed
      if (result.role === 'user') {
        try {
          const permissionsHeaders: Record<string, string> = {
            'Content-Type': 'application/json',
          };

          if (token) {
            permissionsHeaders['Authorization'] = `JWT ${token}`;
          }

          const permissionsResponse = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/permissions?where[user][equals]=${result.id}`,
            {
              headers: permissionsHeaders,
              credentials: 'omit', // Always use 'omit' to avoid CORS issues
            }
          );

          if (permissionsResponse.ok) {
            const permissionsData = await permissionsResponse.json();
            result.permissions = permissionsData.docs[0];
          }
        } catch (error) {
          console.error('Error fetching permissions:', error);
        }
      }

      console.log('Processed user data:', result);
      return result;
    } else {
      console.warn('Failed to fetch user, status:', response.status);
    }
  } catch (error) {
    console.error('Error fetching current user:', error);
  }

  return null;
}

export async function login(email: string, password: string): Promise<{ user: AuthUser; token: string } | null> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/users/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
      credentials: 'omit', // Changed to 'omit' to avoid CORS issues
    });

    if (response.ok) {
      const data = await response.json();

      if (data.token && data.user) {
        // Store the token for future use
        setToken(data.token);

        return {
          user: {
            id: data.user.id,
            email: data.user.email,
            name: data.user.name,
            role: data.user.role,
          },
          token: data.token,
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Error during login:', error);
    return null;
  }
}

export async function logout(): Promise<void> {
  try {
    const token = getToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `JWT ${token}`;
    }

    await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_URL}/api/users/logout`, {
      method: 'POST',
      headers,
      credentials: 'omit', // Always use 'omit' to avoid CORS issues
    });

    // Remove stored token
    removeToken();
  } catch (error) {
    console.error('Error during logout:', error);
    // Still remove token even if API call fails
    removeToken();
  }
}