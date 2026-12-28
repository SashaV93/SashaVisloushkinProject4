import { useState } from "react";
import type { Chat } from "../useChat";

export function History({ chat }: { chat: Chat }) {
    // Only for small screens. On large screens the list is always visible
    const [isOpen, setIsOpen] = useState(false);

    function select(conversationId: string) {
        chat.open(conversationId);
        setIsOpen(false);
    }

    return (
        <aside className={isOpen ? "history open" : "history"}>
            <h2>History</h2>
            <button className="history-toggle" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
                {isOpen ? "Hide history" : "Show history"}
            </button>
            <div className="history-list">
                {chat.historyError && <p>{chat.historyError}</p>}
                {!chat.historyError && !chat.history.length && <p>Your conversations will appear here.</p>}
                {chat.history.map(({ conversationId, title }) => (
                    <button
                        key={conversationId}
                        dir="auto"
                        title={title}
                        aria-current={conversationId === chat.conversationId || undefined}
                        onClick={() => select(conversationId)}
                    >
                        {title}
                    </button>
                ))}
            </div>
        </aside>
    );
}
