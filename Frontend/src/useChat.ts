import { useCallback, useEffect, useRef, useState } from "react";
import { getConversations, getErrorMessage, getMessages, sendMessage, type Conversation, type Message } from "./api";

export type Chat = ReturnType<typeof useChat>;

export function useChat() {
    const [history, setHistory] = useState<Conversation[]>([]);
    const [historyError, setHistoryError] = useState("");
    const [draft, setDraft] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [conversationId, setConversationId] = useState<string | null>(null);
    const [isWaiting, setIsWaiting] = useState(false);
    const [error, setError] = useState("");
    // Grows each time another chat is shown, so that a late response to the previous one can be recognized
    const chatNumber = useRef(0);

    const loadHistory = useCallback(async () => {
        try {
            setHistory(await getConversations());
            setHistoryError("");
        }
        catch (err) {
            setHistoryError(getErrorMessage(err));
        }
    }, []);

    useEffect(() => { loadHistory(); }, [loadHistory]);

    async function send() {
        const content = draft.trim();
        if (!content || isWaiting) return;

        const current = chatNumber.current;
        setMessages([...messages, { role: "user", content }]);
        setDraft("");
        setError("");
        setIsWaiting(true);
        try {
            const result = await sendMessage(conversationId, content);
            // The conversation was saved even if the user has already moved to another one
            loadHistory();
            if (current !== chatNumber.current) return;
            setConversationId(result.conversationId);
            setMessages([...messages, { role: "user", content }, { role: "assistant", content: result.answer }]);
        }
        catch (err) {
            if (current !== chatNumber.current) return;
            // The server saves only answered messages, so the text goes back to the input to be sent again
            setMessages(messages);
            setDraft(typed => typed || content);
            setError(getErrorMessage(err));
        }
        setIsWaiting(false);
    }

    /** Starts a new chat. */
    function reset() {
        chatNumber.current++;
        setDraft("");
        setMessages([]);
        setConversationId(null);
        setIsWaiting(false);
        setError("");
    }

    /** Shows a conversation from the history, so that it can be continued. */
    async function open(id: string) {
        const current = ++chatNumber.current;
        setIsWaiting(false);
        setError("");
        try {
            const saved = await getMessages(id);
            if (current !== chatNumber.current) return;
            setDraft("");
            setMessages(saved);
            setConversationId(id);
        }
        catch (err) {
            if (current === chatNumber.current) setError(getErrorMessage(err));
        }
    }

    return { history, historyError, draft, setDraft, messages, conversationId, isWaiting, error, send, reset, open };
}
