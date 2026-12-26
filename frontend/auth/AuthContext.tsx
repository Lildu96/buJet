import { Platform } from "react-native";
import { createContext, useState, useEffect, ReactNode, useContext } from "react";
import { TokenResponse } from "expo-auth-session";

import { saveSession, clearSession, subscribeToSessionCleared } from "./sessionStorage";
import { getValidAccessToken, endSession } from "./refreshSession";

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
        await endSession()
        setAccessToken(null)
    }

    useEffect(() => {
        async function restoreSession() {
            try {
                if (Platform.OS !== "android") {
                    return;
                }
                const token = await getValidAccessToken();
                setAccessToken(token);
            } catch {
                setAccessToken(null)
            } finally {
                setIsLoading(false)
            }
        }
        restoreSession();
    }, []);

    const contextValue:AuthContextValue = {
        accessToken,
        isLoading,
        completeSignIn,
        signOut,
    }

    useEffect(() => {
        const unsubscribe = subscribeToSessionCleared(() => {
            setAccessToken(null);
        });

        return unsubscribe;
    }, []);

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used with AuthProvider")
    }
    return context;
}