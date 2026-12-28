import { useLayoutEffect, useEffect, useState } from "react";
import { StyleSheet, View, Platform, FlatList } from "react-native";
import Animated from "react-native-reanimated";

import API_URL from "@/api/budget_api"
import AppText from '@/components/AppText';
import HomeButton from '@/components/HomeButton';
import MainButton from "@/components/MainButton";
import PageHeader from "@/components/PageHeader";
import { usePageTransition } from "@/utils/pageAnimations";
import { useZoomAnimation } from "@/utils/zoomAnimation";
import { apiFetch } from "@/api/budget_api";

type RecentTransaction = {
  transaction_id: number
  date: string
  description: string | null
  transaction_type: "income" | "expense"
  amount: number
}

type AccountSummary = {
  income: number
  expense: number
  remaining: number
  formatted_transactions: RecentTransaction[]
}

type OverviewData = {
  accounts: Record<string, AccountSummary>
}

export default function Overview() {

  const [overview, setOverview] = useState<OverviewData | null>(null);

  const [overviewError, setOverviewError] = useState<string | null >(null);

  // Page default states
  const [selectedType, setSelectedType] = useState("expense");
  const [selectedAccount, setSelectedAccount] = useState< string | null >(null);

  // Expense/Income button animation
  const isExpenseActive = selectedType === "expense"
  const expenseZoomStyle = useZoomAnimation(isExpenseActive)

  function showAccount(accountName:string) {
    setSelectedAccount(accountName)
  }

  function getSelectedTransactions(): RecentTransaction[] {
    if (!overview || !selectedAccount) {
      return [];
    }

    const account = overview.accounts[selectedAccount];

    if (!account) {
      return [];
    }

    function matchesSelectedType(transaction: RecentTransaction) {
      return transaction.transaction_type === selectedType;
    }

    return account.formatted_transactions.filter(matchesSelectedType);
  }

  function formatTransactionDate(date: string) {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function renderTransaction(row: { item: RecentTransaction }) {
    const formattedDate = formatTransactionDate(row.item.date);
    const formattedAmount = row.item.amount.toFixed(2);

    return(
      <View style={styles.transactionRow}>
        <View style={styles.transactionDetails}>
          <AppText>{row.item.description}</AppText>
          <AppText style={styles.transactionMeta}>{formattedDate}</AppText>
        </View>

        <View style={styles.transactionValues}>
          <AppText style={styles.transactionAmount}>£{formattedAmount}</AppText>
          <AppText style={styles.transactionMeta}>{row.item.transaction_type}</AppText> 
        </View>
      </View>
    );
  }

  function getTransactionKey(transaction: RecentTransaction) {
    return String(transaction.transaction_id);
  }

  // Load backend
  async function loadOverview() {
    try{
      const response = await apiFetch("/overview");
  
      if (!response.ok) {
        setOverviewError("Unable to load balances")
        return;
      }
      const data = await response.json();
  
      setOverview(data);
    } catch {
      setOverviewError("Unable to connect to BuJet")
    }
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

  function ExpenseButtons() {
    if (overviewError) {
      return <AppText>{overviewError}</AppText>
    } 
    if (!overview) {
      return null;
    }

    const accounts = Object.entries(overview.accounts);

    function renderAccountButton([accountName, accountSummary]: [string, AccountSummary ]) {
      const subtitle = `£${accountSummary.remaining}`;

      function handlePress(){
        showAccount(accountName);
      }

      return (
        <MainButton wrapperStyle={styles.accountButtonWrapper} textStyle={styles.accountButtonText} key={accountName} title={accountName} subtitle={subtitle} onPress={handlePress}/>
      )

    }

    const accountButtons = accounts.map(renderAccountButton);

    return(
      <Animated.View style={[ styles.expenseButtons ]}>
        {accountButtons}
      </Animated.View>  
    )
  };
  
  const selectedTransactions = getSelectedTransactions();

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
                <FlatList
                  style={styles.transactionList}
                  data={selectedTransactions}
                  renderItem={renderTransaction}
                  keyExtractor={getTransactionKey}
                />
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
    textTransform: "capitalize"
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
  },
  transactionList: {
    width: "100%"
  },
  transactionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#292a36",
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  transactionDetails: {
    flex: 1,
    alignItems: "flex-start",
  },
  transactionValues: {
    alignItems: "flex-end",
  },
  transactionMeta: {
    fontSize: 12,
    color: "#9fa5be",
    textTransform: "capitalize",
  },
  transactionAmount: {
    fontSize: 16,
    color: "#ef82bc"
  }
});
