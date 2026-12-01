import { withBase } from './edition';

export interface SumaksaeMotif {
  id: string;
  name: string;
  subtitle: string;
  image: string;
}

export const SUMAKSAE_MOTIFS: SumaksaeMotif[] = [
  {
    id: 'smile',
    name: '얼굴무늬 수막새',
    subtitle: '신라 천년의 미소',
    image: withBase('/src/assets/images/sumaksae_lotus_smile_1796105007296.jpg'),
  },
  {
    id: 'lotus',
    name: '연화문 수막새',
    subtitle: '맑은 여덟 잎 연꽃',
    image: withBase('/src/assets/images/sumaksae_lotus_blossom_1796105006644.jpg'),
  },
  {
    id: 'cloud',
    name: '비색 운문 수막새',
    subtitle: '상서로운 구름 결',
    image: withBase('/src/assets/images/sumaksae_cloud_scroll_1796105007695.jpg'),
  },
  {
    id: 'plum',
    name: '매화문 수막새',
    subtitle: '고운빛 다섯 잎 매화',
    image: withBase('/src/assets/images/sumaksae_plum_flower_1796105008009.jpg'),
  },
  {
    id: 'phoenix',
    name: '쌍조문 수막새',
    subtitle: '길상을 품은 한 쌍',
    image: withBase('/src/assets/images/sumaksae_phoenix_pair_1796105008485.jpg'),
  },
  {
    id: 'arabesque',
    name: '당초 물결문 수막새',
    subtitle: '이어지는 생명의 선',
    image: withBase('/src/assets/images/sumaksae_wave_arabesque_1796105009474.jpg'),
  },
];
