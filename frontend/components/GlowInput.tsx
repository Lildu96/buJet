import { StyleSheet, StyleProp, ViewStyle, TextStyle, TextInput, TextInputProps, View } from "react-native";
import AppText from "./AppText"
import Animated, {useAnimatedStyle, useSharedValue, withTiming} from "react-native-reanimated"

type GlowInputProps = TextInputProps & {
    label: string;
    containerStyle?: StyleProp<ViewStyle>;
    labelStyle?: StyleProp<TextStyle>;
    inputStyle?: StyleProp<TextStyle>;
};

export default function GlowInput({ label, containerStyle, labelStyle, inputStyle, onBlur, ...textInputProps }: GlowInputProps) {
    const glow = useSharedValue(0);

    const animatedStyle = useAnimatedStyle(() => ({
        boxShadow: `0 0 ${glow.value * 20}px #9d91ef`,
        shadowColor: "#9d91ef",
        elevation: glow.value * 20,
    }));

    return (
        <View style={[styles.inputContainer, containerStyle]}>
            <AppText style={[styles.label, labelStyle]}>{label}</AppText>
            <Animated.View style={[styles.inputGlow, animatedStyle]}>
                <TextInput
                    style={[styles.input, inputStyle]}
                    placeholderTextColor={"#6672a2"}
                    {...textInputProps}
                    autoCapitalize="words"
                    onFocus={() => {
                        glow.value = withTiming(1, {duration: 150,});
                    }}
                    onBlur={(event) => {
                        glow.value = withTiming(0, {duration: 200,});
                        onBlur?.(event);
                    }}
                />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    inputContainer: {
        width: "50%",
        gap: 20,
    },
    inputGlow:{
        borderRadius: 20,
        elevation: 20,
    },
    label: {
        fontSize: 30,
        alignSelf: "flex-start",
    },
    input: {
        outlineStyle: "none" as any,
        backgroundColor: "rgba(157, 145, 239, 0.2)",
        borderRadius: 20,
        borderWidth: 2,
        borderColor: "#9d91ef",
        padding: 20,
        fontFamily: "Geom_600SemiBold",
        color: "#6672a2",
        fontSize: 17,
    },
});