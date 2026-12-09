import type {Plan} from '../../review-copy';

type StatusReviewOption = {plan: Plan; heading: string; detail: string; action: string};

export const statusReviewOptions: StatusReviewOption[] = [
  {
    plan: 'question',
    heading: '보완 요청이나 거절 사유의 한 문장이 궁금합니다',
    detail: '개인정보를 빼고 그 문구와 질문 하나를 600자 이내로 적어 주세요. 첨부 없이 변호사가 문구의 뜻과 다음에 확인할 일을 서면으로 설명합니다.',
    action: '질문 한 가지 신청',
  },
  {
    plan: 'documents',
    heading: '보완할 때 내 자료로 체류 요건을 입증할 수 있는지 알고 싶습니다',
    detail: '한 사람·한 체류자격의 요건을 자료 1~2개(총 5쪽 이내)와 대조합니다. 어떤 요건이 충족됐고 어떤 증빙이 더 필요한지 표로 받습니다.',
    action: '요건표 신청',
  },
];

// Keep preview checkouts on preview. This label identifies only the public guide.
export function statusReviewApplication(plan: Plan) {
  return `/visa-review?lang=ko&plan=${plan}&review_source=visa-status-check#apply`;
}
