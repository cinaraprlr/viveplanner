import { View, Text, TouchableOpacity, Image } from "react-native"
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "react-native-responsive-screen"
import { GearIcon } from "phosphor-react-native"
import { useTheme } from "../contexts/ThemeContext"

const Header = ({ onSettingsPress, greeting, todayString }) => {
    const { theme } = useTheme()

    return (
        <View style={{ paddingHorizontal: Math.min(wp("4%"), 16), flexDirection: "row", justifyContent: "space-between" }}>
            <View style={{ gap: Math.min(hp("0.5%"), 4) }}>
                <View style={{ gap: Math.min(wp("2%"), 8), flexDirection: "row", alignItems: "center" }}>
                    <Image source={require("../assets/images/icon.png")} style={{ width: Math.min(wp("12%"), 48), height: Math.min(wp("12%"), 48) }} />
                    <Text style={{ fontSize: Math.min(wp("8%"), 32), fontWeight: "800", color: theme.text }}>
                        {greeting}
                    </Text>
                </View>
                <Text style={{ fontSize: Math.min(wp("4%"), 16), color: theme.subtext }}>
                    {todayString}
                </Text>
            </View>
            <TouchableOpacity onPress={onSettingsPress}>
                <GearIcon size={Math.min(wp("8%"), 32)} color={theme.subtext} />
            </TouchableOpacity>
        </View>
    )
}

export default Header