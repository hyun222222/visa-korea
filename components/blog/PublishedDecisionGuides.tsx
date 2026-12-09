import {getSupabasePosts} from '@/lib/blog-db';
import type {Language} from '@/lib/brand';
import {DecisionReading} from './DecisionReading';

// A guide is linked only when it is actually available in the authoritative CMS.
export async function PublishedDecisionGuides({lang}: {lang: Language}) {
  const published = await getSupabasePosts();
  const slugs = ['deportation-order-objection', 'f6-marriage-visa-refusal-reapplication']
    .map(slug => lang === 'en' ? `${slug}-en` : slug);
  const posts = lang === 'ko' || lang === 'en' ? published.filter(post => slugs.includes(post.slug)) : [];
  return <><DecisionReading lang={lang} posts={published} context="home"/>{posts.length > 0 && <section className="kh-section"><h2>{lang === 'ko' ? '통지를 받았다면 먼저 확인할 기한과 자료' : 'Received a decision? Check the deadlines and evidence'}</h2>
    <div className="kh-columns">{posts.map(post => <article className="kh-note" key={post.slug}>
      <h3><a href={`${lang === 'ko' ? '' : '/en'}/blog/${post.slug}`}>{post.title} ↗</a></h3><p>{post.excerpt}</p>
    </article>)}</div>
  </section>}</>;
}
