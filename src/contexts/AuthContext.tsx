import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authAPI, EMAIL_UNVERIFIED_EVENT, SESSION_EXPIRED_EVENT, tokenStorage, User, verificationAPI } from '../pages/lib/api';

type AuthContextType = {
  user: (User & { _id?: string }) | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  /** Creates the account and emails an OTP. Does not sign in: call verifyEmail next. */
  signUp: (name: string, email: string, password: string) => Promise<{ email: string }>;
  /** Verifies the emailed OTP and signs the user in. */
  verifyEmail: (email: string, otp: string) => Promise<User>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<(User & { _id?: string }) | null>(null);
  const [loading, setLoading] = useState(true);

  const normalizeUser = (rawUser: unknown): User & { _id?: string } => {
    const record = (rawUser && typeof rawUser === 'object') ? (rawUser as Record<string, unknown>) : {};
    const id =
      typeof record.id === 'string'
        ? record.id
        : typeof record._id === 'string'
          ? record._id
          : typeof record.userId === 'string'
            ? record.userId
            : typeof record.user_id === 'string'
              ? record.user_id
              : '';
    return { ...(record as User), id } as User & { _id?: string };
  };

  useEffect(() => {
    const cachedUser = localStorage.getItem('authUser');
    if (cachedUser) {
      try {
        setUser(normalizeUser(JSON.parse(cachedUser)));
      } catch {
        localStorage.removeItem('authUser');
      }
    }
    setLoading(false);

    // The API layer couldn't refresh the session (expired or revoked): show signed out.
    const handleSessionExpired = () => {
      localStorage.removeItem('authUser');
      setUser(null);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);

    // Signed in with an unverified email (sessions from before verification was enforced):
    // sign out locally and send the user to verify their email.
    const handleEmailUnverified = (event: Event) => {
      const email = (event as CustomEvent<{ email?: string }>).detail?.email;
      if (email) sessionStorage.setItem('pendingEmail', email);
      tokenStorage.clear();
      localStorage.removeItem('authUser');
      setUser(null);
      if (window.location.pathname !== '/verify-email') {
        window.location.assign('/verify-email');
      }
    };
    window.addEventListener(EMAIL_UNVERIFIED_EVENT, handleEmailUnverified);

    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
      window.removeEventListener(EMAIL_UNVERIFIED_EVENT, handleEmailUnverified);
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const response = await authAPI.signIn(email, password);
    const token = response.accessToken || response.access_token || response.token;
    tokenStorage.setTokens(token, response.refreshToken);
    const normalized = normalizeUser(response.user || response);
    setUser(normalized);
    localStorage.setItem('authUser', JSON.stringify(normalized));
    return normalized;
  };

  const signUp = async (name: string, email: string, password: string) => {
    const response = await authAPI.signUp(email, password, name);
    return { email: response.email || email };
  };

  const verifyEmail = async (email: string, otp: string) => {
    const response = await verificationAPI.verifyEmail(email, otp);
    const token = response.accessToken || response.access_token || response.token;
    tokenStorage.setTokens(token, response.refreshToken);
    const normalized = normalizeUser(response.user || response);
    setUser(normalized);
    localStorage.setItem('authUser', JSON.stringify(normalized));
    return normalized;
  };

  const signOut = async () => {
    try {
      await authAPI.signOut();
    } catch {
      // Sign out locally even if the server call fails (e.g. offline or already expired).
    } finally {
      tokenStorage.clear();
      localStorage.removeItem('authUser');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, verifyEmail, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
