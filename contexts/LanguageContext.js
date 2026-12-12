import { useState, useEffect, useContext, createContext } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import * as RNLocalize from "react-native-localize"

const translations = {
    tr: {
        // Ayarlar Sayfası
        settingsTitle: "Ayarlar",
        viewSection: "GÖRÜNÜM",
        appTheme: "Uygulama Teması",
        clockStyle: "Saat Stili",
        appSection: "UYGULAMA",
        language: "Dil",
        feedbackSupport: "Geri Bildirim & Destek",
        hapticFeedback: "Dokunsal Geri Bildirim",
        notifications: "Bildirimler",
        allowed: "İzin Verildi",
        notAllowed: "İzin Verilmedi",
        rateApp: "Uygulamayı Değerlendir",
        clearAllTasks: "Tüm Görevleri Temizle",
        clearAllNotes: "Tüm Notları Temizle",
        version: "Versiyon",
        
        // Alarmlar ve Onaylar
        clearTasksAlertTitle: "Tüm Görevleri Sil",
        clearTasksAlertMessage: "Bu işlem tüm görevlerinizi kalıcı olarak silecektir. Emin misiniz?",
        clearNotesAlertTitle: "Tüm Notları Sil",
        clearNotesAlertMessage: "Bu işlem tüm notlarınızı kalıcı olarak silecektir. Emin misiniz?",
        cancel: "Vazgeç",
        confirmDelete: "Evet, Sil",
        success: "Başarılı",
        tasksDeleted: "Tüm görevleriniz silindi.",
        notesDeleted: "Tüm notlarınız silindi.",
        error: "Hata",
        unexpectedError: "Beklenmedik bir hata oluştu.",
        errorOnDelete: "Veriler silinirken bir sorun oluştu.",
        errorOnOpeningStore: "Mağaza açılamadı.",
        storeLinkNotSupported: "Bu platformda mağaza linki desteklenmiyor.",
        
        // Ana Sayfa
        greeting: "Merhaba,",
        todayIs: "Bugün",
        takeALook: "Hızlıca göz at",
        todays: "Bugünün",
        yesterdays: "Dünün",
        tomorrows: "Yarının",
        tasks: "Görevleri",
        notes: "Notları",
        clearCompleted: "Tamamlananları Temizle",
        emptyStateTitle: "Bugün harika işler başarma zamanı!",
        emptyStateSubtitle: "İlk görevini ekleyerek güne başla.",
        
        // Modallar
        addTask: "Görev Ekle",
        editTask: "Görev Düzenle",
        newTaskPlaceholder: "Yeni görev yazın...",
        taskNamePlaceholder: "Görev adı",
        add: "Ekle",
        save: "Kaydet",
        notesPlaceholder: "Güne bir not ekle...",
        
        // Bildirimler
        notificationTitle: "Görev Hatırlatması",
        duplicateTaskTitle: "Çakışan Görev",
        duplicateTaskMessage: "Bu saat ve dakikada zaten başka bir göreviniz mevcut. Lütfen farklı bir zaman seçin.",
        
        // Takvim ve Diğerleri
        daysOfWeek: ["PAZ", "PZT", "SAL", "ÇAR", "PER", "CUM", "CTS"],
        suggestions: [
            "Duş al", "Bakım yap", "Egzersiz yap", "Yemek yap", "Su iç", "Ders çalış",
            "Meditasyon yap", "Kitap oku", "Temizlik yap", "Kısa yürüyüş yap",
            "Diş fırçala", "Uyku vakti", "Müzik dinle", "Kısa bir mola ver",
            "Notlarını düzenle", "Bir hedef belirle", "Bir şeyler yaz", "Bitkini sula"
        ]
    },
    en: {
        // Settings Page
        settingsTitle: "Settings",
        viewSection: "VIEW",
        appTheme: "App Theme",
        clockStyle: "Clock Style",
        appSection: "APPLICATION",
        language: "Language",
        feedbackSupport: "Feedback & Support",
        hapticFeedback: "Haptic Feedback",
        notifications: "Notifications",
        allowed: "Allowed",
        notAllowed: "Not Allowed",
        rateApp: "Rate App",
        clearAllTasks: "Clear All Tasks",
        clearAllNotes: "Clear All Notes",
        version: "Version",

        // Alerts and Confirmations
        clearTasksAlertTitle: "Delete All Tasks",
        clearTasksAlertMessage: "This action will permanently delete all your tasks. Are you sure?",
        clearNotesAlertTitle: "Delete All Notes",
        clearNotesAlertMessage: "This action will permanently delete all your notes. Are you sure?",
        cancel: "Cancel",
        confirmDelete: "Yes, Delete",
        success: "Success",
        tasksDeleted: "All your tasks have been deleted.",
        notesDeleted: "All your notes have been deleted.",
        error: "Error",
        unexpectedError: "An unexpected error occurred.",
        errorOnDelete: "An error occurred while deleting data.",
        errorOnOpeningStore: "The store could not be opened.",
        storeLinkNotSupported: "Store link is not supported on this platform.",

        // Home Page
        greeting: "Hello,",
        todayIs: "Today is",
        takeALook: "Take a quick look",
        todays: "Today's",
        yesterdays: "Yesterday's",
        tomorrows: "Tomorrow's",
        tasks: "Tasks",
        notes: "Notes",
        clearCompleted: "Clear Completed",
        emptyStateTitle: "Time to get things done!",
        emptyStateSubtitle: "Start your day by adding your first task.",

        // Modals
        addTask: "Add Task",
        editTask: "Edit Task",
        newTaskPlaceholder: "Write a new task...",
        taskNamePlaceholder: "Task name",
        add: "Add",
        save: "Save",
        notesPlaceholder: "Add a note to the day...",

        // Notifications
        notificationTitle: "Task Reminder",
        duplicateTaskTitle: "Task Conflict",
        duplicateTaskMessage: "You already have another task scheduled for this exact time. Please choose a different time.",

        // Calendar and Others
        daysOfWeek: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"],
        suggestions: [
            "Take a shower", "Do self-care", "Exercise", "Cook a meal", "Drink water", "Study",
            "Meditate", "Read a book", "Clean up", "Go for a short walk", "Brush your teeth",
            "Bedtime", "Listen to music", "Take a short break", "Organize notes",
            "Set a goal", "Write something", "Water your plant"
        ]
    }
}

const LanguageContext = createContext()

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(null)
    const [isReady, setIsReady] = useState(false)

    useEffect(() => {
        const initLanguage = async () => {
            try {
                const savedLanguage = await AsyncStorage.getItem("language")
                if (savedLanguage && translations[savedLanguage]) {
                    setLanguage(savedLanguage)
                    setIsReady(true)
                    return
                }

                const locales = RNLocalize.getLocales()
                const deviceLang = locales?.[0]?.languageCode?.toLowerCase()

                if (deviceLang && translations[deviceLang]) {
                    setLanguage(deviceLang)
                } else {
                    setLanguage("en")
                }
            } catch (error) {
                console.error(error)
                setLanguage("en")
            } finally {
                setIsReady(true)
            }
        }
        initLanguage()
    }, [])

    const setAppLanguage = async (lang) => {
        if (translations[lang]) {
            setLanguage(lang)
            await AsyncStorage.setItem("language", lang)
        }
    }

    if (!isReady || !language) return null

    const t = (key) => translations[language]?.[key] || key
    const suggestions = translations[language]?.suggestions || []
    const localeMap = { tr: "tr-TR", en: "en-US" }

    return (
        <LanguageContext.Provider value={{ language, setLanguage: setAppLanguage, t, suggestions, locale: localeMap[language] || "en-US" }}>
            {children}
        </LanguageContext.Provider>
    )
}

export const useLanguage = () => useContext(LanguageContext)