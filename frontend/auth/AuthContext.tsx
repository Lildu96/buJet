import { createContext, useState, useEffect, ReactNode } from "react";
import { TokenResponse } from "expo-auth-session";

import { saveSession, loadSession, clearSession } from "./sessionStorage";

type AuthContextValue = {
    accessToken: string | null;
    isLoading: boolean;
    completeSignIn: (tokens: TokenResponse) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    async function completeSignIn(tokens:TokenResponse) {
        await saveSession(tokens)
        setAccessToken(tokens.accessToken)
    }

    async function signOut() {
        await clearSession()
        setAccessToken(null)
    }

    
    useEffect(() => {
        async function restoreSession() {
            try {
                const session = await loadSession();
                const now = Math.floor(Date.now() / 1000);
                const expiresAt = Number(session.expiresAt);
    
                if(session.accessToken && expiresAt > now) {
                    setAccessToken(session.accessToken)
                }
            } catch {
                setAccessToken(null)
            } finally {
                setIsLoading(false)
            }
        }
    restoreSession();
}, []);
}