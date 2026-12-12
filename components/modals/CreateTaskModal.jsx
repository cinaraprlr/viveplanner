import { useState } from "react"
import { View, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, FlatList, KeyboardAvoidingView, Modal, Platform } from "react-native"
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "react-native-responsive-screen"
import { SealCheckIcon } from "phosphor-react-native"
import { useLanguage } from "../../contexts/LanguageContext"
import { useTheme } from "../../contexts/ThemeContext"
import TimePicker from "../TimePicker"

const ColorSelector = ({ selectedColor, onSelectColor, taskColors }) => {
    const { theme } = useTheme()

    return (
        <View style={{ gap: Math.min(wp("2%"), 8), flexDirection: "row", alignItems: "center" }}>
            {Object.keys(taskColors).map(colorKey => {
                const colorValue = taskColors[colorKey]
                const isSelected = selectedColor === colorKey
                return (
                    <TouchableOpacity key={colorKey} onPress={() => onSelectColor(colorKey)} style={{ height: Math.min(hp("4%"), 32), borderRadius: Math.min(wp("4%"), 16), backgroundColor: colorValue, borderWidth: 1, borderColor: isSelected ? theme.primary : theme.seperator, flex: 1, alignItems: "center", justifyContent: "center" }}>
                        {isSelected && <SealCheckIcon size={Math.min(wp("5%"), 20)} color={theme.primary} weight="fill" />}
                    </TouchableOpacity>
                )
            })}
        </View>
    )
}

const CreateTaskModal = ({ visible, onClose, onAddTask, suggestions, taskColors }) => {
    const { theme } = useTheme()
    const { t } = useLanguage()
    const [newTaskTitle, setNewTaskTitle] = useState("")
    const [newTaskColor, setNewTaskColor] = useState("default")
    const [selectedHour, setSelectedHour] = useState(new Date().getHours())
    const [selectedMinute, setSelectedMinute] = useState(new Date().getMinutes())

    const handleAddTask = (title) => {
        if (!title.trim()) return
        onAddTask(title, selectedHour, selectedMinute, newTaskColor)
        setNewTaskTitle("")
        setNewTaskColor("default")
    }

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableWithoutFeedback onPress={onClose} style={{ flex: 1, justifyContent: "flex-end" }}>
                <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, justifyContent: "flex-end" }}>
                    <TouchableWithoutFeedback>
                        <View style={{ maxHeight: "80%", padding: Math.min(wp("8%"), 32), borderTopLeftRadius: Math.min(wp("8%"), 32), borderTopRightRadius: Math.min(wp("8%"), 32), backgroundColor: theme.card, gap: Math.min(hp("2%"), 16), shadowColor: "#000000", shadowOpacity: 0.2, shadowRadius: 8, elevation: 16 }}>
                            <Text style={{ fontSize: Math.min(wp("6%"), 24), fontWeight: "700", color: theme.text }}>
                                {t("addTask")}
                            </Text>
                            <TextInput
                                value={newTaskTitle}
                                onChangeText={setNewTaskTitle}
                                placeholder={t("newTaskPlaceholder")}
                                placeholderTextColor={theme.subtext}
                                style={{ padding: Math.min(wp("4%"), 16), borderRadius: Math.min(wp("4%"), 16), backgroundColor: theme.background, borderWidth: 1, borderColor: theme.seperator, fontSize: Math.min(wp("4%"), 16), color: theme.text }}
                            />
                            <TimePicker selectedHour={selectedHour} setSelectedHour={setSelectedHour} selectedMinute={selectedMinute} setSelectedMinute={setSelectedMinute} />
                            <ColorSelector selectedColor={newTaskColor} onSelectColor={setNewTaskColor} taskColors={taskColors} />
                            <FlatList
                                data={suggestions}
                                numColumns={2}
                                keyExtractor={(item, index) => index.toString()}
                                showsVerticalScrollIndicator={false}
                                columnWrapperStyle={{ gap: Math.min(wp("1%"), 4), justifyContent: "space-between" }}
                                contentContainerStyle={{ gap: Math.min(hp("0.5%"), 4) }}
                                style={{ height: Math.min(hp("16%"), 128) }}
                                renderItem={({ item }) => (
                                    <TouchableOpacity onPress={() => handleAddTask(item)} style={{ padding: Math.min(wp("4%"), 16), borderRadius: Math.min(wp("4%"), 16), backgroundColor: theme.seperator, flex: 1, alignItems: "center", justifyContent: "center" }}>
                                        <Text style={{ fontSize: Math.min(wp("4%"), 16), fontWeight: "600", color: theme.text, textAlign: "center" }}>
                                            {item}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            />
                            <TouchableOpacity onPress={() => handleAddTask(newTaskTitle)} style={{ padding: Math.min(wp("4%"), 16), borderRadius: Math.min(wp("4%"), 16), backgroundColor: theme.primary, alignItems: "center" }}>
                                <Text style={{ fontSize: Math.min(wp("4%"), 16), fontWeight: "600", color: "#ffffff" }}>
                                    {t("add")}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableWithoutFeedback>
                </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
        </Modal>
    )
}

export default CreateTaskModal