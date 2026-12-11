import Checkbox from "./Checkbox";
import GlowInput from "./GlowInput";
import FieldError from "./FieldError";
import { useZoomAnimation } from "@/utils/zoomAnimation";
import { isValidRecurringDay } from "@/utils/recurringValidation";

import Animated from "react-native-reanimated";

import { StyleSheet, View, } from "react-native";
import { useEffect, useState } from "react";

type RecurringCheckboxProps = {
    checked:  boolean;
    onToggle: (checked: boolean) => void;
    dayOfMonth: string;
    onChangeDay: (value: string) => void;
    validationTrigger: number;
};

export default function RecurringCheckbox({ checked, onToggle, dayOfMonth, onChangeDay, validationTrigger }: RecurringCheckboxProps) {
    const dateZoomStyle = useZoomAnimation(checked)

    const [dayError, setDayError] = useState("")

    function validateDay() {
        if (!checked){
            setDayError("");
            return true;
        }

        if (!dayOfMonth) {
        setDayError("Please enter a payment date");
        return false;
        } else if (!isValidRecurringDay(checked, dayOfMonth)) {
            setDayError("Wrong. Try again.")
            return false;
        }

        setDayError("");
        return true;
    }

    useEffect(() => {
        if (validationTrigger > 0){
            validateDay();
        }
    }, [validationTrigger]);

    useEffect(() => {
        if (!checked) {
            setDayError("");
        }
    }, [checked]);


    return (
        <View style={styles.monthlyRow}>
            <View style={styles.controlsRow}>
                <Checkbox
                    label="Repeat monthly"
                    checked={checked}
                    onPress={() => onToggle(!checked)}
                />
                <Animated.View style={dateZoomStyle}>
                    <GlowInput
                        containerStyle={styles.dateInputContainer}
                        labelStyle={styles.dateLabel}
                        inputStyle={styles.dateInput}
                        label="Payment Date"
                        value={dayOfMonth}
                        onChangeText={onChangeDay}
                        keyboardType="number-pad"
                        maxLength={2}
                        placeholder="1"
                        onBlur={validateDay}
                    />
                </Animated.View>
            </View>
            <FieldError message={dayError} style={styles.error}/>
        </View>
    )
};

const styles =StyleSheet.create ({
    monthlyRow: {
        width: "50%",
    },
    controlsRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    dateInputContainer: {
        flexDirection: "row",
        alignItems: "center",
        width: "auto",
    },
    dateLabel: {
        fontSize: 17,
        flexShrink: 0,
        alignSelf: "center",
    },
    dateInput: {
        width: 70,
        textAlign: "center",
    },
    error: {
        alignSelf: "flex-end",
    },
});