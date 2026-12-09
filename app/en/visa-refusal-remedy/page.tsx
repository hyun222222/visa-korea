import {consultationHref} from '@/lib/brand';

export default function Page() {
  return <article className="kh-container">
    <section className="kh-section">
      <h1 className="text-4xl mb-8">My Korean visa was refused. What should I check first?</h1>
      <p>Find the document that records the decision. Note who issued it, the date you received it, the visa category and the reason given. These details help distinguish a refused application from a request for more documents or a decision at the border.</p>
      <h2>Which document do you have?</h2>
      <dl className="my-5 space-y-4">
        <div><dt className="font-semibold">A request for more documents</dt><dd>Write down exactly what the office asked for, how it wants the material sent and any deadline on the request. Keep a copy of what you already submitted.</dd></div>
        <div><dt className="font-semibold">A refusal from a Korean embassy or consulate</dt><dd>Put the stated reason next to the evidence in your original application. For example, if the question concerns the purpose of your visit, identify the invitation or itinerary you provided and what it actually showed. Keep the notice even if the online portal only displays a short status message.</dd></div>
        <div><dt className="font-semibold">A decision made after you arrived</dt><dd>If you were stopped at the border, use the <a className="underline" href="/en/entry-refusal">airport entry refusal guide</a>. If an immigration office in Korea decided a matter about your stay, keep that written decision and its instructions for responding.</dd></div>
      </dl>
      <h2>Prepare for a review</h2>
      <p>Collect the notice, the original application and the evidence you relied on. List what has changed since the decision and the question you need answered. If you are only waiting for an outcome, first <a className="underline" href="https://www.visa.go.kr/openPage.do?MENU_ID=10301&amp;LANG_TYPE=EN">check your application on the Korea Visa Portal</a>.</p>
      <p className="my-5">If you have a refusal and need advice about your own circumstances, the office can explain the scope and fee before you send sensitive documents.</p>
      <a className="kh-button" href={consultationHref('en')}>Ask about a consultation</a>
      <p className="mt-8">Kim &amp; Hyun is an independent law office. A consultation or legal challenge does not guarantee a visa or admission.</p>
    </section>
  </article>;
}
