export type PlotStatus = 'available' | 'reserved' | 'sold';

export interface PlotItem {
  id: string;
  locationId: string;
  title: string;
  shortTitle: string;
  address: string;
  cadastre: string;
  price: number;
  areaSotok: number;
  areaSqm: number;
  landUse: string;
  status: PlotStatus;
  statusNote: string;
  /** [longitude, latitude] */
  coords: [number, number];
  /** Optional real boundary polygon in [lon, lat][] */
  polygon?: [number, number][];
  /** Optional adjacent available plot polygon */
  adjacentPolygon?: [number, number][];
  adjacentNote?: string;
  communications: {
    gas: string;
    electricity: string;
    road: string;
  };
  documents: string[];
  highlights: string[];
  description: string;
  photos: { src: string; caption: string }[];
}

export interface LocationItem {
  id: string;
  name: string;
  shortName: string;
  district: string;
  direction: string;
  driveTime: string;
  /** [longitude, latitude] */
  coords: [number, number];
  zoom: number;
  pitch: number;
  bearing: number;
  summary: string;
  features: string[];
  coverPhoto: string;
  plots: PlotItem[];
}

export const SITE_CONFIG = {
  brand: 'Ваш участок в Казани',
  subtitle: 'Прямая продажа земли с документами',
  phoneDisplay: '8 937 528-07-88',
  phoneHref: 'tel:+79375280788',
  whatsappPhone: '79375280788',
  telegramUrl: 'https://t.me/+79375280788',
  /** Overview map center around Kazan and suburbs [lon, lat] */
  overviewCenter: [49.14, 55.83] as [number, number],
  overviewZoom: 9.7,
};

export const LOCATIONS: LocationItem[] = [
  {
    id: 'borisoglebskoe',
    name: 'Борисоглебское',
    shortName: 'Торфяная',
    district: 'Казань, Авиастроительный район',
    direction: 'Черта города',
    driveTime: '15 мин до м. Авиастроительная',
    coords: [49.15195, 55.86995],
    zoom: 16.6,
    pitch: 42,
    bearing: -12,
    summary:
      'Жилой массив в черте Казани с городской пропиской, конечной остановкой автобуса № 42 и готовой социальной инфраструктурой.',
    features: [
      'Городская прописка',
      'Автобус № 42 в шаговой доступности',
      'Газ и электричество по улице',
      'Магазины, амбулатория, мечеть и школа рядом',
    ],
    coverPhoto: './photos/torfyanaya/01-road-view.jpg',
    plots: [
      {
        id: 'torfyanaya-373',
        locationId: 'borisoglebskoe',
        title: 'ул. Торфяная, 2В',
        shortTitle: 'Торфяная, 2В',
        address: 'г. Казань, Авиастроительный район, ж/м Борисоглебское, ул. Торфяная, 2В',
        cadastre: '16:50:330136:373',
        price: 2490000,
        areaSotok: 4.34,
        areaSqm: 434,
        landUse: 'Земли населённых пунктов (ЛПХ / жилая застройка)',
        status: 'available',
        statusNote: 'Свободен, без обременений',
        coords: [49.15195, 55.86995],
        polygon: [
          [49.151673, 55.86995],
          [49.151838, 55.869842],
          [49.151919, 55.869861],
          [49.151954, 55.869865],
          [49.152158, 55.869906],
          [49.152029, 55.870079],
          [49.151673, 55.86995],
        ],
        adjacentPolygon: [
          [49.152029, 55.870079],
          [49.152158, 55.869906],
          [49.152438, 55.869974],
          [49.152294, 55.870171],
          [49.152223, 55.870149],
          [49.152029, 55.870079],
        ],
        adjacentNote:
          'Рядом доступен смежный участок 16:50:330136:374 (тоже 4,34 сотки, ул. Торфяная, 2Ж) - можно объединить в 8,68 сотки.',
        communications: {
          gas: 'По улице',
          electricity: 'По границе участка',
          road: 'Подъезд до участка, рядом асфальт',
        },
        documents: [
          'Выписка ЕГРН без обременений',
          'Свободная застройка без обязательного подряда',
          'Быстрый выход на сделку',
        ],
        highlights: [
          'Самое доступное предложение в Борисоглебском - соседние участки на Торфяной стоят от 6 млн ₽',
          'Городская прописка и 15 минут на авто до метро «Авиастроительная»',
          'Возможна покупка двух смежных участков вместе (8,68 сотки)',
          'В посёлке «Пятёрочка», педиатрическое отделение, мечеть и остановка автобуса № 42',
        ],
        description:
          'Ровный участок в черте Казани для строительства жилого дома. Соседи по улице живут круглый год. Коммуникации проходят рядом с границей, на карте показаны точные контуры участка и смежного участка 2Ж.',
        photos: [
          { src: './photos/torfyanaya/01-road-view.jpg', caption: 'Вид на участок с подъездной дороги и контур границ' },
          { src: './photos/torfyanaya/02-aerial.jpg', caption: 'Вид сверху на участок и застроенную улицу' },
          { src: './photos/torfyanaya/03-neighbors.jpg', caption: 'Участок и жилые дома по соседству' },
          { src: './photos/torfyanaya/04-street.jpg', caption: 'Подъездная дорога по ул. Торфяная' },
        ],
      },
    ],
  },
  {
    id: 'obuhovo',
    name: 'д. Обухово, КП «Нурлы»',
    shortName: 'Обухово',
    district: 'Лаишевский район, Сокуровское с/п',
    direction: 'Лаишевское направление',
    driveTime: '20-25 мин до Казани по обходу Сокуры',
    coords: [49.438625, 55.628923],
    zoom: 15.6,
    pitch: 42,
    bearing: 16,
    summary:
      'Просторный коттеджный массив в 2 км от новой развязки «Обход с. Сокуры» - быстрый выезд в Казань без пробок. Рядом КП «Урман», лесополоса и река Мёша.',
    features: [
      '2 км до новой объездной «Обход с. Сокуры»',
      '1,3 км до реки Мёша и лесного массива',
      '200 м до асфальтированной трассы 16К-1822',
      'Газ, электричество и дороги из асфальтовой крошки',
    ],
    coverPhoto: './photos/obuhovo/01-street.jpg',
    plots: [
      {
        id: 'obuhovo-4284',
        locationId: 'obuhovo',
        title: 'ул. Звёздная',
        shortTitle: 'Обухово, 10 сот.',
        address: 'Лаишевский район, д. Обухово, КП «Нурлы», ул. Звёздная',
        cadastre: '16:24:240301:4284',
        price: 2450000,
        areaSotok: 10,
        areaSqm: 1000,
        landUse: 'Земли населённых пунктов, ИЖС',
        status: 'available',
        statusNote: 'Свободен, ровный 10 соток',
        coords: [49.438625, 55.628923],
        communications: {
          gas: 'Проведён по посёлку',
          electricity: 'Столбы вдоль улицы',
          road: 'Асфальтовая крошка, 200 м до асфальта',
        },
        documents: [
          'Собственность, земли населённых пунктов ИЖС',
          'Без обязательного подряда и комиссии',
          'Готов к сделке',
        ],
        highlights: [
          'Всего 2 км до развязки «Обход с. Сокуры» - дорога в Казань без пробок',
          'Полноценные 10 соток правильной формы - хватит на дом, баню и сад',
          'Выгоднее соседнего КП «Урман», где участки 10 соток стоят 2,75-3,9 млн ₽',
          'Рядом река Мёша (~1,3 км), лесополоса, в Сокурах школы, сады и магазины',
        ],
        description:
          'Ровный участок ИЖС площадью 10 соток на ул. Звёздной. Удобный заезд с трассы 16К-1822, по соседству уже строятся и живут дома. Подходит как для собственного дома, так и для застройщика.',
        photos: [
          { src: './photos/obuhovo/01-street.jpg', caption: 'Улица, ровный подъезд и зелёный массив' },
          { src: './photos/obuhovo/02-aerial.jpg', caption: 'Расположение участка сверху' },
          { src: './photos/obuhovo/03-utils.jpg', caption: 'Линия электропередач и соседние дома' },
          { src: './photos/obuhovo/04-forest.jpg', caption: 'Вид на участок и лесополосу' },
        ],
      },
    ],
  },
  {
    id: 'lesnoe-ozero',
    name: 'КП «Лесное Озеро»',
    shortName: 'Лесное Озеро',
    district: 'Зеленодольский район, с. Большие Кургузи',
    direction: 'Северо-запад (М-7 / Раифа)',
    driveTime: '35-40 мин от Горьковского шоссе',
    coords: [48.8432, 55.9838],
    zoom: 14.4,
    pitch: 40,
    bearing: -8,
    summary:
      'Экологически чистый посёлок рядом с Раифским заповедником и живописными озёрами. Удобный подъезд с двух сторон: с трассы М-7 через д. Ивановское или через Раифу и Большие Ключи.',
    features: [
      'Рядом Раифский лес и чистые озёра',
      'Заезд с двух сторон (М-7 и Зеленодольская трасса)',
      'Газ по улицам, щебёночные дороги до участков',
      'Готовые ГПЗУ и разрешения на строительство',
    ],
    coverPhoto: './photos/lesnoe-ozero/01-lake.jpg',
    plots: [
      {
        id: 'lesnoe-1291',
        locationId: 'lesnoe-ozero',
        title: 'ул. Просторная, 37',
        shortTitle: 'Просторная, 37',
        address: 'Зеленодольский район, с. Большие Кургузи, КП «Лесное Озеро», ул. Просторная, 37',
        cadastre: '16:20:060702:1291',
        price: 850000,
        areaSotok: 7,
        areaSqm: 700,
        landUse: 'Земли населённых пунктов, ИЖС',
        status: 'available',
        statusNote: 'Свободен, ГПЗУ и уведомление',
        coords: [48.845768, 55.982121],
        communications: {
          gas: 'Проходит по улице',
          electricity: 'Рядом с участком',
          road: 'Хорошая щебёночная дорога до участка',
        },
        documents: [
          'ГПЗУ получен',
          'Уведомление о соответствии на строительство дома на руках',
          'Без обязательного подряда и посредников',
        ],
        highlights: [
          'Центральный микрорайон посёлка, удобный подъезд',
          'Сухой участок, расположен выше дороги - вода уходит на улицу',
          'Можно сразу начинать стройку: ГПЗУ и уведомление уже оформлены',
          'Рядом магазины («Пятёрочка»), школа, аптека, мечеть и остановка транспорта',
        ],
        description:
          'Участок 7 соток ИЖС в центральном микрорайоне КП «Лесное Озеро». Сухой рельеф выше уровня дороги, отсыпанный подъезд, газ по улице и полный комплект документов к началу строительства.',
        photos: [
          { src: './photos/lesnoe-ozero/01-lake.jpg', caption: 'Лесное озеро рядом с посёлком' },
          { src: './photos/lesnoe-ozero/02-birches.jpg', caption: 'Берег озера и берёзовая роща' },
          { src: './photos/lesnoe-ozero/04-road.jpg', caption: 'Лесная дорога вдоль водоёма' },
        ],
      },
      {
        id: 'lesnoe-876',
        locationId: 'lesnoe-ozero',
        title: 'ул. Туполева, 73',
        shortTitle: 'Туполева, 73',
        address: 'Зеленодольский район, с. Большие Кургузи, КП «Лесное Озеро», ул. Туполева, 73',
        cadastre: '16:20:060702:876',
        price: 1090000,
        areaSotok: 10.24,
        areaSqm: 1024,
        landUse: 'Земли населённых пунктов, ИЖС',
        status: 'available',
        statusNote: 'Свободен, с забором и ГПЗУ',
        coords: [48.839655, 55.985429],
        communications: {
          gas: 'Проходит по улице',
          electricity: 'Рядом с участком',
          road: 'Щебёночная дорога прямо до участка',
        },
        documents: [
          'ГПЗУ получен',
          'Разрешение на строительство на руках',
          'Без подряда и комиссии',
        ],
        highlights: [
          'Большая площадь 10,24 сотки - хватит на дом, баню и зону отдыха',
          'С одной стороны уже установлен забор (экономия около 200 тыс. ₽ на старте)',
          'Микрорайон Озёрный - рядом озеро и лесной массив Раифского заповедника',
          'Соседи уже построились и живут круглый год',
        ],
        description:
          'Просторный участок 10,24 сотки ИЖС в микрорайоне Озёрный. По одной стороне стоит готовый забор от соседа, оформлены ГПЗУ и разрешение на строительство - можно заходить на стройку сразу после сделки.',
        photos: [
          { src: './photos/lesnoe-ozero/03-shore.jpg', caption: 'Озеро в микрорайоне Озёрный' },
          { src: './photos/lesnoe-ozero/01-lake.jpg', caption: 'Природа и водоём рядом с посёлком' },
          { src: './photos/lesnoe-ozero/02-birches.jpg', caption: 'Лесной массив по границе посёлка' },
        ],
      },
    ],
  },
  {
    id: 'bernovye-kovali',
    name: 'д. Берновые Ковали',
    shortName: 'Берновые Ковали',
    district: 'Высокогорский район, Бишнинское с/п',
    direction: 'Северное направление (М-7)',
    driveTime: '20 мин до северного въезда в Казань',
    coords: [49.035433, 55.996062],
    zoom: 15.6,
    pitch: 42,
    bearing: 10,
    summary:
      'Современный обжитой коттеджный посёлок в Высокогорском районе с асфальтированными дорогами, газом и живой природой вокруг: рядом лес и озеро.',
    features: [
      'Асфальтовая дорога прямо по улице',
      'Газ и электричество проведены',
      'Рядом озеро и зелёные холмы',
      'Готовые ГПЗУ и уведомление о строительстве',
    ],
    coverPhoto: './photos/bernovye-kovali/01-asphalt.jpg',
    plots: [
      {
        id: 'bernovye-1589',
        locationId: 'bernovye-kovali',
        title: 'ул. Осокинская, 111',
        shortTitle: 'Осокинская, 111',
        address: 'Высокогорский район, д. Берновые Ковали, ул. Осокинская, з/у 111',
        cadastre: '16:20:070602:1589',
        price: 1590000,
        areaSotok: 5.2,
        areaSqm: 520,
        landUse: 'Земли населённых пунктов, ИЖС',
        status: 'available',
        statusNote: 'Свободен, ГПЗУ и уведомление',
        coords: [49.035433, 55.996062],
        communications: {
          gas: 'По улице',
          electricity: 'Столбы вдоль улицы',
          road: 'Новый асфальт с отсыпанными обочинами',
        },
        documents: [
          'ГПЗУ получен',
          'Уведомление о соответствии № 262-2024 на руках',
          'Без обязательного подряда',
        ],
        highlights: [
          'Самая доступная цена на готовый к стройке участок в посёлке',
          'Новый асфальт до улицы и жилые дома по соседству',
          'ГПЗУ и уведомление о соответствии уже оформлены - экономия времени на старте',
          'Открыто и честно: первая линия через дорогу от сельского кладбища (~60-70 м), это уже учтено в сниженной цене',
        ],
        description:
          'Компактный участок 5,2 сотки ИЖС с полным комплектом разрешительных документов для быстрого старта строительства. Отличный подъезд по новому асфальту, рядом озеро и лесной массив.',
        photos: [
          { src: './photos/bernovye-kovali/01-asphalt.jpg', caption: 'Асфальтированная дорога и зелёные холмы' },
          { src: './photos/bernovye-kovali/02-houses.jpg', caption: 'Улица и построенные дома в посёлке' },
          { src: './photos/bernovye-kovali/03-village.jpg', caption: 'Застройка посёлка Берновые Ковали' },
          { src: './photos/bernovye-kovali/04-aerial.jpg', caption: 'Вид сверху на участок 1589' },
          { src: './photos/bernovye-kovali/05-lake.jpg', caption: 'Озеро и лес рядом с посёлком' },
        ],
      },
    ],
  },
];

export const ALL_PLOTS: PlotItem[] = LOCATIONS.flatMap((loc) => loc.plots);

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
}

export function formatShortPrice(value: number): string {
  if (value >= 1_000_000) {
    const mln = value / 1_000_000;
    return `${mln.toFixed(2).replace('.', ',').replace(/,?0+$/, '')} млн ₽`;
  }
  return `${Math.round(value / 1000)} тыс. ₽`;
}

export function formatPricePerSotka(price: number, sotok: number): string {
  const per = Math.round(price / sotok / 1000);
  return `${new Intl.NumberFormat('ru-RU').format(per)} тыс. ₽ за сотку`;
}

export function getYandexMapsUrl(coords: [number, number]): string {
  const [lon, lat] = coords;
  return `https://yandex.ru/maps/?pt=${lon},${lat}&z=16&l=sat,skl`;
}

export function getWhatsAppUrl(plot?: PlotItem, location?: LocationItem): string {
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const text = plot
    ? `Здравствуйте! Интересует участок ${location?.name ?? ''}, ${plot.title} (${plot.areaSotok} сот., кадастр ${plot.cadastre}, ${formatPrice(plot.price)}). ${url}`
    : `Здравствуйте! Смотрю ваш каталог земельных участков в Казани. Подскажите по актуальным вариантам.`;
  return `https://wa.me/${SITE_CONFIG.whatsappPhone}?text=${encodeURIComponent(text)}`;
}
