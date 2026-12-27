import { useLayoutEffect, useEffect, useState } from "react";
import { StyleSheet, View, Platform, } from "react-native";
import Animated from "react-native-reanimated";

import API_URL from "@/api/budget_api"
import AppText from '@/components/AppText';
import HomeButton from '@/components/HomeButton';
import MainButton from "@/components/MainButton";
import PageHeader from "@/components/PageHeader";
import { usePageTransition } from "@/utils/pageAnimations";
import { useZoomAnimation } from "@/utils/zoomAnimation";
import { apiFetch } from "@/api/budget_api";

export default function Overview() {

  const [overview, setOverview] = useState({
    budgetRemaining: 0,
    personalRemaining: 0,
    jetRemaining: 0,
  })

  // Page default states
  const [selectedType, setSelectedType] = useState("expense");
  const [selectedAccount, setSelectedAccount] = useState< "budget" | "personal" | "jet" | null >(null);

  // Expense/Income button animation
  const isExpenseActive = selectedType === "expense"
  const expenseZoomStyle = useZoomAnimation(isExpenseActive)

  // Load backend
  async function loadOverview() {
    const response = await apiFetch("/overview");

    if (response.status === 401) {
      return;
    }
    const data = await response.json();

    setOverview({ 
      budgetRemaining: data.accounts.budget.remaining,
      personalRemaining: data.accounts.personal.remaining,
      jetRemaining: data.accounts.jet.remaining 
    });
  }

  useEffect(() => {
    loadOverview();
  }, []);

  // Page load transition
  const {slideAnimatedStyle, slideInFromRight, slideHome } = usePageTransition();
  
  useLayoutEffect(() => {
    slideInFromRight();
  }, []);

  //Buttons and functionality
  function showExpenses() {
    setSelectedType("expense");
  }

  function showIncome() {
    setSelectedType("income");
  }

  function showBudget() {
    setSelectedAccount("budget");
  }

  function showPersonal() {
    setSelectedAccount("personal");
  }

  function showJet() {
    setSelectedAccount("jet");
  } 

  function ExpenseButtons() {
    const buttonSubtitles = {
      budget: `£${overview.budgetRemaining}`,
      personal: `£${overview.personalRemaining}`,
      jet: `£${overview.jetRemaining}`,
    };

    return (
    <Animated.View style={[ styles.expenseButtons, expenseZoomStyle ]}>
      <MainButton wrapperStyle={styles.accountButtonWrapper} textStyle={styles.accountButtonText} title="Budget" subtitle={buttonSubtitles.budget} onPress={showBudget}/>
      <MainButton wrapperStyle={styles.accountButtonWrapper} textStyle={styles.accountButtonText} title="Personal" subtitle={buttonSubtitles.personal} onPress={showPersonal}/>
      <MainButton wrapperStyle={styles.accountButtonWrapper} textStyle={styles.accountButtonText} title="Jet" subtitle={buttonSubtitles.jet} onPress={showJet}/>
    </Animated.View>
    )
  };
  
  return (
      <View style={styles.screen}>
          <PageHeader title="Overview" animatedStyle={slideAnimatedStyle} onHomePress={slideHome}/>

          <Animated.View style={[styles.typeSelector, slideAnimatedStyle]}>
              <MainButton wrapperStyle={styles.buttonWrapper} buttonStyle={styles.button} title="Income" onPress={showIncome}/>
              <MainButton wrapperStyle={styles.buttonWrapper} buttonStyle={styles.button} title="Expenses" onPress={showExpenses}/>
          </Animated.View>

          <View style={styles.main}>
              <Animated.View style={[styles.dataContainer, slideAnimatedStyle]}>
                <ExpenseButtons/>
              </Animated.View>
          </View>
      </View>
  );
}

const platformdataContainer = Platform.select({
    web: {
        padding: 50,
    },
    default: {
        padding: 15,
    }
})

const accountButtonFontSize = Platform.select({
    web: 30,
    default: 15,
});

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#292a36",
  },
  title: {
    fontSize: 50,
  },
  typeSelector: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignSelf: "center",
    width: "90%",
    paddingVertical: 30,
  },
  buttonWrapper: {
    width: "40%",
  },
  accountButtonWrapper: {
    flex: 1,
  },
  accountButtonText: {
    fontSize: accountButtonFontSize,
  },
  button: {
    backgroundColor: "#21222c",
  },
  main: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 30,
  },
  dataContainer: {
    flex: 1,
    backgroundColor: "#21222c",
    ...platformdataContainer,
    alignItems: "center",
    width: "80%",
    borderRadius: 50,
  },
  expenseButtons: {
    flexDirection: "row",
    width: "90%",
    alignSelf: "center",
    gap: 20,
    marginBottom: 30,
  }
});
