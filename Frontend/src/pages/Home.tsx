import { useEffect, useRef } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Composer } from "../components/Composer";
import { History } from "../components/History";
import type { Chat } from "../useChat";

export function Home({ chat }: { chat: Chat }) {
    const { conversationId, messages, isWaiting } = chat;
    const end = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (messages.length) end.current?.scrollIntoView({ block: "end" });
    }, [conversationId, messages.length]);

    return (
        <div className="home">
            <History chat={chat} />
            {messages.length ? (
                <main className="chat">
                    <div className="messages" role="log" aria-label="Conversation">
                        {messages.map((message, index) => (
                            <div key={index} className={`message ${message.role}`} dir="auto">
                                {message.role === "user"
                                    ? message.content
                                    : <Markdown remarkPlugins={[remarkGfm]}>{message.content}</Markdown>}
                            </div>
                        ))}
                        {isWaiting && <p className="thinking">Thinking…</p>}
                        <div ref={end} className="messages-end" />
                    </div>
                    <Composer chat={chat} />
                </main>
            ) : (
                <main className="welcome">
                    <h1>What's on the agenda today?</h1>
                    <Composer chat={chat} />
                </main>
            )}
        </div>
    );
}
