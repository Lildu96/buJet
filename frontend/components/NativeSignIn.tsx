import { StyleSheet, View } from "react-native";

import AppText from "./AppText"
import MainButton from "./MainButton"
import { useNativeAuth } from "@/auth/useNativeAuth";
import { useAuth } from "@/auth/AuthContext";

export default function NativeSignIn() {
    const { completeSignIn } = useAuth();
    const { signIn, request } = useNativeAuth();

    async function handleSignIn() {
        const tokens = await signIn();

        if (tokens) {
            await completeSignIn(tokens);
        }
    }

    return (
        <MainButton title="Sign In" onPress={handleSignIn}/>
    )
};