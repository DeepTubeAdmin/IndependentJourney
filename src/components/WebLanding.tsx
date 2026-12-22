import { Link, router, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { STATE_LAWS } from '@/content/stateLaws';
import { Logo } from './Logo';

const benefits = [
  ['Free for Everyone', 'M12 21 3.7 12.6C-1.3 7.2 5.5-.4 11 5.1l1 1 1-1C18.5-.4 25.3 7.2 20.3 12.6Z'],
  ['Connect on Your Terms', 'M10 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm10 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM2 19a5 5 0 0 1 10 0 5 5 0 0 1 10 0'],
  ['Direct Messaging', 'M3 19l1-4C-3-1 27-1 21 14q-3 7-13 4z M8 11h.1 M12 11h.1 M16 11h.1'],
];

const steps = [
  ['Create a free profile', 'Share your story and what matters to you.'],
  ['Explore profiles', 'Look for shared preferences, timing and location.'],
  ['Start a conversation', 'Complete your profile to send a message and get to know each other.'],
];

type Props = {
  memberHero: ReactNode;
  children: ReactNode;
  guides: [string, string][];
  faq: [string, string][];
};

// Rendered only on the website. Keep links, menus and FAQs usable before hydration.
export function WebLanding({ memberHero, children, guides, faq }: Props) {
  const [state, setState] = useState('');
  return (
    <main className="ij">
      <link rel="stylesheet" href="/landing.css" precedence="default" />
      {memberHero || (
        <section className="ij-hero">
          <div>
            <h1>Find your connection.<em>Start your journey.</em></h1>
            <p>Meet gestational surrogates and intended parents directly. Browse profiles and start conversations for free.</p>
            <div className="ij-actions">
              <Link href="/browse?role=surrogate" className="ij-btn">Find a surrogate</Link>
              <Link href="/browse?role=intended_parent" className="ij-btn ij-alt">Find intended parents</Link>
            </div>
          </div>
          <div className="ij-photo">
            <img src="/connection.webp" width="1528" height="812" fetchPriority="high" alt="Three adults gathered around a swaddled newborn" />
            <svg aria-hidden="true" viewBox="0 0 80 140" fill="#F8F5EF" stroke="#8C6E57" strokeWidth="1.6">
              <path fill="none" d="M3 137Q80 107 14 10M42 98Q25 74 8 72M39 58Q41 39 58 27"/>
              <path d="M25 32Q1 17 8 4Q21 7 25 32ZM42 49Q44 22 64 19Q59 36 42 49ZM40 72Q15 64 11 46Q28 47 40 72ZM42 96Q43 68 69 60Q62 82 42 96ZM35 111Q8 109 5 91Q25 94 35 111ZM25 124Q45 102 72 109Q52 124 25 124Z"/>
            </svg>
          </div>
        </section>
      )}
      <div className="ij-benefits">
        {benefits.map(([label, d]) => <div key={label}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"><path d={d}/></svg>
          {label}
        </div>)}
      </div>
      <div className="ij-title"><h2>Meet our community</h2><Link href="/browse">Browse all profiles →</Link></div>
      {children}
      <section className="ij-how">
        <h2>How it works</h2>
        <ol>{steps.map(([title, body]) => <li key={title}><h3>{title}</h3>{body}</li>)}</ol>
        <Link href="/how-it-works">More about how it works →</Link>
      </section>
      <form className="ij-location" onSubmit={event => {
        event.preventDefault();
        router.push(state ? `/surrogacy/${state}` : '/surrogacy');
      }}>
        <label htmlFor="ij-state">Browse by state</label>
        <select id="ij-state" value={state} onChange={event => setState(event.target.value)}>
          <option value="">Choose a state</option>
          {STATE_LAWS.map(s => <option key={s.code} value={s.slug}>{s.name}</option>)}
        </select>
        <button className="ij-btn">Explore →</button>
      </form>
      <div className="ij-info">
        <section><h2>Helpful guides</h2>
          {guides.map(([label, path]) => <Link key={path} href={path as Href}>{label}</Link>)}
        </section>
        <section><h2>Common questions</h2>
          {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>
      </div>
      {!memberHero && <section className="ij-join">
        <h2>Ready to take the first step?</h2>
        <Link href="/join" className="ij-btn ij-alt">Join free</Link>
      </section>}
      <div className="ij-signature"><Logo size={36} accessibilityLabel="" /> Independent Journey</div>
    </main>
  );
}
