import {shareMetadata} from '@/lib/share-metadata';
import {visaOrigin, hubHref} from '@/lib/brand';
import {consultationCopy} from '@/lib/search-content-review';
import Link from "next/link";
import type { Metadata } from "next";
import { ArticleSources } from '@/components/blog/ArticleSources';
import { DecisionReading } from '@/components/blog/DecisionReading';
import { VisaReviewCta } from '@/components/blog/VisaReviewCta';
import { notFound, permanentRedirect } from "next/navigation";
import { Calendar, Clock, ChevronLeft, MessageCircle, Phone } from "lucide-react";

export const dynamic = 'force-dynamic';
import {
    getCategoryById,
    type BlogBlock,
    type BlogCategory,
} from "@/lib/blog-posts";
import { getSupabasePostBySlug, getSupabasePosts } from "@/lib/blog-db";
import {D8ConsultationGuide} from '@/components/blog/D8Guide';
import {isD8Review, d8Updated} from '@/lib/d8-search';

const UI_TEXTS = {
    ko: {
        back: "블로그 목록으로",
        readMinutes: "분 분량",
        authorPrefix: "글 ·",
        ctaTitle: "신청 자료와 통지 내용을 함께 검토합니다",
        ctaDesc: "현재 체류자격, 만료일과 투자·고용·가족 자료를 준비하세요. 상담 범위와 비용은 수임 전에 안내합니다.",
        ctaDiag: "전화 상담",
        ctaWhatsapp: "카카오톡 상담",
        relatedTitle: "같은 분야의 다른 글"
    },
    en: {
        back: "Back to Blog List",
        readMinutes: "min read",
        authorPrefix: "By",
        ctaTitle: "Review your documents and notice",
        ctaDesc: "Prepare your current status, expiry date and relevant investment, employment or family records. Scope and fees are explained before engagement.",
        ctaDiag: "Call the office",
        ctaWhatsapp: "KakaoTalk consultation",
        relatedTitle: "Related Articles"
    },
    zh: {
        back: "返回专栏列表",
        readMinutes: "分钟阅读",
        authorPrefix: "作者 ·",
        ctaTitle: "审查申请资料与通知内容",
        ctaDesc: "请准备当前居留资格、到期日及相关投资、雇佣或家庭资料。委托前说明服务范围与费用。",
        ctaDiag: "电话咨询",
        ctaWhatsapp: "KakaoTalk咨询",
        relatedTitle: "同类其他文章"
    },
    ja: {
        back: "コラム一覧に戻る",
        readMinutes: "分 読了",
        authorPrefix: "著者 ·",
        ctaTitle: "申請資料と通知内容を確認します",
        ctaDesc: "現在の在留資格、期限、投資・雇用・家族関係の資料を準備してください。委任前に業務範囲と費用をご案内します。",
        ctaDiag: "電話で相談",
        ctaWhatsapp: "KakaoTalkで相談",
        relatedTitle: "関連コラム"
    }
};

const getCategoryLabel = (cat: BlogCategory, lang: string) => {
    if (lang === 'en') return cat.labelEn;
    if (lang === 'zh') {
        const mapping: Record<string, string> = {
            investor: "投资签证",
            "f-residence": "在留与永住",
            corporate: "法人设立",
            "immigration-practice": "出入境实务",
            "case-analysis": "案例分析"
        };
        return mapping[cat.id] || cat.label;
    }
    if (lang === 'ja') {
        const mapping: Record<string, string> = {
            investor: "投資ビザ",
            "f-residence": "在留と永住",
            corporate: "法人設立",
            "immigration-practice": "出入国実務",
            "case-analysis": "事例分析"
        };
        return mapping[cat.id] || cat.label;
    }
    return cat.label; // ko
};

const supportedLangs = ["ko", "en", "zh", "ja"] as const;
type Lang = typeof supportedLangs[number];
const postLanguage = (slug: string): Lang => (slug.match(/-(en|zh|ja)$/)?.[1] as Lang | undefined) ?? 'ko';
const canonicalPostPath = (slug: string) => `${postLanguage(slug) === 'ko' ? '' : `/${postLanguage(slug)}`}/blog/${slug}`;

async function getCanonicalPost(lang: string, slug: string) {
    if (!supportedLangs.includes(lang as Lang)) notFound();
    const post = await getSupabasePostBySlug(slug);
    if (!post) notFound();
    if (postLanguage(post.slug) === 'ko' || postLanguage(post.slug) !== lang) {
        permanentRedirect(canonicalPostPath(post.slug));
    }
    return post;
}

async function postAlternates(slug: string) {
    const posts = await getSupabasePosts();
    const baseSlug = slug.replace(/-(en|zh|ja)$/, '');
    return Object.fromEntries(posts
        .filter(post => post.slug.replace(/-(en|zh|ja)$/, '') === baseSlug)
        .map(post => [postLanguage(post.slug), `${visaOrigin}${canonicalPostPath(post.slug)}`]));
}

interface RouteParams {
    params: Promise<{ lang: string; slug: string }>;
}

export async function generateStaticParams() {
    try {
        const posts = await getSupabasePosts();
        const params: { lang: string; slug: string }[] = [];
        posts.forEach((post) => {
            if (post.slug.endsWith("-en")) {
                params.push({ lang: "en", slug: post.slug });
            } else if (post.slug.endsWith("-zh")) {
                params.push({ lang: "zh", slug: post.slug });
            } else if (post.slug.endsWith("-ja")) {
                params.push({ lang: "ja", slug: post.slug });
            }
        });
        return params;
    } catch (e) {
        console.error("Error in generateStaticParams:", e);
        return [];
    }
}

export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
    const { lang, slug } = await params;
    const post = await getCanonicalPost(lang, slug);
    const cat = getCategoryById(post.category);
    const resolvedCatLabel = cat ? getCategoryLabel(cat, lang) : "";
    return {
        title: post.title,
        description: post.excerpt,
        keywords: post.keywords,
        alternates: { canonical: canonicalPostPath(post.slug), languages: await postAlternates(post.slug) },
        ...shareMetadata({
            title: post.title,
            description: post.excerpt,
            url: `${visaOrigin}/${lang}/blog/${post.slug}`,
            article: {
                publishedTime: post.publishedAt,
                modifiedTime: post.modifiedAt ?? (isD8Review(post.slug) ? d8Updated : undefined),
                authors: [post.author],
                tags: [resolvedCatLabel, ...post.keywords].filter(Boolean) as string[],
            },
        }),
    };
}

export default async function BlogPostPage({ params }: RouteParams) {
    const { lang, slug } = await params;

    const post = await getCanonicalPost(lang, slug);
    const t = UI_TEXTS[lang as Lang];
    const consultation = consultationCopy(post.slug, lang);

    const category = getCategoryById(post.category);

    // Fetch related posts from database matching the same language and category
    const allPosts = await getSupabasePosts();
    const related = allPosts
        .filter((p) => {
            const sameCategory = p.category === post.category && p.slug !== post.slug;
            if (!sameCategory) return false;
            if (lang === "ko") {
                return !p.slug.endsWith("-en") && !p.slug.endsWith("-zh") && !p.slug.endsWith("-ja");
            } else {
                return p.slug.endsWith(`-${lang}`);
            }
        })
        .slice(0, 3);

    return (
        <article className="bg-slate-50">
            {/* JSON-LD for individual article */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "Article",
                        headline: post.title,
                        description: post.excerpt,
                        datePublished: post.publishedAt,
                        dateModified: post.modifiedAt ?? (isD8Review(post.slug) ? d8Updated : undefined),
                        citation: post.sources?.map(source => source.url),
                        inLanguage: lang,
                        author: {
                            "@type": "Organization",
                            name: post.author,
                            url: visaOrigin,
                        },
                        publisher: {
                            "@type": "LegalService",
                            name: "Kim&Hyun Law Office",
                            url: visaOrigin,
                        },
                        mainEntityOfPage: {
                            "@type": "WebPage",
                            "@id": `${visaOrigin}/${lang}/blog/${post.slug}`,
                        },
                        articleSection: category ? getCategoryLabel(category, lang) : undefined,
                        keywords: post.keywords.join(", "),
                    }).replace(/</g, '\\u003c'),
                }}
            />

            {/* Back link */}
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                <Link
                    href={`/${lang}/blog`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-blue-700 transition-colors"
                >
                    <ChevronLeft className="h-4 w-4" />
                    {t.back}
                </Link>
            </div>

            {/* Article header */}
            <header className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 mb-4">
                    {category && (
                        <Link
                            href={`/${lang}/blog`}
                            className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                        >
                            {getCategoryLabel(category, lang)}
                        </Link>
                    )}
                    <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(post.publishedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {post.readMinutes} {t.readMinutes}
                    </span>
                </div>
                <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight">
                    {post.title}
                </h1>
                {post.titleEn && (
                    <p className="mt-3 text-base md:text-lg text-slate-500 italic">
                        {post.titleEn}
                    </p>
                )}
                <p className="mt-6 text-lg text-slate-650 leading-relaxed border-l-4 border-blue-200 pl-4 text-slate-600">
                    {post.excerpt}
                </p>
                <p className="mt-6 text-sm text-slate-500">
                    {t.authorPrefix} {post.author}
                </p>
            </header>

            {/* Article body */}
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                <div className="prose-like space-y-5">
                    {post.body.map((block, i) => (
                        <BlogBlockRenderer key={i} block={block} />
                    ))}
                </div>
                <ArticleSources post={post} lang={lang} />
                <DecisionReading lang={lang as Lang} posts={allPosts} context={{slug: post.slug}}/>
            </div>

            <VisaReviewCta slug={post.slug} lang={lang as Lang} />
            {(isD8Review(post.slug) || post.slug === 'd8-visa-guide-en') && <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8"><D8ConsultationGuide lang={lang as Lang}/></div>}

            {/* CTA — Visa diagnosis + WhatsApp */}
            <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8 md:p-10 shadow-lg">
                    <p className="text-xs font-semibold tracking-widest text-blue-300 uppercase mb-2">
                        Next step
                    </p>
                    <h2 className="font-serif text-2xl md:text-3xl font-bold mb-3">
                        {consultation?.title ?? t.ctaTitle}
                    </h2>
                    <p className="text-slate-300 leading-relaxed mb-6">
                        {consultation?.description ?? t.ctaDesc}
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <Link
                            href="tel:+821055346843"
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-white text-slate-900 font-semibold hover:bg-slate-100 transition-colors"
                        >
                            <Phone className="h-5 w-5" />
                            {t.ctaDiag}
                        </Link>
                        <a
                            href="https://open.kakao.com/o/saviVYPi"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-green-600 text-white font-semibold hover:bg-green-700 transition-colors"
                        >
                            <MessageCircle className="h-5 w-5" />
                            {t.ctaWhatsapp}
                        </a>
                    </div>
                </div>
            </section>

            {lang === 'en' && <p className="max-w-3xl mx-auto px-4 pb-10 text-sm"><a className="underline" href={hubHref('lawyers/hyunjung/','en')}>Kim Hyun-jung: credentials and background</a> · <a className="underline" href={hubHref('about/','en')}>About Kim & Hyun</a></p>}
            {/* Related posts */}
            {related.length > 0 && (
                <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                    <h2 className="font-serif text-2xl font-bold text-slate-900 mb-6">
                        {t.relatedTitle}
                    </h2>
                    <ul className="divide-y divide-slate-200">
                        {related.map((rp) => (
                            <li key={rp.slug} className="py-5">
                                <Link
                                    href={`/${lang}/blog/${rp.slug}`}
                                    className="group block"
                                >
                                    <h3 className="font-serif text-lg font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                                        {rp.title}
                                    </h3>
                                    <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                                        {rp.excerpt}
                                    </p>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </article>
    );
}

function BlogBlockRenderer({ block }: { block: BlogBlock }) {
    switch (block.type) {
        case "h2":
            return (
                <h2 className="font-serif text-2xl md:text-3xl font-bold text-slate-900 mt-10 leading-snug">
                    {block.text}
                </h2>
            );
        case "h3":
            return (
                <h3 className="font-serif text-xl md:text-2xl font-bold text-slate-900 mt-8 leading-snug">
                    {block.text}
                </h3>
            );
        case "p":
            return (
                <p className="text-base md:text-lg text-slate-700 leading-relaxed">
                    {block.text}
                </p>
            );
        case "list": {
            const ListTag = block.ordered ? "ol" : "ul";
            return (
                <ListTag
                    className={
                        "pl-6 space-y-2 text-base md:text-lg text-slate-700 leading-relaxed " +
                        (block.ordered ? "list-decimal" : "list-disc")
                    }
                >
                    {block.items.map((item, i) => (
                        <li key={i}>{item}</li>
                    ))}
                </ListTag>
            );
        }
        case "callout":
            return (
                <aside className="my-6 rounded-xl border border-amber-200 bg-amber-50/70 p-5">
                    <p className="text-xs font-bold tracking-wider text-amber-800 uppercase mb-1">
                        {block.title}
                    </p>
                    <p className="text-slate-800 leading-relaxed">{block.text}</p>
                </aside>
            );
    }
}

function formatDate(iso: string): string {
    const d = new Date(iso);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}
