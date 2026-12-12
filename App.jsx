import React, { useState, useEffect, useRef } from "react"
import { View, Text, Image, StatusBar, Animated, StyleSheet } from "react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { NavigationContainer } from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "react-native-responsive-screen"
import { LanguageProvider } from "./contexts/LanguageContext"
import { ThemeProvider, useTheme } from "./contexts/ThemeContext"
import Home from "./screens/Home"
import Settings from "./screens/Settings"

const Stack = createNativeStackNavigator()

const ThemedStatusBar = () => {
    const { theme, themeID } = useTheme()
    const isDarkTheme = themeID === "dark"
    const barStyle = isDarkTheme ? "light-content" : "dark-content"
    return <StatusBar barStyle={barStyle} backgroundColor={theme.background} translucent />
}

const SplashScreen = () => {
    return (
        <View style={{ backgroundColor: "#ffffff", flex: 1, alignItems: "center", justifyContent: "center" }}>
            <Image source={require("./assets/images/icon.png")} style={{ width: Math.min(wp("40%"), 160), height: Math.min(wp("40%"), 160) }} resizeMode="contain" />
            <Text style={{ position: "absolute", bottom: hp("8%"), fontSize: Math.min(wp("4%"), 16), color: "#64748b", textAlign: "center" }}>
                v1.1.5
            </Text>
        </View>
    )
}

function App() {
    const [isSplashRemoved, setIsSplashRemoved] = useState(false)
    const fadeAnim = useRef(new Animated.Value(1)).current

    useEffect(() => {
        const timer = setTimeout(() => {
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 1000,
                useNativeDriver: true
            }).start(() => {
                setIsSplashRemoved(true)
            })
        }, 3000)

        return () => clearTimeout(timer)
    }, [])

    return (
        <View style={{ flex: 1 }}>
            <SafeAreaProvider>
                <LanguageProvider>
                    <ThemeProvider>
                        <ThemedStatusBar />
                        <NavigationContainer>
                            <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false, animation: "ios_from_right" }}>
                                <Stack.Screen name="Home" component={Home} />
                                <Stack.Screen name="Settings" component={Settings} />
                            </Stack.Navigator>
                        </NavigationContainer>
                    </ThemeProvider>
                </LanguageProvider>
            </SafeAreaProvider>
            {!isSplashRemoved && (
                <Animated.View style={[StyleSheet.absoluteFill, { opacity: fadeAnim, zIndex: 999 }]} pointerEvents="none">
                    <SplashScreen />
                </Animated.View>
            )}
        </View>
    )
}

export default App