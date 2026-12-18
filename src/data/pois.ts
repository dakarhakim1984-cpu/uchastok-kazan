export type PoiKind = 'shop' | 'edu' | 'mosque' | 'med' | 'bus';

export interface InfraPoi {
  id: string;
  label: string;
  kind: PoiKind;
  /** [longitude, latitude] */
  coords: [number, number];
}

export const INFRASTRUCTURE_POIS: InfraPoi[] = [
  // Борисоглебское (ул. Торфяная)
  { id: 'bor-5ka', label: 'Пятёрочка', kind: 'shop', coords: [49.127336, 55.876723] },
  { id: 'bor-bus42', label: 'Конечная авт. 42', kind: 'bus', coords: [49.148216, 55.879588] },
  { id: 'bor-mosque', label: 'Мечеть «Өмет»', kind: 'mosque', coords: [49.150285, 55.875806] },

  // д. Обухово и с. Сокуры
  { id: 'obu-5ka-1', label: 'Пятёрочка', kind: 'shop', coords: [49.443857, 55.600436] },
  { id: 'obu-verny', label: 'Верный', kind: 'shop', coords: [49.452802, 55.60781] },
  { id: 'obu-5ka-sok', label: 'Пятёрочка (Сокуры)', kind: 'shop', coords: [49.399493, 55.618508] },
  { id: 'obu-magnit', label: 'Магнит', kind: 'shop', coords: [49.403798, 55.615544] },
  { id: 'obu-school', label: 'Лицей им. Державина', kind: 'edu', coords: [49.393224, 55.620064] },
  { id: 'obu-kinder', label: 'Детский сад', kind: 'edu', coords: [49.389408, 55.620887] },
  { id: 'obu-pharm', label: 'Аптека Фармленд', kind: 'med', coords: [49.3958, 55.620387] },
  { id: 'obu-fap', label: 'Медпункт (ФАП)', kind: 'med', coords: [49.394686, 55.619815] },
  { id: 'obu-mosque', label: 'Мечеть (Сокуры)', kind: 'mosque', coords: [49.398419, 55.617432] },

  // КП «Лесное Озеро» (Большие Кургузи / Большие Ключи)
  { id: 'les-5ka', label: 'Пятёрочка (Б. Ключи)', kind: 'shop', coords: [48.804564, 55.980988] },
  { id: 'les-kinder', label: 'Детский сад «Рябинка»', kind: 'edu', coords: [48.806218, 55.980211] },
  { id: 'les-school-bk', label: 'Школа (Б. Ключи)', kind: 'edu', coords: [48.80694, 55.98169] },
  { id: 'les-school-kurg', label: 'Кургузинская школа', kind: 'edu', coords: [48.840687, 56.01433] },
  { id: 'les-pharm', label: 'Аптека', kind: 'med', coords: [48.814406, 55.980771] },
  { id: 'les-mosque', label: 'Мечеть', kind: 'mosque', coords: [48.813723, 55.98345] },
  { id: 'les-bus-kurg', label: 'Ост. Кургузи', kind: 'bus', coords: [48.844418, 56.001349] },
  { id: 'les-bus-bk', label: 'Ост. Большие Ключи', kind: 'bus', coords: [48.808831, 55.980546] },

  // д. Берновые Ковали (рядом Шигали / Озёрный)
  { id: 'ber-magnit', label: 'Магнит (Шигали)', kind: 'shop', coords: [49.036709, 55.970483] },
  { id: 'ber-school', label: 'Озёрная школа', kind: 'edu', coords: [49.038429, 55.942291] },

  // с. Высокая Гора и д. Эстачи
  { id: 'vg-5ka', label: 'Пятёрочка (В. Гора)', kind: 'shop', coords: [49.319963, 55.906064] },
  { id: 'vg-school3', label: 'Школа № 3', kind: 'edu', coords: [49.319279, 55.916686] },
  { id: 'vg-school4', label: 'Школа № 4', kind: 'edu', coords: [49.326641, 55.90545] },
  { id: 'vg-school5', label: 'Школа № 5', kind: 'edu', coords: [49.328292, 55.894311] },
  { id: 'vg-school6', label: 'Школа № 6', kind: 'edu', coords: [49.313788, 55.890281] },
  { id: 'vg-kinder', label: 'Детский сад «Сандугач»', kind: 'edu', coords: [49.327606, 55.906594] },
  { id: 'est-kinder', label: 'Детский сад «Шаян» (Эстачи)', kind: 'edu', coords: [49.352792, 55.871214] },
];
