import { Link, NavLink } from "react-router-dom";

export function Header({ onNewChat }: { onNewChat: () => void }) {
    return (
        <header className="header">
            <span className="brand"><img src="/icon.svg" alt="" /> Sasha Chat</span>
            <nav aria-label="Main">
                <NavLink to="/" end>Home</NavLink>
                <NavLink to="/about">About</NavLink>
            </nav>
            <Link className="new-chat" to="/" onClick={onNewChat}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6M18.4 3.6a2 2 0 0 1 2.8 2.8L13 14.5l-4 1 1-4z" /></svg>
                New chat
            </Link>
        </header>
    );
}
