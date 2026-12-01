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
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = assetPath.startsWith('/') ? assetPath.slice(1) : assetPath;
  return `${normalizedBase}${normalizedPath}`;
}

export const HERO_GALLERY = [
  {
    id: 'sumaksae-closed',
    label: '수맥새 더 커버 쿠션',
    image: withBase('/assets/aistudio/IMG_1172_3511cdad.jpeg'),
    alt: '정샘물 수맥새 더 커버 쿠션 한글날 에디션 팩트 외관 및 파운데이션 텍스처',
  },
  {
    id: 'sumaksae-nuder-closed',
    label: '수막새 스킨 누더 쿠션',
    image: withBase('/src/assets/images/sumaksae_nuder_closed_1796105278572.jpg'),
    alt: '정샘물 수막새 스킨 누더 쿠션 뚜껑 닫힌 외관',
  },
];

export const CRAFT_MEDIA = {
  image: withBase('/src/assets/images/craft_sumaksae_celadon_1794897107265.jpg'),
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
    image: withBase('/assets/aistudio/IMG_1173_891a2313.jpeg'),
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
    image: withBase('/src/assets/images/product_lip_edition_1794897105825.jpg'),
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
        image: withBase('/src/assets/images/lip_open_saeroi_pink_1795501658628.jpg'),
        imageAlt: '옥반지 글로이 립스틱 01 새로이 핑크 뚜껑 오픈 컷',
      },
      {
        id: 'asrai-coral',
        label: '02 아스라이 코랄',
        swatchHex: '#E26C52',
        image: withBase('/src/assets/images/lip_open_asrai_coral_1795501658912.jpg'),
        imageAlt: '옥반지 글로이 립스틱 02 아스라이 코랄 뚜껑 오픈 컷',
      },
    ],
  },
];

export function formatKRW(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}
