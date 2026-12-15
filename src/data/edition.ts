export interface ProductOption {
  id: string;
  label: string;
  swatchHex?: string;
  image?: string;
  imageAlt?: string;
}

export interface Product {
  id: string;
  rank: number;
  name: string;
  englishSubtitle: string;
  metadataLine: string;
  availability: string;
  price: number;
  originalPrice?: number;
  image: string;
  imageAlt: string;
  description: string;
  craftNote: string;
  volume: string;
  options: ProductOption[];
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

export function withBase(assetPath: string): string {
  if (/^(https?:|data:|blob:)/.test(assetPath)) {
    return assetPath;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = assetPath.startsWith('/') ? assetPath.slice(1) : assetPath;
  return `${normalizedBase}${normalizedPath}`;
}

export interface HeroSlide {
  id: string;
  label: string;
  image: string;
  alt: string;
}

export const HERO_GALLERY: HeroSlide[] = [
  {
    id: 'sumaksae-duo-splash',
    label: '정샘물 수막새 쿠션 듀오',
    image: withBase('/src/assets/images/hero_duo_wide_panoramic_1797320790796.jpg'),
    alt: '정샘물 수막새 더 커버 쿠션과 에센셜 스킨 누더 쿠션 듀오 화보',
  },
];

export const CRAFT_MEDIA = {
  image: withBase('/src/assets/images/gift_package.png'),
  alt: '정샘물 백호 일러스트와 물결 양각이 담긴 한글날 한정 기프트 패키지 지함 박스와 쇼핑백',
};

export const AWARD_PLACARD = {
  image: withBase('/assets/aistudio/IMG_1493_4f19a6f2.png'),
  alt: '정샘물 2025년 고객신뢰도 1위 프리미엄 브랜드 대상 K-뷰티 브랜드 부문 포브스 플랜카드',
};

export const PRODUCTS: Product[] = [
  {
    id: 'cover-cushion-sumaksae',
    rank: 1,
    name: '수막새 더 커버 쿠션',
    englishSubtitle: 'Sumaksae The Cover Cushion',
    metadataLine: '한글날 한정 에디션',
    availability: '한정 수량',
    price: 38000,
    image: withBase('/src/assets/images/bestseller_cover_cushion_nosplash_1797318193878.jpg'),
    imageAlt: '정샘물 수막새 더 커버 쿠션 뚜껑 닫힌 외관',
    description:
      '수막새 연화문 양각 케이스에 촘촘한 밀착 커버 포뮬러를 담은 대표 쿠션입니다.',
    craftNote: '본품 14g + 리필 14g 포함',
    volume: '14g × 2',
    options: [
      {
        id: '19-fair',
        label: '19호 페어 라이트',
        swatchHex: '#F5E5DA',
        image: withBase('/src/assets/images/cover_open_19-fair.png'),
        imageAlt: '정샘물 수막새 더 커버 쿠션 19호 페어 라이트 내부 컬러',
      },
      {
        id: '21-nudy',
        label: '21호 라이트',
        swatchHex: '#EAD0BD',
        image: withBase('/src/assets/images/cover_open_21-nudy.png'),
        imageAlt: '정샘물 수막새 더 커버 쿠션 21호 라이트 내부 컬러',
      },
      {
        id: '23-medium',
        label: '23호 미디엄',
        swatchHex: '#D5AE8C',
        image: withBase('/src/assets/images/cover_open_23-medium.png'),
        imageAlt: '정샘물 수막새 더 커버 쿠션 23호 미디엄 내부 컬러',
      },
      {
        id: '25-deep',
        label: '25호 딥 샌드',
        swatchHex: '#B98A64',
        image: withBase('/src/assets/images/cover_open_25-deep.png'),
        imageAlt: '정샘물 수막새 더 커버 쿠션 25호 딥 샌드 내부 컬러',
      },
    ],
  },
  {
    id: 'nudy-cushion-sumaksae',
    rank: 2,
    name: '에센셜 스킨 누더 쿠션',
    englishSubtitle: 'Essential Skin Nuder Cushion',
    metadataLine: '한글날 한정 에디션',
    availability: '한정 수량',
    price: 38000,
    image: withBase('/src/assets/images/bestseller_nuder_closed_black_1797317139677.jpg'),
    imageAlt: '에센셜 스킨 누더 쿠션 뚜껑 닫힌 외관',
    description:
      '타고난 피부처럼 맑은 윤광과 자연스러운 커버력을 선사하는 정샘물 대표 쿠션에 수막새 연화문 양각 케이스를 더했습니다.',
    craftNote: '본품 14g + 리필 14g + 수막새 각인 퍼프 2매 포함',
    volume: '14g × 2',
    options: [
      {
        id: '19-fair',
        label: '19호 페어 라이트',
        swatchHex: '#F5E5DA',
        image: withBase('/src/assets/images/nuder_open_19-fair.png'),
        imageAlt: '에센셜 스킨 누더 쿠션 19호 페어 라이트 내부 컬러',
      },
      {
        id: '21-nudy',
        label: '21호 라이트',
        swatchHex: '#EAD0BD',
        image: withBase('/src/assets/images/nuder_open_21-nudy.png'),
        imageAlt: '에센셜 스킨 누더 쿠션 21호 라이트 내부 컬러',
      },
      {
        id: '23-medium',
        label: '23호 미디엄',
        swatchHex: '#D5AE8C',
        image: withBase('/src/assets/images/nuder_open_23-medium.png'),
        imageAlt: '에센셜 스킨 누더 쿠션 23호 미디엄 내부 컬러',
      },
      {
        id: '25-deep',
        label: '25호 딥 샌드',
        swatchHex: '#B98A64',
        image: withBase('/src/assets/images/nuder_open_25-deep.png'),
        imageAlt: '에센셜 스킨 누더 쿠션 25호 딥 샌드 내부 컬러',
      },
    ],
  },
  {
    id: 'celadon-serum-sumaksae',
    rank: 3,
    name: '달항아리 청자 광채 세럼',
    englishSubtitle: 'Celadon Moon-Jar Glow Serum',
    metadataLine: '한글날 한정 에디션',
    availability: '한정 수량',
    price: 27000,
    image: withBase('/src/assets/images/bestseller_celadon_serum_1797316701399.jpg'),
    imageAlt: '정샘물 달항아리 청자 광채 세럼',
    description:
      '고려 청자의 비색을 품은 달항아리 보틀에 고농축 윤기 보습 에센스를 담아 피부 속부터 맑은 광채를 채워주는 스페셜 세럼입니다.',
    craftNote: '유리 달항아리 스포이드 보틀 50ml',
    volume: '50ml',
    options: [
      {
        id: 'single',
        label: '50ml 단품',
        image: withBase('/src/assets/images/bestseller_celadon_serum_1797316701399.jpg'),
        imageAlt: '정샘물 달항아리 청자 광채 세럼 50ml',
      },
    ],
  },
  {
    id: 'baekja-serum-sumaksae',
    rank: 4,
    name: '달항아리 백자 수분 세럼',
    englishSubtitle: 'White Porcelain Moon-Jar Hydra Serum',
    metadataLine: '한글날 한정 에디션',
    availability: '한정 수량',
    price: 27000,
    image: withBase('/src/assets/images/bestseller_baekja_serum_1797316701577.jpg'),
    imageAlt: '정샘물 달항아리 백자 수분 세럼',
    description:
      '순백의 조선 백자 달항아리 실루엣에 맑은 수분 장벽 앰플을 담아 메이크업 전 피부를 촉촉하고 매끄럽게 정돈해 줍니다.',
    craftNote: '유리 달항아리 스포이드 보틀 50ml',
    volume: '50ml',
    options: [
      {
        id: 'single',
        label: '50ml 단품',
        image: withBase('/src/assets/images/bestseller_baekja_serum_1797316701577.jpg'),
        imageAlt: '정샘물 달항아리 백자 수분 세럼 50ml',
      },
    ],
  },
];

export const REFILL_SET_PRODUCTS: Product[] = [
  {
    id: 'celadon-serum-refill-set',
    rank: 1,
    name: '달항아리 청자 광채 세럼 리필 기획세트',
    englishSubtitle: 'Celadon Moon-Jar Glow Serum Refill Gift Set',
    metadataLine: '한글날 한정 에디션',
    availability: '리필 기획세트',
    price: 28000,
    image: withBase('/src/assets/images/celadon_refill_set.png'),
    imageAlt: '정샘물 달항아리 청자 광채 세럼 리필 기획세트',
    description:
      '고려 청자 달항아리 본품 50ml와 리필, 에센셜 물 토너 미니어처 2종, 화이트 타이거 지함 패키지를 함께 구성한 특별 리필 기획세트입니다.',
    craftNote: '본품 50ml + 리필 + 에센셜 물 토너 2종 · 화이트 타이거 지함',
    volume: '50ml + 리필 · 증정 2종',
    options: [
      {
        id: 'celadon-refill-standard',
        label: '리필 기획세트',
        image: withBase('/src/assets/images/celadon_refill_set.png'),
        imageAlt: '정샘물 달항아리 청자 광채 세럼 리필 기획세트',
      },
    ],
  },
  {
    id: 'baekja-serum-refill-set',
    rank: 2,
    name: '달항아리 백자 수분 세럼 리필 기획세트',
    englishSubtitle: 'White Porcelain Moon-Jar Hydra Serum Refill Gift Set',
    metadataLine: '한글날 한정 에디션',
    availability: '리필 기획세트',
    price: 28000,
    image: withBase('/src/assets/images/baekja_refill_set.png'),
    imageAlt: '정샘물 달항아리 백자 수분 세럼 리필 기획세트',
    description:
      '조선 백자 달항아리 본품 50ml와 리필, 에센셜 물 토너 미니어처 2종, 화이트 타이거 지함 패키지를 함께 구성한 특별 리필 기획세트입니다.',
    craftNote: '본품 50ml + 리필 + 에센셜 물 토너 2종 · 화이트 타이거 지함',
    volume: '50ml + 리필 · 증정 2종',
    options: [
      {
        id: 'baekja-refill-standard',
        label: '리필 기획세트',
        image: withBase('/src/assets/images/baekja_refill_set.png'),
        imageAlt: '정샘물 달항아리 백자 수분 세럼 리필 기획세트',
      },
    ],
  },
];

export const PROMO_DUO_PRODUCT: Product = {
  id: 'moonjar-serum-duo-set',
  rank: 5,
  name: '달항아리 세럼 50ml + 듀오세트',
  englishSubtitle: 'Moon-Jar Serum 50ml Duo Special Set',
  metadataLine: '특별 기획세트 · SALE',
  availability: '스페셜 기프트 증정',
  price: 49900,
  originalPrice: 54000,
  image: withBase('/src/assets/images/promo_duo_editorial_sale.png'),
  imageAlt: '정샘물 달항아리 세럼 50ml 듀오세트 및 스페셜 기프트 기획세트',
  description:
    '달항아리 청자 광채 세럼 50ml와 달항아리 백자 수분 세럼 50ml 본품 듀오 구성에 스페셜 기프트 미니어처 2종과 화이트 타이거 지함 박스를 함께 담은 한정 기획세트입니다.',
  craftNote: '50ml × 2 본품 + 스페셜 기프트 2종 증정 (정상가 54,000원 → 세일가 49,900원)',
  volume: '50ml × 2 + 증정 2종',
  options: [
    {
      id: 'duo-standard',
      label: '듀오세트 기본 구성',
      image: withBase('/src/assets/images/promo_duo_editorial_sale.png'),
      imageAlt: '달항아리 세럼 50ml 듀오세트 기본 구성',
    },
    {
      id: 'duo-gift-wrap',
      label: '선물용 지함 포장 포함',
      image: withBase('/src/assets/images/promo_duo_editorial_sale.png'),
      imageAlt: '달항아리 세럼 50ml 듀오세트 선물용 지함 포장',
    },
  ],
};

export function formatKRW(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}
