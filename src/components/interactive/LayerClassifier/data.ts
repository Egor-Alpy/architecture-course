import type { Card } from './types';

export const DEFAULT_CARDS: Card[] = [
  {
    id: 'card-1',
    code: 'class Order:\n    def apply_discount(self, percent: Decimal) -> None:\n        if percent > 50:\n            raise DomainError("discount too big")',
    lang: 'python',
    correct: 'domain',
    hint: 'Инвариант домена: скидка не больше 50%. Никаких HTTP, БД, фреймворков.',
    explanation:
      'Бизнес-инвариант живёт в Aggregate. Скидка — это часть контракта Order как сущности, а не сервиса.',
  },
  {
    id: 'card-2',
    code: 'class OrderStandardizeUseCase:\n    def __init__(self, normalizer: NormalizerPort, repo: ItemRepositoryPort):\n        ...\n    async def execute(self, msg: OrderItemMessage) -> None: ...',
    lang: 'python',
    correct: 'application',
    hint: 'Use case: получает Ports через DI, координирует несколько адаптеров.',
    explanation:
      'Application-слой оркестрирует сценарий. Знает только про Ports — не про конкретные реализации.',
  },
  {
    id: 'card-3',
    code: 'class ItemRepositoryPort(Protocol):\n    async def find_by_id(self, item_id: int) -> Item | None: ...\n    async def save(self, item: Item) -> None: ...',
    lang: 'python',
    correct: 'application',
    hint: 'Ловушка: интерфейс через Protocol. Где живут интерфейсы репозиториев?',
    explanation:
      'Port живёт рядом с use case (в Application), потому что use case диктует контракт. Реализация — в Infrastructure. Некоторые школы кладут Port в Domain — тоже допустимо.',
  },
  {
    id: 'card-4',
    code: 'self._client = httpx.AsyncClient(\n    timeout=60.0,\n    limits=httpx.Limits(max_connections=100),\n)',
    lang: 'python',
    correct: 'infrastructure',
    hint: 'HTTP-клиент — это техническая деталь.',
    explanation:
      'httpx.AsyncClient — конкретный инструмент. В Application-слое здесь была бы утечка технологии.',
  },
  {
    id: 'card-5',
    code: '@broker.subscriber(queue, exchange)\nasync def handle_order_item(\n    message: OrderItemMessage,\n    use_case: FromDishka[OrderStandardizeUseCase],\n) -> None:\n    await use_case.execute(message)',
    lang: 'python',
    correct: 'interface',
    hint: 'Точка входа сообщения из брокера.',
    explanation:
      'Message handler = транспортный слой. Достаёт use case из DI, передаёт данные. Логики нет.',
  },
  {
    id: 'card-6',
    code: '@dataclass(frozen=True)\nclass Money:\n    amount: Decimal\n    currency: Currency\n\n    def __add__(self, other: Money) -> Money:\n        if self.currency != other.currency:\n            raise DomainError()\n        return Money(self.amount + other.amount, self.currency)',
    lang: 'python',
    correct: 'domain',
    hint: 'Immutable, равенство по значению, содержит бизнес-логику.',
    explanation:
      'Value Object. Иммутабельный, сравнивается по значению, инкапсулирует правила складывания сумм.',
  },
  {
    id: 'card-7',
    code: 'class PostgresItemRepository(ItemRepositoryPort):\n    def __init__(self, session_factory: async_sessionmaker[AsyncSession]):\n        self._session_factory = session_factory\n\n    async def save(self, item: Item) -> None:\n        async with self._session_factory() as session:\n            ...',
    lang: 'python',
    correct: 'infrastructure',
    hint: 'Реализация порта через SQLAlchemy.',
    explanation:
      'Адаптер: реализует порт из Application через конкретную технологию (SQLAlchemy).',
  },
  {
    id: 'card-8',
    code: '@app.post("/orders")\nasync def create_order(\n    body: CreateOrderRequest,\n    use_case: FromDishka[CreateOrderUseCase],\n) -> CreateOrderResponse:\n    return await use_case.execute(body.to_command())',
    lang: 'python',
    correct: 'interface',
    hint: 'HTTP-эндпоинт.',
    explanation:
      'FastAPI-роут — тонкий transport-адаптер. Валидация DTO, вызов use case, возврат response model.',
  },
  {
    id: 'card-9',
    code: 'class OutgoingMessageMapper:\n    """Приводит StandardizedItem к формату matcher-service."""\n    def to_matcher_format(self, item: StandardizedItem) -> dict:\n        return {"raw": {...}, "values": [{...}]}',
    lang: 'python',
    correct: 'infrastructure',
    hint: 'Маппер знает про формат внешнего consumer.',
    explanation:
      'Формат конкретного consumer — infrastructure. Если бы этот код жил в use case, это была бы утечка транспортного контракта в бизнес-слой.',
  },
  {
    id: 'card-10',
    code: 'class ShippingPolicy:\n    """Как считается стоимость доставки в зависимости от веса и региона."""\n    def calculate(self, order: Order, region: Region) -> Money:\n        ...',
    lang: 'python',
    correct: 'domain',
    hint: 'Домен-сервис: правило пересекает несколько aggregate\'ов.',
    explanation:
      'Domain Service. Логика не помещается ни в Order, ни в Region в одиночку — но остаётся частью бизнес-правил, без внешних зависимостей.',
  },
];
