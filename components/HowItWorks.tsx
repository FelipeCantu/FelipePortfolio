// Plain-English process so a visitor knows exactly what happens after they click "Start Your Project".
// Only describes things that really exist: the intake form, the call, and the private client portal.
const STEPS = [
  { title: 'Tell me what you need', text: 'Fill in a short form. It takes about 5 minutes, and you can skip anything you’re not sure about.' },
  { title: 'We talk it through', text: 'On a free call, we go over what you need, how long it takes and what it costs.' },
  { title: 'I build it and you follow along', text: 'See progress, share files and pay invoices in your own private client portal.' },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="section-y border-t border-line/10" aria-labelledby="how-heading">
      <div className="container-page grid gap-10 lg:grid-cols-[4fr_7fr] lg:gap-16">
        <header>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/avatarpic.webp"
            alt="Felipe Cantu Jr"
            width={112}
            height={128}
            loading="lazy"
            className="hex-clip h-32 w-28 bg-surface object-cover"
          />
          <h2 id="how-heading" className="mt-6 text-h1 text-fg [text-wrap:balance]">You work with me from start to finish</h2>
        </header>

        <ol className="m-0 list-none border-t border-line/20 p-0">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-line/20 py-7 sm:grid-cols-[4rem_1fr]">
              <span className="font-display text-h2 text-accent-light" aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className="text-h3 text-fg">{s.title}</h3>
                <p className="mt-2 max-w-xl text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
