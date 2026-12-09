import {koreanReviewTopicUrl} from '@/lib/visa-review-ko-topics';
import {planPrice} from '../../review-copy';
import {statusReviewApplication, statusReviewOptions} from './status-review-options';
import review from '../../review.module.css';
import styles from './topic.module.css';

export function StatusReviewSection() {
  return <section id="review-options" aria-labelledby="review-options-heading">
    <h2 id="review-options-heading">조회 결과를 보고 무엇을 해야 할까요?</h2>
    <div className={styles.statusPending}>
      <h3>심사 중이거나 조회 결과가 없어요</h3>
      <p>단순 조회에는 결제가 필요 없습니다. 결과가 안 나오면 신청종류·번호와 여권의 영문 이름을 다시 확인하세요. 접수 여부나 처리 일정은 신청한 공관 또는 접수처에 문의하세요.</p>
    </div>
    <div className={styles.statusCards}>
      {statusReviewOptions.map(({plan, heading, detail, action}) => <div key={plan}>
        <h3>{heading}</h3>
        <p>{detail}</p>
        <a className={plan === 'question' ? review.primary : review.secondary} href={statusReviewApplication(plan)}>{action} · US${planPrice[plan]}</a>
      </div>)}
    </div>
    <p className={styles.statusTerms}>신청 화면에서 범위와 약관을 확인한 뒤 결제합니다. 결제와 필수 자료를 확인하고 사무소가 수임을 확정한 때부터 24시간 이내에 서면 답변을 보냅니다. 사무소는 비자 발급이나 심사 기간 단축을 보장하지 않습니다.</p>
    <p>거절통지서 전체의 의미와 대응 방법을 검토받으려면 <a href={koreanReviewTopicUrl('visa-refusal')}>비자 불허·재신청 안내</a>를 먼저 보세요.</p>
  </section>;
}
