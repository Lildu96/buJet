import { StyleSheet, useWindowDimensions, View, Platform, ActivityIndicator } from "react-native";
import { useLayoutEffect, useState } from "react";
import Animated from "react-native-reanimated";
import { useFocusEffect } from "expo-router";

import AppText from '@/components/AppText';
import MainButton from "@/components/MainButton";
import Notification from "@/components/Notification";
import NativeSignIn from "@/components/NativeSignIn";

import { resetData } from "@/api/budget_api";
import { usePageTransition } from "@/utils/pageAnimations";
import { useAuth } from "@/auth/AuthContext";

export default function Index() {
  const { accessToken, isLoading } = useAuth();
  const {slideAnimatedStyle, slideToPage, slideInFromLeft } = usePageTransition();

  useFocusEffect(slideInFromLeft);

  //notifation
  const [message, setMessage] = useState("");
  const [notificationType, setNotificiationType] = useState<"success" | "error">("success");

  const showDevTools = __DEV__ && Platform.OS === "web";
  const handleResetData = async () => {
    try {
      await resetData();
  
      setNotificiationType("success");
      setMessage("Budget data reset successfully");
    } catch (error) {
      setNotificiationType("error");
      setMessage("Failed to reset budget data")
    }

    setTimeout(() => {
      setMessage("");
    }, 2000);
  };

  if (Platform.OS === "android") {
    if(isLoading) {
      return <ActivityIndicator/>;
    } else if(!accessToken){
      return <NativeSignIn/>;
    }
  }

  return (
    <View style={styles.screen}>
        <Notification message={message} type={notificationType}/>

        <View style={styles.header}>
          <Animated.View style={slideAnimatedStyle}>
            <AppText style={styles.title}>BuJet</AppText>
          </Animated.View>
        </View>

        <View style={styles.main}>
          <Animated.View style={[styles.buttonContainer, slideAnimatedStyle]}>
            <MainButton title="Add Income" onPress={() => slideToPage("/income")}/>
            <MainButton title="Add Expense" onPress={() => slideToPage("/add-expense")}/>
            <MainButton title="Overview" onPress={() => slideToPage("/overview")}/>
            {showDevTools && (
              <MainButton title="Reset Data (Dev)" onPress={handleResetData}/>
            )}
          </Animated.View>
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#292a36",
  },
  header: {
    backgroundColor: "#21222c",
    padding: 50,
    alignItems: "center",
  },
  title: {
    fontSize: 50,
  },
  main: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContainer: {
    backgroundColor: "rgb(33, 34, 44)",
    width: "75%",
    height: "75%",
    borderRadius: 50,
    justifyContent: "space-evenly",
    alignItems: "center",
  },
  button: {
    // height: "12%",
  },
});
