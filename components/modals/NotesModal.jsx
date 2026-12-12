import { useEffect, useState } from "react"
import { View, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, KeyboardAvoidingView, Modal, Platform } from "react-native"
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "react-native-responsive-screen"
import { useLanguage } from "../../contexts/LanguageContext"
import { useTheme } from "../../contexts/ThemeContext"

const NotesModal = ({ visible, onClose, onSaveNote, initialNoteText, selectedDate }) => {
    const { theme } = useTheme()
    const { t, locale } = useLanguage()
    const [currentNoteText, setCurrentNoteText] = useState(initialNoteText)

    useEffect(() => {
        setCurrentNoteText(initialNoteText)
    }, [initialNoteText])

    const handleSave = () => {
        onSaveNote(currentNoteText)
    }

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableWithoutFeedback onPress={onClose} style={{ flex: 1, justifyContent: "flex-end" }}>
                <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, justifyContent: "flex-end" }}>
                    <TouchableWithoutFeedback>
                        <View style={{ padding: Math.min(wp("8%"), 32), borderTopLeftRadius: Math.min(wp("8%"), 32), borderTopRightRadius: Math.min(wp("8%"), 32), backgroundColor: theme.card, gap: Math.min(hp("2%"), 16), shadowColor: "#000000", shadowOpacity: 0.2, shadowRadius: 8, elevation: 16 }}>
                            <Text style={{ fontSize: Math.min(wp("6%"), 24), fontWeight: "700", color: theme.text }}>
                                {selectedDate.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })} {t("notes")}
                            </Text>
                            <TextInput
                                value={currentNoteText}
                                onChangeText={setCurrentNoteText}
                                placeholder={t("notesPlaceholder")}
                                placeholderTextColor={theme.subtext}
                                multiline
                                style={{ maxHeight: Math.min(hp("30%"), 240), minHeight: Math.min(hp("15%"), 120), padding: Math.min(wp("4%"), 16), borderRadius: Math.min(wp("4%"), 16), backgroundColor: theme.background, borderWidth: 1, borderColor: theme.seperator, fontSize: Math.min(wp("4%"), 16), color: theme.text, textAlignVertical: "top" }}
                            />
                            <TouchableOpacity onPress={handleSave} style={{ padding: Math.min(wp("4%"), 16), borderRadius: Math.min(wp("4%"), 16), backgroundColor: theme.primary, alignItems: "center" }}>
                                <Text style={{ fontSize: Math.min(wp("4%"), 16), fontWeight: "600", color: "#ffffff" }}>
                                    {t("save")}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableWithoutFeedback>
                </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
        </Modal>
    )
}

export default NotesModal