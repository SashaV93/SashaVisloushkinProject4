import { useEffect, useRef, type KeyboardEvent } from "react";
import type { Chat } from "../useChat";

export function Composer({ chat }: { chat: Chat }) {
    const input = useRef<HTMLTextAreaElement>(null);

    // Ready for typing on a new chat and after each answer
    useEffect(() => {
        if (!chat.isWaiting) input.current?.focus();
    }, [chat.isWaiting, chat.messages.length]);

    function handleKeyDown(event: KeyboardEvent) {
        if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
        event.preventDefault();
        chat.send();
    }

    return (
        <form className="composer" onSubmit={event => { event.preventDefault(); chat.send(); }}>
            {chat.error && <p className="error" role="alert">{chat.error}</p>}
            <div className="composer-box">
                <textarea
                    ref={input}
                    rows={1}
                    dir="auto"
                    maxLength={8000}
                    placeholder="Ask anything"
                    aria-label="Your message"
                    value={chat.draft}
                    onChange={event => chat.setDraft(event.target.value)}
                    onKeyDown={handleKeyDown}
                />
                <button aria-label="Send" disabled={chat.isWaiting || !chat.draft.trim()}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
                </button>
            </div>
        </form>
    );
}
