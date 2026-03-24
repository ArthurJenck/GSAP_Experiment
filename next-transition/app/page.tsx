import TransitionLink from '../components/TransitionLink'

const LOREM = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.`

export default function HomePage() {
    return (
        <main className="page">
            <section className="hero">
                <h1>GSAP Spring Demo</h1>
                <p>Scroll down to see the bands hide and come back.</p>
                <TransitionLink href="/about">Aller à About</TransitionLink>
            </section>
            <section className="content">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="block">
                        <h2>Section {i + 1}</h2>
                        <p>{LOREM}</p>
                    </div>
                ))}
            </section>
        </main>
    )
}
