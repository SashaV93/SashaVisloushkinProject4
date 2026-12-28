export function About() {
    return (
        <main className="about">
            <h1>About</h1>
            <p>
                Sasha Chat is an AI chat. Ask a question, get an answer and keep the conversation going: the chat
                remembers what was said earlier in the same conversation. The New chat button starts over,
                and previous conversations can be opened from the history and continued.
            </p>
            <p>
                Each message goes to a server, which sends it to the AI together with the previous messages, and saves
                the conversation in a database.
            </p>
            <h2>Technologies</h2>
            <p>React, TypeScript, Python, Gemini API and Docker.</p>
            <h2>Developer</h2>
            <p>
                Sasha Visloushkin<br />
                <a href="https://github.com/SashaV93" target="_blank" rel="noreferrer">github.com/SashaV93</a>
            </p>
            <p className="note">Full Stack Web Developer course, John Bryce. Project 4.</p>
        </main>
    );
}
