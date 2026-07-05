import { useEffect, useMemo, useState, type DragEvent } from 'react';
import { LAYERS, type Card, type Layer, type LayerInfo } from './types';
import { DEFAULT_CARDS } from './data';
import styles from './styles.module.css';

/*
 * Native HTML5 drag-n-drop. Стабильно во всех современных браузерах,
 * ноль зависимостей от dnd-библиотек.
 */

type CardMap = Record<string, Layer | 'pool'>;
type ZoneId = Layer | 'pool';

interface Props {
  id?: string;
}

const STORAGE_KEY_PREFIX = 'ac:layer-classifier:';
const DATA_KEY = 'application/x-card-id';

function loadState(id: string): CardMap | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFIX + id);
    if (!raw) return null;
    return JSON.parse(raw) as CardMap;
  } catch {
    return null;
  }
}

function saveState(id: string, state: CardMap): void {
  try {
    localStorage.setItem(STORAGE_KEY_PREFIX + id, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export default function LayerClassifier({ id = 'default' }: Props) {
  const cards = DEFAULT_CARDS;

  const [placement, setPlacement] = useState<CardMap>(() => {
    const initial: CardMap = {};
    for (const c of cards) initial[c.id] = 'pool';
    return initial;
  });
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overZone, setOverZone] = useState<ZoneId | null>(null);
  const [checked, setChecked] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = loadState(id);
    if (saved) setPlacement(saved);
    setHydrated(true);
  }, [id]);

  useEffect(() => {
    if (hydrated) saveState(id, placement);
  }, [id, placement, hydrated]);

  const cardsByLocation: Record<ZoneId, Card[]> = useMemo(() => {
    const groups: Record<ZoneId, Card[]> = {
      pool: [],
      domain: [],
      application: [],
      infrastructure: [],
      interface: [],
    };
    for (const c of cards) {
      const loc = (placement[c.id] ?? 'pool') as ZoneId;
      groups[loc].push(c);
    }
    return groups;
  }, [cards, placement]);

  const stats = useMemo(() => {
    let placed = 0;
    let correct = 0;
    for (const c of cards) {
      const loc = placement[c.id];
      if (loc && loc !== 'pool') {
        placed += 1;
        if (loc === c.correct) correct += 1;
      }
    }
    return { placed, correct, total: cards.length };
  }, [cards, placement]);

  const handleCardDragStart = (e: DragEvent<HTMLDivElement>, cardId: string) => {
    e.dataTransfer.setData(DATA_KEY, cardId);
    e.dataTransfer.effectAllowed = 'move';
    setActiveId(cardId);
  };

  const handleCardDragEnd = () => {
    setActiveId(null);
    setOverZone(null);
  };

  const handleZoneDragOver = (e: DragEvent<HTMLDivElement>, zone: ZoneId) => {
    if (!activeId) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (overZone !== zone) setOverZone(zone);
  };

  const handleZoneDragLeave = (e: DragEvent<HTMLDivElement>, zone: ZoneId) => {
    // Ignore leave events that go to child elements — only reset on real exit.
    const related = e.relatedTarget as Node | null;
    if (related && e.currentTarget.contains(related)) return;
    setOverZone((prev) => (prev === zone ? null : prev));
  };

  const handleZoneDrop = (e: DragEvent<HTMLDivElement>, zone: ZoneId) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData(DATA_KEY);
    if (!cardId) return;
    setChecked(false);
    setPlacement((prev) => ({ ...prev, [cardId]: zone }));
    setActiveId(null);
    setOverZone(null);
  };

  const reset = () => {
    const initial: CardMap = {};
    for (const c of cards) initial[c.id] = 'pool';
    setPlacement(initial);
    setChecked(false);
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <div>
          <p className={styles.eyebrow}>Практика</p>
          <h3 className={styles.title}>Разложите код по слоям</h3>
          <p className={styles.lead}>
            Захватите карточку и перетащите в один из четырёх слоёв. Затем нажмите
            «Проверить».
          </p>
        </div>
        <div className={styles.stats}>
          <span className={styles.statBig}>
            {stats.placed}
            <span className={styles.statSep}>/</span>
            {stats.total}
          </span>
          <span className={styles.statLabel}>размещено</span>
        </div>
      </div>

      <div className={styles.grid}>
        <PoolZone
          cards={cardsByLocation.pool}
          checked={checked}
          activeId={activeId}
          isOver={overZone === 'pool'}
          onDragStart={handleCardDragStart}
          onDragEnd={handleCardDragEnd}
          onZoneDragOver={handleZoneDragOver}
          onZoneDragLeave={handleZoneDragLeave}
          onZoneDrop={handleZoneDrop}
        />
        <div className={styles.bins}>
          {LAYERS.map((layer) => (
            <BinZone
              key={layer.id}
              layer={layer}
              cards={cardsByLocation[layer.id]}
              checked={checked}
              activeId={activeId}
              isOver={overZone === layer.id}
              onDragStart={handleCardDragStart}
              onDragEnd={handleCardDragEnd}
              onZoneDragOver={handleZoneDragOver}
              onZoneDragLeave={handleZoneDragLeave}
              onZoneDrop={handleZoneDrop}
            />
          ))}
        </div>
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.btnPrimary}
          disabled={stats.placed === 0}
          onClick={() => setChecked(true)}
        >
          Проверить
        </button>
        <button type="button" className={styles.btnGhost} onClick={reset}>
          Сбросить
        </button>
        {checked && stats.placed > 0 && (
          <span className={styles.result}>
            <span className={styles.resultCount}>{stats.correct}</span>
            <span className={styles.resultSep}>из</span>
            <span className={styles.resultCount}>{stats.placed}</span>
            <span className={styles.resultLabel}>верно</span>
          </span>
        )}
      </div>
    </div>
  );
}

interface ZoneHandlers {
  onDragStart: (e: DragEvent<HTMLDivElement>, cardId: string) => void;
  onDragEnd: () => void;
  onZoneDragOver: (e: DragEvent<HTMLDivElement>, zone: ZoneId) => void;
  onZoneDragLeave: (e: DragEvent<HTMLDivElement>, zone: ZoneId) => void;
  onZoneDrop: (e: DragEvent<HTMLDivElement>, zone: ZoneId) => void;
}

function PoolZone({
  cards,
  checked,
  activeId,
  isOver,
  onDragStart,
  onDragEnd,
  onZoneDragOver,
  onZoneDragLeave,
  onZoneDrop,
}: {
  cards: Card[];
  checked: boolean;
  activeId: string | null;
  isOver: boolean;
} & ZoneHandlers) {
  return (
    <div
      className={`${styles.pool} ${isOver ? styles.poolOver : ''}`}
      aria-label="Карточки, которые ещё не размещены"
      data-zone="pool"
      onDragOver={(e) => onZoneDragOver(e, 'pool')}
      onDragLeave={(e) => onZoneDragLeave(e, 'pool')}
      onDrop={(e) => onZoneDrop(e, 'pool')}
    >
      <div className={styles.zoneHead}>
        <span className={styles.zoneOrder}>00</span>
        <span className={styles.zoneLabel}>Ещё не расставлены</span>
        <span className={styles.zoneCount}>{cards.length}</span>
      </div>
      <div className={styles.zoneBody}>
        {cards.length === 0 ? (
          <p className={styles.emptyHint}>Все карточки размещены</p>
        ) : (
          cards.map((c) => (
            <DraggableCard
              key={c.id}
              card={c}
              checked={checked}
              placed={false}
              isBeingDragged={activeId === c.id}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
            />
          ))
        )}
      </div>
    </div>
  );
}

function BinZone({
  layer,
  cards,
  checked,
  activeId,
  isOver,
  onDragStart,
  onDragEnd,
  onZoneDragOver,
  onZoneDragLeave,
  onZoneDrop,
}: {
  layer: LayerInfo;
  cards: Card[];
  checked: boolean;
  activeId: string | null;
  isOver: boolean;
} & ZoneHandlers) {
  return (
    <div
      className={`${styles.bin} ${isOver ? styles.binOver : ''}`}
      data-zone={layer.id}
      data-layer={layer.id}
      onDragOver={(e) => onZoneDragOver(e, layer.id)}
      onDragLeave={(e) => onZoneDragLeave(e, layer.id)}
      onDrop={(e) => onZoneDrop(e, layer.id)}
    >
      <div className={styles.zoneHead}>
        <span className={styles.zoneOrder}>{layer.short}</span>
        <span className={styles.zoneLabel}>{layer.label}</span>
        <span className={styles.zoneCount}>{cards.length}</span>
      </div>
      <p className={styles.binDesc}>{layer.description}</p>
      <div className={styles.zoneBody}>
        {cards.length === 0 ? (
          <p className={styles.emptyHint}>Пусто. Перетащите сюда.</p>
        ) : (
          cards.map((c) => (
            <DraggableCard
              key={c.id}
              card={c}
              checked={checked}
              placed
              layer={layer.id}
              isBeingDragged={activeId === c.id}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
            />
          ))
        )}
      </div>
    </div>
  );
}

function DraggableCard({
  card,
  checked,
  placed,
  layer,
  isBeingDragged,
  onDragStart,
  onDragEnd,
}: {
  card: Card;
  checked: boolean;
  placed: boolean;
  layer?: Layer;
  isBeingDragged: boolean;
  onDragStart: (e: DragEvent<HTMLDivElement>, cardId: string) => void;
  onDragEnd: () => void;
}) {
  const isCorrect = checked && placed && layer === card.correct;
  const isWrong = checked && placed && layer !== card.correct;

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, card.id)}
      onDragEnd={onDragEnd}
      className={`${styles.card} ${isBeingDragged ? styles.cardDragging : ''} ${
        isCorrect ? styles.cardOk : ''
      } ${isWrong ? styles.cardBad : ''}`}
    >
      <div className={styles.cardBody}>
        <pre className={styles.code}>
          <code>{card.code}</code>
        </pre>
      </div>
      {checked && placed && (
        <div className={styles.cardVerdict}>
          {isCorrect ? (
            <span className={styles.verdictOk}>✓ Верно</span>
          ) : (
            <span className={styles.verdictBad}>
              ✕ Должно быть в{' '}
              <span className={styles.verdictLayer}>
                {LAYERS.find((l) => l.id === card.correct)?.label}
              </span>
            </span>
          )}
          <p className={styles.cardExplain}>{card.explanation}</p>
        </div>
      )}
    </div>
  );
}
