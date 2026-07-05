export const SITE_TITLE = 'Архитектура бэкенда';
export const SITE_TAGLINE = 'Курс о том, что работает, что не работает, и почему';
export const SITE_DESCRIPTION =
  '25 глав о Clean Architecture, Hexagonal, DDD, Repository Pattern и антипаттернах. С разбором реального кода.';
export const SITE_URL = 'https://architecture-course.local';
export const DEFAULT_LOCALE = 'ru';

export const LEVELS = [
  { id: 1, title: 'Фундамент', subtitle: 'Метрики и принципы' },
  { id: 2, title: 'Стили', subtitle: 'Архитектурные подходы' },
  { id: 3, title: 'DDD', subtitle: 'Domain-Driven Design' },
  { id: 4, title: 'Персистентность', subtitle: 'Данные и репозитории' },
  { id: 5, title: 'Асинхронность', subtitle: 'Messaging и распределённость' },
  { id: 6, title: 'Продвинутые', subtitle: 'CQRS, Event Sourcing' },
  { id: 7, title: 'Культура', subtitle: 'Тесты и антипаттерны' },
] as const;

export type LevelId = (typeof LEVELS)[number]['id'];
