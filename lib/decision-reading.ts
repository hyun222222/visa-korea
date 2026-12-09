import type { Language } from './brand';

type Guide = { href: string; label: string; topic: Topic };
type Topic = 'employment' | 'notices' | 'investment' | 'patient' | 'provider';
type Context = 'home' | 'index' | { slug: string };

const directory: Record<Language, Guide[]> = {
  ko: [
    { topic: 'notices', href: '/blog/responding-to-immigration-rfe-and-refusal', label: '보완요구서인지 불허통지서인지 구분하고 답변 자료 준비하기' },
    { topic: 'notices', href: '/blog/deportation-order-objection', label: '강제퇴거명령서를 받은 날짜와 이의신청 기한 확인하기' },
    { topic: 'investment', href: '/blog/foreign-corporate-setup-pitfalls', label: '한국 법인을 설립하기 전 투자자·자금 흐름·등기 순서 확인하기' },
    { topic: 'patient', href: '/ko/medical-visa', label: '한국에서 치료받을 때 필요한 체류기간과 진료 자료 확인하기' },
    { topic: 'patient', href: '/ko/medical-visa-remedy', label: '의료비자 불허와 국내 체류 연장 거부에 대응할 자료 구분하기' },
    { topic: 'provider', href: '/ko/attraction-registration', label: '외국인 환자를 유치하기 전 의료기관·유치사업자의 등록 요건 확인하기' },
    { topic: 'provider', href: '/ko/sns-medical-ad-compliance', label: '해외 환자 대상 SNS 광고를 게시하기 전 심의 대상 확인하기' },
  ],
  en: [
    { topic: 'employment', href: '/en/blog/e7-termination-d10-en', label: 'My E-7 job has ended. Which dates and documents matter for a new job or D-10?' },
    { topic: 'notices', href: '/en/visa-refusal-remedy', label: 'A consulate refused my visa. What should I keep from the application?' },
    { topic: 'investment', href: '/en/blog/d8-visa-direct-incorporation-pitfalls-en', label: 'I set up my own company in Korea. What does my D-8 file need to show?' },
    { topic: 'patient', href: '/en/medical-visa-korea', label: 'Which medical visa application route fits my treatment plan?' },
    { topic: 'patient', href: '/en/medical-visa', label: 'My treatment in Korea is taking longer. What should I prepare for a stay review?' },
    { topic: 'provider', href: '/en/blog/medical-visa-compliance-en', label: 'What should clinics and agencies check before recruiting patients abroad?' },
  ],
  zh: [
    { topic: 'investment', href: '/zh/investing-in-korea', label: '向韩国公司汇款前，先核对投资申报和公司登记的顺序' },
    { topic: 'patient', href: '/zh/medical-visa', label: '来韩国接受治疗，如何准备医疗签证和居留材料？' },
    { topic: 'patient', href: '/zh/refund-dispute', label: '在韩国取消治疗后，怎样核对退款条款和付款凭证？' },
  ],
  ja: [
    { topic: 'investment', href: '/ja/investing-in-korea', label: '韓国法人への出資前に、投資申告と設立登記の順序を確認する' },
    { topic: 'investment', href: '/ja/blog/d8-visa-rejection-reasons-ja', label: 'D-8ビザが不許可になったら、送金記録と事業資料のどこを見直すか' },
    { topic: 'patient', href: '/ja/medical-visa', label: '韓国で治療を受ける際の医療ビザと滞在手続を確認する' },
    { topic: 'patient', href: '/ja/refund-dispute', label: '韓国のクリニックに返金を求める前に、契約書と支払記録を照合する' },
    { topic: 'provider', href: '/ja/blog/medical-visa-compliance-ja', label: '外国人患者の受入れを始める前に、医療機関と紹介事業者の手続を確認する' },
  ],
};

const labels = {
  ko: { title: '받은 문서와 하려는 일에 맞는 안내', employment: '취업과 이직', notices: '출입국 통지를 받았을 때', investment: '투자·법인설립 전', patient: '치료를 받는 분', provider: '외국인 환자를 유치하는 기관' },
  en: { title: 'Find a guide for your next step', employment: 'After your job ends', notices: 'After a visa refusal', investment: 'Before investing in a Korean company', patient: 'Planning treatment or a longer stay', provider: 'For clinics and patient agencies' },
  zh: { title: '按您要办理的事项查找指南', employment: '就业与转职', notices: '收到出入境通知后', investment: '投资韩国公司前', patient: '赴韩就医与退款', provider: '医疗机构与中介' },
  ja: { title: '今の状況に合う手続を探す', employment: '就職・転職', notices: '出入国に関する通知を受けたとき', investment: '韓国での出資とD-8ビザ', patient: '韓国での治療・返金', provider: '外国人患者を受け入れる機関' },
} satisfies Record<Language, Record<Topic | 'title', string>>;

export const readingLabels = (lang: Language) => labels[lang];

function relevantTopics(slug: string): Topic[] {
  if (/^e7-/.test(slug)) return ['employment'];
  if (/^medical-/.test(slug)) return ['provider', 'patient'];
  if (/^(d8-|foreign-corporate)/.test(slug)) return ['investment'];
  if (/^(deportation-|f6-|responding-to-immigration)/.test(slug)) return ['notices'];
  return [];
}

/** Route pages exist in this app. Link CMS articles only while their canonical slug is published. */
export function readingLinks(lang: Language, context: Context, posts: readonly {slug: string}[]): Guide[] {
  const slugs = new Set(posts.map(post => post.slug));
  const available = directory[lang].filter(guide => !guide.href.includes('/blog/') || slugs.has(guide.href.split('/').at(-1)!));
  if (context === 'index') return available;
  if (context === 'home') {
    const priorities: Topic[] = lang === 'en' ? ['employment', 'notices', 'investment'] : ['notices', 'investment', 'patient'];
    return priorities.flatMap(topic => available.filter(g => g.topic === topic).slice(0, 1));
  }
  const topics = relevantTopics(context.slug);
  return available.filter(guide => topics.includes(guide.topic) && !guide.href.endsWith('/' + context.slug)).slice(0, 3);
}
