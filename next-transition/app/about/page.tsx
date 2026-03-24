import TransitionLink from '../../components/TransitionLink'

export default function AboutPage() {
    return (
        <main className="page">
            <section className="hero">
                <h1 className="text-4xl mb-6">About</h1>
                <TransitionLink href="/">Retour à Home</TransitionLink>
            </section>
        </main>
    )
}
