import React, { useCallback, useState } from "react"
import { View, Text, TouchableOpacity, ScrollView, Alert, Linking, Platform } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useFocusEffect, useNavigation } from "@react-navigation/native"
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "react-native-responsive-screen"
import { CaretLeftIcon, CaretRightIcon, PaintBrushIcon, SealCheckIcon, ClockIcon, TranslateIcon, BellIcon, EnvelopeSimpleIcon, StarIcon, TrashIcon } from "phosphor-react-native"
import { useLanguage } from "../contexts/LanguageContext"
import { useTheme } from "../contexts/ThemeContext"
import AsyncStorage from "@react-native-async-storage/async-storage"
import notifee, { AuthorizationStatus } from "@notifee/react-native"

const SettingsSection = ({ title, children }) => {
    const { theme } = useTheme()

    return (
        <View style={{ gap: Math.min(hp("1%"), 8) }}>
            <Text style={{ paddingHorizontal: Math.min(wp("2%"), 8), fontSize: Math.min(wp("3%"), 12), fontWeight: "600", color: theme.subtext }}>
                {title}
            </Text>
            {children}
        </View>
    )
}

const SettingsCard = ({ children }) => {
    const { theme } = useTheme()
    const validChildren = React.Children.toArray(children).filter(Boolean)

    return (
        <View style={{ borderRadius: Math.min(wp("4%"), 16), backgroundColor: theme.card }}>
            {validChildren.map((child, index) => (
                <React.Fragment key={index}>
                    {child}
                    {index < validChildren.length - 1 && (<View style={{ height: 1, marginHorizontal: Math.min(wp("4%"), 16), backgroundColor: theme.seperator }} />)}
                </React.Fragment>
            ))}
        </View>
    )
}

const SettingsRow = ({ icon: Icon, text, onPress, children, isDestructive = false }) => {
    const { theme } = useTheme()
    const color = isDestructive ? theme.danger : theme.text

    return (
        <TouchableOpacity onPress={onPress} style={{ minHeight: Math.min(hp("8%"), 64), padding: Math.min(wp("4%"), 16), gap: Math.min(wp("2%"), 8), flexDirection: "row", alignItems: "center" }}>
            {Icon && <Icon size={Math.min(wp("5%"), 20)} color={color} weight="bold" />}
            <Text style={{ flex: 1, fontSize: Math.min(wp("4%"), 16), color: color, fontWeight: "600" }}>
                {text}
            </Text>
            {children}
        </TouchableOpacity>
    )
}

const Settings = () => {
    const navigation = useNavigation()
    const { theme, themeID, setTheme, themes } = useTheme()
    const { language, setLanguage, t } = useLanguage()
    const [clockFontWeight, setClockFontWeight] = useState("900")
    const [notificationStatus, setNotificationStatus] = useState("granted")
    const FONT_WEIGHT_OPTIONS = ["100", "200", "300", "400", "500", "600", "700", "800", "900"]
    
    useFocusEffect(
        useCallback(() => {
            loadAppSettings()
        }, [])
    )

    const loadAppSettings = async () => {
        try {
            const savedWeight = await AsyncStorage.getItem("clockFontWeight")
            if (savedWeight !== null) setClockFontWeight(savedWeight)
            const settings = await notifee.getNotificationSettings()
            if (settings.authorizationStatus === AuthorizationStatus.AUTHORIZED) {
                setNotificationStatus("granted")
            } else {
                setNotificationStatus("denied")
            }
        } catch (error) {
            console.error(error)
        }
    }

    const saveClockFontWeight = async (value) => {
        setClockFontWeight(value)
        try {
            await AsyncStorage.setItem("clockFontWeight", value.toString())
        } catch (error) {
            console.error(error)
        }
    }

    const handleOpenNotificationSettings = () => {
        if (Platform.OS === "android") {
            notifee.openNotificationSettings()
        } else {
            Linking.openSettings()
        }
    }

    const createDeleteAlert = (title, message, onConfirm) => {
        Alert.alert(title, message, [
            { text: t("cancel"), style: "cancel" },
            { text: t("confirmDelete"), style: "destructive", onPress: onConfirm }
        ])
    }

    const handleDeleteAllTasks = () => {
        createDeleteAlert(t("clearTasksAlertTitle"), t("clearTasksAlertMessage"), async () => {
            try {
                await AsyncStorage.removeItem("tasks")
                Alert.alert(t("success"), t("tasksDeleted"))
                await notifee.cancelAllNotifications()
                navigation.goBack()
            } catch (error) {
                Alert.alert(t("error"), t("errorOnDelete"))
            }
        })
    }

    const handleDeleteAllNotes = () => {
        createDeleteAlert(t("clearNotesAlertTitle"), t("clearNotesAlertMessage"), async () => {
            try {
                await AsyncStorage.removeItem("notes")
                Alert.alert(t("success"), t("notesDeleted"))
                navigation.goBack()
            } catch (error) {
                Alert.alert(t("error"), t("errorOnDelete"))
            }
        })
    }

    const handleContact = async () => {
        const email = "altunparlarcinar@gmail.com"
        const subject = "Feedback"
        const url = `mailto:${email}?subject=${encodeURIComponent(subject)}`

        try {
            const supported = await Linking.canOpenURL(url)
            if (supported) await Linking.openURL(url)
        } catch (error) {
            Alert.alert(t("error"), t("unexpectedError"))
        }
    }

    const handleRateApp = async () => {
        const APPLE_APP_ID = "YOUR_APPLE_APP_ID_HERE"
        const ANDROID_PACKAGE_NAME = "com.cinaraprlr.viveplanner"

        const storeUrl = Platform.select({
            ios: `itms-apps://itunes.apple.com/app/id${APPLE_APP_ID}?action=write-review`,
            android: `market://details?id=${ANDROID_PACKAGE_NAME}`
        })

        if (storeUrl) {
            try {
                await Linking.openURL(storeUrl)
            } catch (error) {
                Alert.alert(t("error"), t("errorOnOpeningStore"))
            }
        } else {
            Alert.alert(t("error"), t("storeLinkNotSupported"))
        }
    }

    return (
        <SafeAreaView style={{ paddingTop: Math.min(hp("2%"), 16), backgroundColor: theme.background, flex: 1 }} edges={["top"]}>
            <ScrollView contentContainerStyle={{ paddingHorizontal: Math.min(wp("4%"), 16), paddingBottom: Math.min(hp("8%"), 64), gap: Math.min(hp("4%"), 32) }}>
                <View style={{ gap: Math.min(wp("2%"), 8), flexDirection: "row", alignItems: "center" }}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <CaretLeftIcon size={Math.min(wp("6%"), 24)} color={theme.text} weight="bold" />
                    </TouchableOpacity>
                    <Text style={{ fontSize: Math.min(wp("8%"), 32), fontWeight: "800", color: theme.text }}>
                        {t("settingsTitle")}
                    </Text>
                </View>
                <SettingsSection title={t("viewSection")}>
                    <SettingsCard>
                        <View style={{ padding: Math.min(wp("4%"), 16), gap: Math.min(hp("2%"), 16) }}>
                            <View style={{ gap: Math.min(wp("3%"), 12), flexDirection: "row", alignItems: "center" }}>
                                <PaintBrushIcon size={Math.min(wp("5%"), 20)} color={theme.text} weight="bold" />
                                <Text style={{ fontSize: Math.min(wp("4%"), 16), fontWeight: "600", color: theme.text }}>
                                    {t("appTheme")}
                                </Text>
                            </View>
                            <View style={{ gap: Math.min(hp("1%"), 8), alignItems: "center" }}>
                                <View style={{ gap: Math.min(wp("4%"), 16), flexDirection: "row" }}>
                                    {Object.keys(themes).slice(0, 4).map((key) => (
                                        <TouchableOpacity key={key} onPress={() => setTheme(key)} style={{ width: Math.min(wp("12%"), 48), height: Math.min(wp("12%"), 48), borderRadius: Math.min(wp("6%"), 24), outlineWidth: 4, outlineColor: key === themeID ? theme.seperator : "transparent", backgroundColor: themes[key].primary, alignItems: "center", justifyContent: "center" }}>
                                            {key === themeID && <SealCheckIcon size={Math.min(wp("5%"), 20)} color="#ffffff" weight="fill" />}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                                <View style={{ gap: Math.min(wp("4%"), 16), flexDirection: "row" }}>
                                     {Object.keys(themes).slice(4).map((key) => (
                                        <TouchableOpacity key={key} onPress={() => setTheme(key)} style={{ width: Math.min(wp("12%"), 48), height: Math.min(wp("12%"), 48), borderRadius: Math.min(wp("6%"), 24), outlineWidth: 4, outlineColor: key === themeID ? theme.seperator : "transparent", backgroundColor: key === "dark" ? themes[key].card : themes[key].primary, alignItems: "center", justifyContent: "center" }}>
                                            {key === themeID && <SealCheckIcon size={Math.min(wp("5%"), 20)} color="#ffffff" weight="fill" />}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        </View>
                        <View style={{ padding: Math.min(wp("4%"), 16), gap: Math.min(hp("2%"), 16) }}>
                            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                                <View style={{ gap: Math.min(wp("3%"), 12), flexDirection: "row", alignItems: "center" }}>
                                    <ClockIcon size={Math.min(wp("5%"), 20)} color={theme.text} weight="bold" />
                                    <Text style={{ fontSize: Math.min(wp("4%"), 16), fontWeight: "600", color: theme.text }}>
                                        {t("clockStyle")}
                                    </Text>
                                </View>
                                <Text style={{ fontSize: Math.min(wp("6%"), 24), fontWeight: clockFontWeight, color: theme.primary }}>
                                    09.05
                                </Text>
                            </View>
                            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                                {FONT_WEIGHT_OPTIONS.map(weight => (
                                    <TouchableOpacity key={weight} onPress={() => saveClockFontWeight(weight)} style={{ width: Math.min(wp("7%"), 28), height: Math.min(wp("7%"), 28), borderRadius: Math.min(wp("3.5%"), 14), backgroundColor: clockFontWeight === weight ? theme.primary : theme.seperator, alignItems: "center", justifyContent: "center" }}>
                                        {clockFontWeight === weight && <View style={{ width: Math.min(wp("3%"), 12), height: Math.min(wp("3%"), 12), borderRadius: Math.min(wp("1.5%"), 6), backgroundColor: theme.seperator }} />}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </SettingsCard>
                </SettingsSection>
                <SettingsSection title={t("appSection")}>
                    <SettingsCard>
                        <View style={{ padding: Math.min(wp("4%"), 16), gap: Math.min(hp("2%"), 16) }}>
                             <View style={{ gap: Math.min(wp("3%"), 12), flexDirection: "row", alignItems: "center" }}>
                                <TranslateIcon size={Math.min(wp("5%"), 20)} color={theme.text} weight="bold" />
                                <Text style={{ fontSize: Math.min(wp("4%"), 16), fontWeight: "600", color: theme.text }}>
                                    {t("language")}
                                </Text>
                            </View>
                            <View style={{ gap: Math.min(wp("2%"), 8), flexDirection: "row" }}>
                                <TouchableOpacity onPress={() => setLanguage("tr")} style={{ padding: Math.min(wp("4%"), 16), borderRadius: Math.min(wp("4%"), 16), backgroundColor: language === "tr" ? theme.primary : theme.seperator, flex: 1, alignItems: "center" }}>
                                    <Text style={{ fontSize: Math.min(wp("4%"), 16), fontWeight: "600", color: language === "tr" ? "#ffffff" : theme.text }}>
                                        Türkçe
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => setLanguage("en")} style={{ padding: Math.min(wp("4%"), 16), borderRadius: Math.min(wp("4%"), 16), backgroundColor: language === "en" ? theme.primary : theme.seperator, flex: 1, alignItems: "center" }}>
                                    <Text style={{ fontSize: Math.min(wp("4%"), 16), fontWeight: "600", color: language === "en" ? "#ffffff" : theme.text }}>
                                        English
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <SettingsRow icon={BellIcon} text={t("notifications")} onPress={handleOpenNotificationSettings}>
                            <Text style={{ fontSize: Math.min(wp("4%"), 16), fontWeight: "600", color: notificationStatus === "granted" ? theme.primary : theme.subtext }}>
                                {notificationStatus === "granted" ? t("allowed") : t("notAllowed")}
                            </Text>
                            <CaretRightIcon size={Math.min(wp("5%"), 20)} color={theme.subtext} weight="bold" />
                        </SettingsRow>
                        <SettingsRow icon={EnvelopeSimpleIcon} text={t("feedbackSupport")} onPress={handleContact}>
                            <CaretRightIcon size={Math.min(wp("5%"), 20)} color={theme.subtext} weight="bold" />
                        </SettingsRow>
                        <SettingsRow icon={StarIcon} text={t("rateApp")} onPress={handleRateApp}>
                             <CaretRightIcon size={Math.min(wp("5%"), 20)} color={theme.subtext} weight="bold" />
                        </SettingsRow>
                        <SettingsRow icon={TrashIcon} text={t("clearAllTasks")} onPress={handleDeleteAllTasks} isDestructive />
                        <SettingsRow icon={TrashIcon} text={t("clearAllNotes")} onPress={handleDeleteAllNotes} isDestructive />
                    </SettingsCard>
                </SettingsSection>
                <Text style={{ fontSize: Math.min(wp("3%"), 12), color: theme.subtext, textAlign: "center" }}>
                    {t("version")} 1.1.5
                </Text>
            </ScrollView>
        </SafeAreaView>
    )
}

export default Settings