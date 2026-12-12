import { useEffect, useRef, useMemo } from "react"
import { View, Text, TouchableOpacity, SectionList, Animated } from "react-native"
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "react-native-responsive-screen"
import { CheckCircleIcon, SealCheckIcon, DotsThreeIcon } from "phosphor-react-native"
import { useLanguage } from "../contexts/LanguageContext"
import { useTheme } from "../contexts/ThemeContext"

const TaskList = ({ tasksForSelectedDay, onToggleTask, onEditTask, onClearCompleted, taskColors, locale }) => {
    const { theme } = useTheme()
    const { t } = useLanguage()

    const completedTasks = tasksForSelectedDay.filter(task => task.done)
    const progress = tasksForSelectedDay.length > 0 ? (completedTasks.length / tasksForSelectedDay.length) * 100 : 0
    const progressAnim = useRef(new Animated.Value(0)).current

    useEffect(() => {
        Animated.timing(progressAnim, { toValue: progress, duration: 500, useNativeDriver: false }).start()
    }, [progress])

    const widthInterpolated = progressAnim.interpolate({ inputRange: [0, 100], outputRange: ["0%", "100%"] })

    const groupedTasks = useMemo(() => {
        if (!tasksForSelectedDay || tasksForSelectedDay.length === 0) return []
        const sortedTasks = [...tasksForSelectedDay].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
        const tasksByHour = sortedTasks.reduce((acc, task) => {
            const hour = new Date(task.timestamp).getHours().toString().padStart(2, "0")
            if (!acc[hour]) acc[hour] = []
            acc[hour].push(task)
            return acc
        }, {})
        return Object.keys(tasksByHour).sort().map(hour => ({ title: `${hour}:00`, data: tasksByHour[hour] }))
    }, [tasksForSelectedDay])

    if (tasksForSelectedDay.length === 0) {
        return (
            <View style={{ paddingHorizontal: Math.min(wp("4%"), 16), gap: Math.min(hp("1%"), 8), alignItems: "center", justifyContent: "center" }}>
                <CheckCircleIcon size={Math.min(wp("12%"), 48)} color={theme.seperator} weight="light" />
                <View style={{ gap: Math.min(hp("0.5%"), 4), alignItems: "center" }}>
                    <Text style={{ fontSize: Math.min(wp("4.5%"), 18), fontWeight: "600", color: theme.subtext, textAlign: "center" }}>
                        {t("emptyStateTitle")}
                    </Text>
                    <Text style={{ fontSize: Math.min(wp("3.5%"), 14), color: theme.subtext, textAlign: "center" }}>
                        {t("emptyStateSubtitle")}
                    </Text>
                </View>
            </View>
        )
    }

    return (
        <View style={{ gap: Math.min(hp("2%"), 16), flex: 1 }}>
            <View style={{ gap: Math.min(hp("1%"), 8) }}>
                <View style={{ height: Math.min(hp("0.8%"), 6.4), marginHorizontal: Math.min(wp("4%"), 16), borderRadius: Math.min(wp("1%"), 4), backgroundColor: theme.seperator, overflow: "hidden" }}>
                    <Animated.View style={{ width: widthInterpolated, height: "100%", borderRadius: Math.min(wp("1%"), 4), backgroundColor: theme.success }} />
                </View>
                {completedTasks.length > 0 && (
                    <TouchableOpacity onPress={onClearCompleted} style={{ marginRight: Math.min(wp("4%"), 16), alignSelf: "flex-end" }}>
                        <Text style={{ fontSize: Math.min(wp("3.5%"), 14), fontWeight: "600", color: theme.danger }}>
                            {t("clearCompleted")}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
            <SectionList
                sections={groupedTasks}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ gap: Math.min(hp("1%"), 8), paddingBottom: Math.min(hp("4%"), 32) }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <View style={{ paddingHorizontal: Math.min(wp("4%"), 16) }}>
                        <TouchableOpacity onPress={() => onToggleTask(item.id)} style={{ padding: Math.min(wp("4%"), 16), borderRadius: Math.min(wp("4%"), 16), backgroundColor: theme.card, shadowColor: "#000000", shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 4 }, elevation: 4, gap: Math.min(wp("4%"), 16), flexDirection: "row", alignItems: "center" }}>
                            <View style={{ width: Math.min(wp("4%"), 16), height: Math.min(wp("4%"), 16), borderRadius: Math.min(wp("1%"), 4), backgroundColor: taskColors[item.color] || theme.card, borderWidth: 2, borderColor: theme.seperator }} />
                            <View style={{ gap: 2, flex: 1 }}>
                                <Text style={{ fontSize: Math.min(wp("3%"), 12), fontWeight: "500", color: theme.subtext }}>
                                    {new Date(item.timestamp).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}
                                </Text>
                                <Text numberOfLines={1} style={{ fontSize: Math.min(wp("4%"), 16), fontWeight: "600", color: item.done ? theme.subtext : theme.text, textDecorationLine: item.done ? "line-through" : "none" }}>
                                    {item.title}
                                </Text>
                            </View>
                            <View style={{ gap: Math.min(wp("1%"), 4), flexDirection: "row", alignItems: "center" }}>
                                {item.done && <SealCheckIcon size={Math.min(wp("5%"), 20)} color={theme.success} weight="fill" />}
                                <TouchableOpacity onPress={(e) => { e.stopPropagation(), onEditTask(item) }} style={{ padding: Math.min(wp("2%"), 8) }}>
                                    <DotsThreeIcon size={Math.min(wp("6%"), 24)} color={theme.subtext} weight="bold" />
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    </View>
                )}
                renderSectionHeader={({ section: { title } }) => (
                    <Text style={{ paddingHorizontal: Math.min(wp("4%"), 16), fontSize: Math.min(wp("3.5%"), 14), fontWeight: "800", color: theme.primary, backgroundColor: theme.background }}>
                        {title}
                    </Text>
                )}
            />
        </View>
    )
}

export default TaskList