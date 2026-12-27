import { View, StyleSheet, Platform } from "react-native";
import Animated from "react-native-reanimated";

import AppText from "./AppText";
import HomeButton from "./HomeButton";
import { ComponentProps } from "react";

type PageHeaderProps = {
    title: string;
    animatedStyle: ComponentProps<typeof Animated.View>["style"];
    onHomePress?: () => void;
}

export default function PageHeader({ title, animatedStyle, onHomePress }: PageHeaderProps) {
    const renderHomeButton = () => {
        if (!onHomePress) {
            return null;
        }
        return <HomeButton onPress={onHomePress}/>
    }
    return(
        <View style={styles.header}>
            <Animated.View style={[animatedStyle, styles.headerContent]}>
                {renderHomeButton()}
            <AppText style={styles.title}>{title}</AppText>
            </Animated.View>
        </View>
    )
}

const platformHeaderStyles = Platform.select({
    web: {
        padding: 50,
    },
    default: {
        paddingVertical: 50,
        paddingHorizontal: 20,
    }
})

const styles = StyleSheet.create({
    headerContent: {
        justifyContent: "center",
    },
    header: {
        backgroundColor: "#21222c",
        ...platformHeaderStyles,
    },
    title: {
        fontSize: 50,
    },
});