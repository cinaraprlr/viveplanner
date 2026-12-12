import { useEffect, useState } from "react"
import { View, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, KeyboardAvoidingView, Modal, Platform } from "react-native"
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "react-native-responsive-screen"
import { SealCheckIcon, TrashIcon } from "phosphor-react-native"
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

const EditTaskModal = ({ visible, onClose, onSaveTask, onDeleteTask, task, taskColors }) => {
    const { theme } = useTheme()
    const { t } = useLanguage()
    const [editableTask, setEditableTask] = useState(task)
    const [selectedHour, setSelectedHour] = useState(new Date().getHours())
    const [selectedMinute, setSelectedMinute] = useState(new Date().getMinutes())

    useEffect(() => {
        if (task) {
            setEditableTask(task)
            const taskDate = new Date(task.timestamp)
            setSelectedHour(taskDate.getHours())
            setSelectedMinute(taskDate.getMinutes())
        }
    }, [task])

    if (!editableTask) return null

    const handleSave = () => {
        onSaveTask(editableTask, selectedHour, selectedMinute)
    }

    const handleDelete = () => {
        onDeleteTask(editableTask.id)
    }

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableWithoutFeedback onPress={onClose} style={{ flex: 1, justifyContent: "flex-end" }}>
                <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, justifyContent: "flex-end" }}>
                    <TouchableWithoutFeedback>
                        <View style={{ padding: Math.min(wp("8%"), 32), borderTopLeftRadius: Math.min(wp("8%"), 32), borderTopRightRadius: Math.min(wp("8%"), 32), backgroundColor: theme.card, gap: Math.min(hp("2%"), 16), shadowColor: "#000000", shadowOpacity: 0.2, shadowRadius: 8, elevation: 16 }}>
                            <Text style={{ fontSize: Math.min(wp("6%"), 24), fontWeight: "700", color: theme.text }}>
                                {t("editTask")}
                            </Text>
                            <TextInput
                                value={editableTask.title}
                                onChangeText={text => setEditableTask({ ...editableTask, title: text })}
                                placeholder={t("taskNamePlaceholder")}
                                placeholderTextColor={theme.subtext}
                                style={{ padding: Math.min(wp("4%"), 16), borderRadius: Math.min(wp("4%"), 16), backgroundColor: theme.background, borderWidth: 1, borderColor: theme.seperator, fontSize: Math.min(wp("4%"), 16), color: theme.text }}
                            />
                            <TimePicker selectedHour={selectedHour} setSelectedHour={setSelectedHour} selectedMinute={selectedMinute} setSelectedMinute={setSelectedMinute} />
                            <ColorSelector selectedColor={editableTask.color || "default"} onSelectColor={(color) => setEditableTask(prev => ({ ...prev, color: color }))} taskColors={taskColors} />
                            <View style={{ gap: Math.min(wp("2%"), 8), flexDirection: "row" }}>
                                <TouchableOpacity onPress={handleSave} style={{ padding: Math.min(wp("4%"), 16), borderRadius: Math.min(wp("4%"), 16), backgroundColor: theme.primary, flex: 1, alignItems: "center", justifyContent: "center" }}>
                                    <Text style={{ fontSize: Math.min(wp("4%"), 16), fontWeight: "600", color: "#ffffff" }}>
                                        {t("save")}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleDelete} style={{ width: Math.min(wp("16%"), 64), borderRadius: Math.min(wp("4%"), 16), backgroundColor: theme.danger, alignItems: "center", justifyContent: "center" }}>
                                    <TrashIcon size={Math.min(wp("5%"), 20)} color="#ffffff" weight="bold" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
        </Modal>
    )
}

export default EditTaskModal