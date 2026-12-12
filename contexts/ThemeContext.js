import { useState, useEffect, useContext, createContext } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"

const themes = {
    blue: {
        primary: "#0ea5e9",
        background: "#f8fafc",
        card: "#ffffff",
        text: "#0f172a",
        subtext: "#64748b",
        seperator: "#e2e8f0",
        success: "#22c55e",
        danger: "#ef4444"
    },
    teal: {
        primary: "#14b8a6",
        background: "#f0fdfa",    
        card: "#ffffff",
        text: "#042f2e",
        subtext: "#115e59",
        seperator: "#ccfbf1",
        success: "#22c55e",
        danger: "#ef4444"
    },
    amber: {
        primary: "#f59e0b",
        background: "#fffbeb",
        card: "#ffffff",
        text: "#451a03",
        subtext: "#92400e",
        seperator: "#fde68a",
        success: "#22c55e",
        danger: "#ef4444"
    },
    violet: {
        primary: "#8b5cf6",
        background: "#f5f3ff",
        card: "#ffffff",
        text: "#2e1065",
        subtext: "#6d28d9",
        seperator: "#e9d5ff",
        success: "#22c55e",
        danger: "#ef4444"
    },
    rose: {
        primary: "#f43f5e",
        background: "#fff1f2",
        card: "#ffffff",
        text: "#881337",
        subtext: "#be123c",
        seperator: "#fecdd3",
        success: "#22c55e",
        danger: "#ef4444"
    },
    gray: {
        primary: "#64748b",
        background: "#f9fafb",
        card: "#ffffff",
        text: "#0f172a",
        subtext: "#475569",
        seperator: "#e2e8f0",
        success: "#22c55e",
        danger: "#ef4444"
    },
    dark: {
        primary: "#38bdf8",
        background: "#0f172a",
        card: "#1e293b",
        text: "#f1f5f9",
        subtext: "#94a3b8",
        seperator: "#334155",
        success: "#22c55e",
        danger: "#ef4444"
    }
}

const ThemeContext = createContext()

export const ThemeProvider = ({ children }) => {
    const [themeID, setThemeID] = useState("blue")

    useEffect(() => {
        (async () => {
            const savedThemeID = await AsyncStorage.getItem("themeID")
            if (savedThemeID) {
                setThemeID(savedThemeID)
            }
        })()
    }, [])

    const theme = themes[themeID]

    const setTheme = (newThemeID) => {
        if (themes[newThemeID]) {
            setThemeID(newThemeID)
            AsyncStorage.setItem("themeID", newThemeID)
        }
    }

    return (
        <ThemeContext.Provider value={{ theme, themeID, setTheme, themes }}>
            {children}
        </ThemeContext.Provider>
    )
}

export const useTheme = () => useContext(ThemeContext)