# architecture-course

Курс по архитектуре бэкенд-приложений: Clean, Hexagonal, DDD, Repository Pattern, CQRS, антипаттерны. 25 глав, 7 уровней прогрессии.

Русский язык. Уникальный дизайн (Phosphor Terminal — dark blue-black + phosphor green). Интерактивные упражнения через React islands. Static site.

## Стек

- **Astro 5** + **MDX** + Content Collections v2 с Zod-схемой.
- **Vanilla CSS + design tokens (oklch)** — без Tailwind (по политике проекта — уникальный дизайн, не generic AI).
- **React 19** для интерактивных виджетов (`LayerClassifier`, `Quiz`).
- **`@dnd-kit`** для drag-n-drop.
- **Shiki** с двойной темой и transformers для code highlighting.
- **pnpm 9**, **Node 22 LTS**.

## Установка

```bash
pnpm install
pnpm dev        # localhost:4321
pnpm build      # astro check + build → dist/
pnpm preview    # проверка production-билда
```

## Структура

```
src/
├── content/
│   ├── chapters/       # 25 глав (3 полных, 22 stub в первой волне)
│   ├── glossary/       # 18 терминов
│   └── library/        # ~40 канонических источников
├── components/
│   ├── mdx/            # Callout, CodeCompare, Definition, Quote, Term, Aside, Figure, Steps
│   ├── interactive/    # LayerClassifier (dnd), Quiz
│   ├── layout/         # Header, Sidebar, TOC, Footer, ThemeToggle, ChapterNav
│   └── ui/
├── layouts/            # BaseLayout, ChapterLayout, PageLayout
├── pages/              # landing, /toc, /chapters/[slug], /glossary, /library, /case-study
├── styles/             # tokens.css (Phosphor Terminal), reset, base, prose, code, utilities
└── lib/                # nav, reading-time, progress (LocalStorage)
```

## Итерация 1 — что сделано

- **Скаффолд**: layouts, дизайн-система, роутинг, DI компонентов в MDX.
- **3 полные главы**: `foundations`, `clean-architecture`, `repository-pattern`.
- **22 stub-главы** с TL;DR и списком источников — для навигации и оглавления.
- **Интерактивы**: `LayerClassifier` (drag-n-drop по слоям), `Quiz` (multi/single-choice с feedback).
- **Глоссарий**: 18 базовых терминов.
- **Библиотека**: ~40 канонических работ (Fowler, Evans, Martin, Cockburn, Vernon, Khorikov, Seemann...).
- **Case study**: анонимизированный разбор реального Python-микросервиса (без раскрытия исходного проекта).
- **LocalStorage**: прогресс чтения, quiz-scores, состояние интерактивов, тема.

## Итерация 2+ — roadmap

- **Волна 2**: главы 4–7 (архитектурные стили) + `CodeCompare` (React), `DependencyGraph`, `ArchitectureDiagram`, `RepositoryComparison`, `DecisionTree`.
- **Волна 3**: главы 8–11 (DDD) + `AggregateBoundaryBuilder`, `DomainVsDTOClassifier`, `TestPyramidExplorer`.
- **Волна 4**: главы 12–15 (персистентность), полный case study.
- **Волна 5**: главы 16–19 (async/messaging) + `CQRSFlowSimulator`.
- **Волна 6**: главы 20–22 (CQRS/ES) + `MigrationPathVisualizer`.
- **Волна 7**: главы 23–25 (тестирование, cross-cutting, анти-паттерны), английская локаль.

## Case study — анонимизация

Реальные сущности из исходного микросервиса переименованы для публикации:

| Реально | В курсе |
|--|--|
| `StandardizePositionUseCase` | `OrderStandardizeUseCase` |
| `TenderPositionMessage` | `OrderItemMessage` |
| `PositionAttributesRepositoryPort` | `ItemRepositoryPort` |
| `CatalogAPIAdapter` | `MarketplaceAdapter` |
| `candidates_selector` (consumer) | `matcher-service` |

## Дизайн

**Phosphor Terminal**: dark blue-black фон (`#0A0F14`), off-white текст, phosphor green (`#7FE0A2`) как единственный сигнальный цвет. Правило дисциплины — green только на CTA, focus rings, active nav, стрелках диаграмм и левой полосе callout. Body-links — underline + text-primary, без цветовой сигнализации.

Типографика: **Inter Variable** (body, кириллица), **JetBrains Mono Variable** (код + display заголовки).

## Как добавить главу

1. Создать `src/content/chapters/<order>-<slug>.mdx` с frontmatter (см. `src/content.config.ts` для схемы).
2. Обязательные поля: `title`, `order`, `level (1..7)`, `status ('draft' | 'in-review' | 'published')`, `description`, `tldr` (2–6 буллетов).
3. Опциональные: `sources`, `glossary`, `interactives`, `tags`.
4. Написать контент по шаблону: TL;DR → мотивация → теория → как правильно → как не надо → trade-offs → практика → в твоём же коде → дальнейшее чтение → quiz.

Через `getCollection('chapters')` глава автоматически появится в оглавлении, sidebar'е, и получит роут `/chapters/<slug>/`.
