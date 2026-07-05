export type Layer = 'domain' | 'application' | 'infrastructure' | 'interface';

export interface Card {
  id: string;
  code: string;
  lang?: string;
  correct: Layer;
  hint: string;
  explanation: string;
}

export interface LayerInfo {
  id: Layer;
  label: string;
  short: string;
  description: string;
}

export const LAYERS: LayerInfo[] = [
  {
    id: 'domain',
    label: 'Domain',
    short: '01',
    description:
      'Ядро бизнес-правил. Не знает про фреймворки, БД, HTTP. Entities, Value Objects, Aggregates, Domain Services.',
  },
  {
    id: 'application',
    label: 'Application',
    short: '02',
    description:
      'Оркестрация бизнес-сценариев. Use Cases и Ports (интерфейсы для внешних систем). Не знает про UI и БД конкретно.',
  },
  {
    id: 'infrastructure',
    label: 'Infrastructure',
    short: '03',
    description:
      'Адаптеры к внешнему миру: БД, HTTP-клиенты, брокеры, ORM, файловая система.',
  },
  {
    id: 'interface',
    label: 'Interface',
    short: '04',
    description:
      'Точки входа: HTTP-контроллеры, message handlers, CLI, GraphQL resolvers. Транспортный слой.',
  },
];
