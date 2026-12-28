import { Navigate, Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { About } from "./pages/About";
import { Home } from "./pages/Home";
import { useChat } from "./useChat";

export function App() {
    // The chat is kept here, so that it is not lost when moving to the About page and back
    const chat = useChat();
    return (
        <>
            <Header onNewChat={chat.reset} />
            <Routes>
                <Route path="/" element={<Home chat={chat} />} />
                <Route path="/about" element={<About />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
}
