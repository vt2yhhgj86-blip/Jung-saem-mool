export type ProductCategory = 'all' | 'base' | 'care';

export interface ProductOption {
  id: string;
  label: string;
  swatchHex?: string;
  image?: string;
  imageAlt?: string;
}

export interface Product {
  id: string;
  category: Exclude<ProductCategory, 'all'>;
  name: string;
  englishSubtitle: string;
  metadataLine: string;
  availability: string;
  price: number;
  image: string;
  imageAlt: string;
  description: string;
  craftNote: string;
  volume: string;
  options: ProductOption[];
}

export interface ColorProfile {
  id: 'saeroi-pink' | 'asrai-coral' | 'iseul-celadon';
  koreanTitle: string;
  toneSummary: string;
  description: string;
  swatchHex: string;
  recommendedProductId: string;
  recommendedOptionId: string;
  couponCode: string;
}

export const OFFICIAL_STORE_URL = 'https://www.jsmbeauty.com/';

export const OFFICIAL_COMPANY = {
  name: '주식회사 정샘물뷰티',
  ceo: '유민석',
  businessNumber: '261-81-20935',
  address: '서울특별시 강남구 언주로 726, 두산빌딩 11층 (논현동)',
  csPhone: '080-816-7671',
  csHours: '평일 10:00 ~ 17:00 (토·일·공휴일 휴무)',
};

export const HERO_GALLERY = [
  {
    id: 'sumaksae-closed',
    label: '수막새 외관',
    image: '/assets/aistudio/IMG_1172_3511cdad.jpeg',
    alt: '정샘물 수막새 한글날 에디션 쿠션 팩트 외관 및 파운데이션 텍스처',
  },
  {
    id: 'sumaksae-open',
    label: '윤광 쿠션 내부',
    image: '/assets/aistudio/IMG_1173_891a2313.jpeg',
    alt: '정샘물 수막새 한글날 에디션 쿠션 오픈 컷',
  },
];

export const CRAFT_MEDIA = {
  image: '/src/assets/images/craft_sumaksae_celadon_1794897107265.jpg',
  alt: '신라 수막새 연화문 기와와 고려 청자 도편, 전통 한지 작업실 전경',
};

export const PRODUCTS: Product[] = [
  {
    id: 'nudy-cushion-sumaksae',
    category: 'base',
    name: '에센셜 스킨 누더 쿠션 (수막새 맑은빛 에디션)',
    englishSubtitle: 'Essential Skin Nuder Cushion · Sumaksae Edition',
    metadataLine: 'BASE · 베스트셀러 · 우리말결케어',
    availability: '한글날 한정 수량',
    price: 48000,
    image: '/assets/aistudio/IMG_1173_891a2313.jpeg',
    imageAlt: '에센셜 스킨 누더 쿠션 수막새 맑은빛 에디션 오픈 컷',
    description:
      '타고난 피부처럼 맑은 윤광과 자연스러운 커버력을 선사하는 정샘물 대표 베스트셀러 쿠션에 맑은 청자빛 수막새 연화문 양각 케이스를 더했습니다.',
    craftNote: '본품 14g + 리필 14g + 수막새 각인 퍼프 2매 포함',
    volume: '14g × 2',
    options: [
      { id: '19-fair', label: '페어 라이트 (17~19호)', swatchHex: '#F5E5DA' },
      { id: '21-nudy', label: '라이트 (21호)', swatchHex: '#EAD0BD' },
      { id: '23-medium', label: '미디엄 (23호)', swatchHex: '#D5AE8C' },
      { id: '25-deep', label: '딥 샌드 (25호)', swatchHex: '#B98A64' },
    ],
  },
  {
    id: 'lip-glow-goun',
    category: 'care',
    name: '옥반지 글로이 립스틱 (고운빛 매화 에디션)',
    englishSubtitle: 'Okbanji Glowy Lipstick · Plum Blossom Edition',
    metadataLine: 'LIP · 옥반지 글로이 립스틱',
    availability: '한글날 한정 출시',
    price: 25000,
    image: '/src/assets/images/product_lip_edition_1794897105825.jpg',
    imageAlt: '옥반지 글로이 립스틱 고운빛 매화 에디션 외관',
    description:
      '부드러운 발림성과 밀도 있는 볼륨광으로 고운 우리말 이름처럼 맑은 생기를 연출하는 옥반지 글로이 립스틱입니다. 하단 색상을 선택하면 뚜껑이 열린 실제 립스틱 컬러를 확인할 수 있습니다.',
    craftNote: '식물성 동백 오일 보습 포뮬러 적용 · 색상 선택 시 오픈 컷 확인',
    volume: '3.5g',
    options: [
      {
        id: 'saeroi-pink',
        label: '01 새로이 핑크',
        swatchHex: '#D96878',
        image: '/src/assets/images/lip_open_saeroi_pink_1795501658628.jpg',
        imageAlt: '옥반지 글로이 립스틱 01 새로이 핑크 뚜껑 오픈 컷',
      },
      {
        id: 'asrai-coral',
        label: '02 아스라이 코랄',
        swatchHex: '#E26C52',
        image: '/src/assets/images/lip_open_asrai_coral_1795501658912.jpg',
        imageAlt: '옥반지 글로이 립스틱 02 아스라이 코랄 뚜껑 오픈 컷',
      },
    ],
  },
];

export const COLOR_PROFILES: Record<ColorProfile['id'], ColorProfile> = {
  'saeroi-pink': {
    id: 'saeroi-pink',
    koreanTitle: "맑은 '새로이 핑크' 톤",
    toneSummary: '은은하고 생기 있는 피부 결 완성',
    description:
      '차가운 붉은기 없이 맑게 피어나는 매화빛 생기가 얼굴에 투명한 화사함을 더합니다. 화사한 17~21호 베이스와 옥반지 글로이 립스틱 새로이 핑크의 조화를 추천합니다.',
    swatchHex: '#D96878',
    recommendedProductId: 'lip-glow-goun',
    recommendedOptionId: 'saeroi-pink',
    couponCode: 'HANGUL10',
  },
  'asrai-coral': {
    id: 'asrai-coral',
    koreanTitle: "단아한 '아스라이 코랄' 톤",
    toneSummary: '차분하고 우아한 본연의 결 연출',
    description:
      '따뜻한 한지빛 여백처럼 피부에 자연스럽게 스며드는 살구·코랄 기운이 차분하고 깊이 있는 인상을 만듭니다. 옥반지 글로이 립스틱 아스라이 코랄과의 페어링이 돋보입니다.',
    swatchHex: '#E26C52',
    recommendedProductId: 'lip-glow-goun',
    recommendedOptionId: 'asrai-coral',
    couponCode: 'HANGUL10',
  },
  'iseul-celadon': {
    id: 'iseul-celadon',
    koreanTitle: "깊은 '이슬빛 청자' 톤",
    toneSummary: '투명하게 맑고 촉촉한 수분 광채',
    description:
      '속부터 채워지는 윤광으로 피부 결 자체의 투명도를 끌어올리는 맑은 광채 타입입니다. 에센셜 스킨 누더 쿠션 수막새 에디션으로 투명한 본연의 결을 완성해보세요.',
    swatchHex: '#5C7B76',
    recommendedProductId: 'nudy-cushion-sumaksae',
    recommendedOptionId: '19-fair',
    couponCode: 'HANGUL10',
  },
};

export const QUIZ_QUESTIONS = [
  {
    id: 'undertone',
    stepLabel: '첫 번째 결',
    question: '평소 가장 잘 어울린다고 느끼는 피부의 온도는 어떤 편인가요?',
    choices: [
      { id: 'cool', label: '맑고 환한 복숭아·매화빛', profileVote: 'saeroi-pink' as const },
      { id: 'warm', label: '차분하고 포근한 살구·상아빛', profileVote: 'asrai-coral' as const },
      { id: 'neutral', label: '맑고 투명하게 비치는 자연광', profileVote: 'iseul-celadon' as const },
    ],
  },
  {
    id: 'finish',
    stepLabel: '두 번째 결',
    question: '한글날 외출 시 가장 원하는 메이크업 마무리감은 무엇인가요?',
    choices: [
      { id: 'glow', label: '이슬 맺힌 듯 촉촉한 수분 광채', profileVote: 'iseul-celadon' as const },
      { id: 'satin', label: '결점 없이 단정히 정돈된 윤광', profileVote: 'asrai-coral' as const },
      { id: 'bloom', label: '입술과 볼에 피어나는 맑은 생기', profileVote: 'saeroi-pink' as const },
    ],
  },
];

export function formatKRW(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}
