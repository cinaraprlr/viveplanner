import { View, Text, TouchableOpacity } from "react-native"
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "react-native-responsive-screen"
import { CalendarHeartIcon, CaretRightIcon } from "phosphor-react-native"
import { useLanguage } from "../contexts/LanguageContext"
import { useTheme } from "../contexts/ThemeContext"
import LinearGradient from "react-native-linear-gradient"

const NotesCard = ({ onPress, headerText }) => {
    const { theme } = useTheme()
    const { t } = useLanguage()

    return (
        <TouchableOpacity onPress={onPress} style={{ borderRadius: Math.min(wp("4%"), 16), overflow: "hidden", shadowColor: "#000000", shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 4 } }}>
            <LinearGradient colors={[theme.primary + "20", theme.primary + "60"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: "relative",  borderRadius: Math.min(wp("4%"), 16) }}>
                <CalendarHeartIcon size={Math.min(wp("30%"), 120)} color={theme.background + "80"} style={{ position: "absolute", top: -Math.min(wp("4%"), 16), right: Math.min(wp("8%"), 32), transform: [{ rotate: "-15deg" }] }} />
                <View style={{ padding: Math.min(wp("4%"), 16), gap: Math.min(hp("0.5%"), 4) }}>
                    <Text style={{ fontSize: Math.min(wp("5%"), 20), fontWeight: "600", color: theme.text }}>
                        {headerText}
                    </Text>
                    <View style={{ gap: Math.min(wp("1%"), 4), flexDirection: "row", alignItems: "center" }}>
                        <Text style={{ fontSize: Math.min(wp("4%"), 16), color: theme.subtext }}>
                            {t("takeALook")}
                        </Text>
                        <CaretRightIcon size={Math.min(wp("4%"), 16)} color={theme.subtext} />
                    </View>
                </View>
            </LinearGradient>
        </TouchableOpacity>
    )
}

export default NotesCard