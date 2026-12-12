import { View, Text } from "react-native"
import { widthPercentageToDP as wp } from "react-native-responsive-screen"
import { useTheme } from "../contexts/ThemeContext"

const DigitalClock = ({ currentDate, clockFontWeight, locale }) => {
    const { theme } = useTheme()

    return (
        <View style={{ alignItems: "center" }}>
            <Text style={{ fontSize: Math.min(wp("20%"), 80), fontWeight: clockFontWeight, color: theme.primary }}>
                {currentDate.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}
            </Text>
        </View>
    )
}

export default DigitalClock