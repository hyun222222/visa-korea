import type { Language } from '@/lib/brand';
import { readingLabels, readingLinks } from '@/lib/decision-reading';

/** Server-rendered anchors are available even if a reader has disabled JavaScript. */
export function DecisionReading({ lang, posts, context }: {
  lang: Language;
  posts: readonly {slug: string}[];
  context: Parameters<typeof readingLinks>[1];
}) {
  const links = readingLinks(lang, context, posts);
  if (!links.length) return null;
  const copy = readingLabels(lang);
  const groups = [...new Set(links.map(link => link.topic))];
  return <nav className="mx-auto my-6 max-w-4xl rounded-xl border border-slate-200 bg-white px-4 py-5 sm:px-6" aria-label={copy.title}>
    <h2 className="font-serif text-xl font-semibold text-slate-900">{copy.title}</h2>
    {context === 'index'
      ? <div className="mt-4 grid gap-5 sm:grid-cols-2">{groups.map(topic =>
          <div key={topic}><h3 className="font-semibold text-slate-800">{copy[topic]}</h3><GuideList links={links.filter(link => link.topic === topic)} /></div>)}</div>
      : <GuideList links={links}/>}
  </nav>;
}

function GuideList({links}: {links: ReturnType<typeof readingLinks>}) {
  return <ul className="mt-2 space-y-2">{links.map(link => <li key={link.href}>
    <a className="break-words text-blue-800 underline underline-offset-4 hover:text-blue-950" href={link.href}>{link.label}</a>
  </li>)}</ul>;
}
