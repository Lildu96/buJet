import { StyleSheet, View } from "react-native";

import AppText from "./AppText"
import MainButton from "./MainButton"
import { useNativeAuth } from "@/auth/useNativeAuth";

export default function NativeSignIn() {
    const { signIn, request } = useNativeAuth();

    async function handleSignIn() {
        const tokens = await signIn();

        if (tokens) {
            console.log("Sign in Successful");
        }
    }

    return (
        <View>
            <AppText>BuJet</AppText>
            <MainButton title="Sign In" onPress={handleSignIn}/>
        </View>
    )
};