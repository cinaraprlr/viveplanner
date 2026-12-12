import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { View, Text, TouchableOpacity, Alert, Platform } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useFocusEffect, useNavigation } from "@react-navigation/native"
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "react-native-responsive-screen"
import { PlusCircleIcon } from "phosphor-react-native"
import { useLanguage } from "../contexts/LanguageContext"
import { useTheme } from "../contexts/ThemeContext"
import AsyncStorage from "@react-native-async-storage/async-storage"
import NotificationService from "../utils/notifications"
import CalendarStrip from "../components/CalendarStrip"
import DigitalClock from "../components/DigitalClock"
import Header from "../components/Header"
import NotesCard from "../components/NotesCard"
import TaskList from "../components/TaskList"
import CreateTaskModal from "../components/modals/CreateTaskModal"
import EditTaskModal from "../components/modals/EditTaskModal"
import NotesModal from "../components/modals/NotesModal"

const Home = () => {
    const navigation = useNavigation()
    const { theme } = useTheme()
    const { t, suggestions, locale } = useLanguage()
    const [tasks, setTasks] = useState({})
    const [notes, setNotes] = useState({})
    const [selectedTask, setSelectedTask] = useState(null)
    const [currentDate, setCurrentDate] = useState(new Date())
    const [selectedDate, setSelectedDate] = useState(new Date())
    const [createModalVisible, setCreateModalVisible] = useState(false)
    const [editModalVisible, setEditModalVisible] = useState(false)
    const [notesModalVisible, setNotesModalVisible] = useState(false)
    const [clockFontWeight, setClockFontWeight] = useState("900")
    
    const formatMonthYear = useCallback((date) => { return date.toLocaleDateString(locale, { month: "long", year: "numeric" }).toUpperCase() }, [locale])
    const [currentVisibleMonthYear, setCurrentVisibleMonthYear] = useState(() => formatMonthYear(new Date()))
    const calendarListRef = useRef(null)

    const TASK_COLORS = useMemo(() => ({
        default: theme.card,
        green: "#9be564",
        yellow: "#ffe066",
        red: "#f66d6d"
    }), [theme])

    const weekDays = useMemo(() => {
        const dates = []
        const today = new Date()
        for (let i = -365; i <= 365; i++) {
            const d = new Date(today)
            d.setDate(today.getDate() + i)
            dates.push(d)
        }
        return dates
    }, [])

    const formatDate = (date) => {
        const d = new Date(date)
        let month = "" + (d.getMonth() + 1)
        let day = "" + d.getDate()
        const year = d.getFullYear()

        if (month.length < 2) month = "0" + month
        if (day.length < 2) day = "0" + day

        return [year, month, day].join("-")
    }

    const todayIndex = useMemo(() => weekDays.findIndex(d => formatDate(d) === formatDate(new Date())), [weekDays])

    useEffect(() => {
        NotificationService.requestPermission()
        const interval = setInterval(() => setCurrentDate(new Date()), 1000)
        return () => clearInterval(interval)
    }, [])

    const scrollToToday = useCallback(() => {
        if (calendarListRef.current && todayIndex >= 0) {
            calendarListRef.current.scrollToIndex({ index: todayIndex, animated: true, viewPosition: 0.5, viewOffset: -Math.min(wp("7.5%"), 30) })
        }
    }, [todayIndex])

    useEffect(() => {
        const timer = setTimeout(scrollToToday, 200)
        return () => clearTimeout(timer)
    }, [scrollToToday])

    useFocusEffect(
        useCallback(() => {
            const loadAllData = async () => {
                try {
                    const savedTasks = await AsyncStorage.getItem("tasks")
                    setTasks(savedTasks ? JSON.parse(savedTasks) : {})
                    const savedNotes = await AsyncStorage.getItem("notes")
                    setNotes(savedNotes ? JSON.parse(savedNotes) : {})
                    const savedWeight = await AsyncStorage.getItem("clockFontWeight")
                    if (savedWeight !== null) setClockFontWeight(savedWeight)
                } catch (error) {
                    console.error(error)
                }
            }
            loadAllData()
        }, [])
    )

    const updateTasks = (updatedData) => {
        setTasks(updatedData)
        AsyncStorage.setItem("tasks", JSON.stringify(updatedData))
    }

    const addTask = async (title, hour, minute, color) => {
        const dateKey = formatDate(selectedDate)
        const dayTasks = tasks[dateKey] || []
        const taskTimestamp = new Date(selectedDate)
        taskTimestamp.setHours(hour, minute, 0, 0)

        const newTime = taskTimestamp.getTime()
        const isDuplicateTime = dayTasks.some(existingTask => new Date(existingTask.timestamp).getTime() === newTime)

        if (isDuplicateTime) {
            Alert.alert(t("duplicateTaskTitle"), t("duplicateTaskMessage"))
            return
        }

        let notificationId = null
        if (taskTimestamp > new Date()) {
            notificationId = await NotificationService.scheduleNotification(t("notificationTitle"), title, taskTimestamp)
        }

        const newTaskObject = { id: Date.now(), title, color, done: false, timestamp: taskTimestamp.toISOString(), notificationId }
        updateTasks({ ...tasks, [dateKey]: [...dayTasks, newTaskObject] })
        setCreateModalVisible(false)
    }

    const editTask = async (editedTask, hour, minute) => {
        if (!editedTask) return

        const dateKey = formatDate(selectedDate)
        const dayTasks = tasks[dateKey] || []
        const newTimestamp = new Date(selectedDate)
        newTimestamp.setHours(hour, minute, 0, 0)

        const newTime = newTimestamp.getTime()
        const isDuplicateTime = dayTasks.some(existingTask => new Date(existingTask.timestamp).getTime() === newTime && existingTask.id !== editedTask.id)

        if (isDuplicateTime) {
            Alert.alert(t("duplicateTaskTitle"), t("duplicateTaskMessage"))
        }

        const originalTask = dayTasks.find(t => t.id === editedTask.id)
        if (originalTask && originalTask.notificationId) {
            await NotificationService.cancelNotification(originalTask.notificationId)
        }

        let newNotificationId = null
        if (newTimestamp > new Date()) {
            newNotificationId = await NotificationService.scheduleNotification(t("notificationTitle"), editedTask.title, newTimestamp)
        }

        const updatedTaskObject = { ...editedTask, timestamp: newTimestamp.toISOString(), notificationId: newNotificationId }
        const updatedDayTasks = dayTasks.map(t => t.id === editedTask.id ? updatedTaskObject : t)

        updateTasks({ ...tasks, [dateKey]: updatedDayTasks })
        setEditModalVisible(false)
    }

    const toggleTask = async (taskId) => {
        const dateKey = formatDate(selectedDate)
        const dayTasks = tasks[dateKey] || []

        let updatedDayTasks = [...dayTasks]
        const taskIndex = updatedDayTasks.findIndex(t => t.id === taskId)
        
        if (taskIndex === -1) return
        const task = updatedDayTasks[taskIndex]
        const newDoneStatus = !task.done
        
        let currentNotificationId = task.notificationId
        if (newDoneStatus) {
            if (currentNotificationId) {
                await NotificationService.cancelNotification(currentNotificationId)
                currentNotificationId = null
            }
        } else {
            const taskTimestamp = new Date(task.timestamp)
            if (taskTimestamp > new Date()) {
                currentNotificationId = await NotificationService.scheduleNotification(t("notificationTitle"), task.title, taskTimestamp)
            }
        }

        updatedDayTasks[taskIndex] = { ...task, done: newDoneStatus, notificationId: currentNotificationId }
        updateTasks({ ...tasks, [dateKey]: updatedDayTasks })
    }

    const deleteTask = async (taskId) => {
        const dateKey = formatDate(selectedDate)
        const dayTasks = tasks[dateKey] || []

        const taskToDelete = dayTasks.find(t => t.id === taskId)
        if (taskToDelete && taskToDelete.notificationId) {
            await NotificationService.cancelNotification(taskToDelete.notificationId)
        }

        const updatedDayTasks = dayTasks.filter(t => t.id !== taskId)
        updateTasks({ ...tasks, [dateKey]: updatedDayTasks })
        setEditModalVisible(false)
    }
    
    const clearCompletedTasks = () => {
        const dateKey = formatDate(selectedDate)
        const dayTasks = tasks[dateKey] || []
        const updatedDayTasks = dayTasks.filter(t => !t.done)
        updateTasks({ ...tasks, [dateKey]: updatedDayTasks })
    }

    const saveNotes = async (newNoteText) => {
        const dateKey = formatDate(selectedDate)
        const newNotes = { ...notes, [dateKey]: newNoteText }
        setNotes(newNotes)
        AsyncStorage.setItem("notes", JSON.stringify(newNotes))
        setNotesModalVisible(false)
    }
    
    const onViewableItemsChanged = useCallback(({ viewableItems }) => {
        if (viewableItems.length > 0 && viewableItems[0].item) {
            const newMonthYear = formatMonthYear(viewableItems[0].item)
            if (newMonthYear !== currentVisibleMonthYear) setCurrentVisibleMonthYear(newMonthYear)
        }
    }, [currentVisibleMonthYear, formatMonthYear])
    const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current

    const getDayHeaderText = (date, key) => {
        const todayKey = formatDate(new Date())
        const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1); const yesterdayKey = formatDate(yesterday)
        const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1); const tomorrowKey = formatDate(tomorrow)
        if (key === todayKey) return t("todays")
        if (key === yesterdayKey) return t("yesterdays")
        if (key === tomorrowKey) return t("tomorrows")
        return date.toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" })
    }
    const selectedDateKey = formatDate(selectedDate)
    const dayHeaderText = getDayHeaderText(selectedDate, selectedDateKey)

    return (
        <SafeAreaView style={{ paddingTop: Math.min(hp("2%"), 16), backgroundColor: theme.background, flex: 1 }} edges={["top"]}>
            <View style={{ gap: Math.min(wp("2%"), 8), flex: 1 }}>
                <Header 
                    onSettingsPress={() => navigation.navigate("Settings")}
                    greeting={t("greeting")}
                    todayString={`${t("todayIs")} ${currentDate.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })}`}
                />
                <DigitalClock currentDate={currentDate} clockFontWeight={clockFontWeight} locale={"tr"} />
                <Text style={{ marginLeft: Math.min(wp("4%"), 16), fontSize: Math.min(wp("4%"), 16), fontWeight: "800", color: theme.subtext, letterSpacing: 1 }}>
                    {currentVisibleMonthYear}
                </Text>
                <CalendarStrip 
                    calendarListRef={calendarListRef}
                    weekDays={weekDays}
                    selectedDate={selectedDate}
                    onDateSelect={(item) => setSelectedDate(item)}
                    onViewableItemsChanged={onViewableItemsChanged}
                    viewabilityConfig={viewabilityConfig}
                    formatDate={formatDate}
                />
                <View style={{ padding: Math.min(wp("4%"), 16), borderTopWidth: 1, borderTopColor: theme.seperator, gap: Math.min(wp("2%"), 8) }}>
                    <NotesCard onPress={() => setNotesModalVisible(true)} headerText={`${dayHeaderText} ${t("notes")}`} />
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                        <TouchableOpacity onPress={scrollToToday}>
                            <Text style={{ fontSize: Math.min(wp("4.5%"), 18), fontWeight: "600", color: theme.text }}>
                                {`${dayHeaderText} ${t("tasks")}`}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setCreateModalVisible(true)}>
                            <PlusCircleIcon size={Math.min(wp("8%"), 32)} color={theme.primary} weight="fill" />
                        </TouchableOpacity>
                    </View>
                </View>
                <TaskList 
                    tasksForSelectedDay={tasks[selectedDateKey] || []}
                    onToggleTask={toggleTask}
                    onEditTask={(task) => { setSelectedTask(task), setEditModalVisible(true) }}
                    onClearCompleted={() => clearCompletedTasks()}
                    taskColors={TASK_COLORS}
                    locale={"tr"}
                />
            </View>
            <CreateTaskModal 
                visible={createModalVisible}
                onClose={() => setCreateModalVisible(false)}
                onAddTask={addTask}
                suggestions={suggestions}
                taskColors={TASK_COLORS}
            />
            <EditTaskModal 
                visible={editModalVisible}
                onClose={() => setEditModalVisible(false)}
                onSaveTask={editTask}
                onDeleteTask={deleteTask}
                task={selectedTask}
                taskColors={TASK_COLORS}
            />
            <NotesModal
                visible={notesModalVisible}
                onClose={() => setNotesModalVisible(false)}
                onSaveNote={saveNotes}
                initialNoteText={notes[selectedDateKey] || ""}
                selectedDate={selectedDate}
            />
        </SafeAreaView>
    )
}

export default Home