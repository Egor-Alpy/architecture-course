import { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { LAYERS, type Card, type Layer, type LayerInfo } from './types';
import { DEFAULT_CARDS } from './data';
import styles from './styles.module.css';

type CardMap = Record<string, Layer | 'pool'>;

interface Props {
  id?: string;
}

const STORAGE_KEY_PREFIX = 'ac:layer-classifier:';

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
  const [checked, setChecked] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor),
  );

  useEffect(() => {
    const saved = loadState(id);
    if (saved) setPlacement(saved);
    setHydrated(true);
  }, [id]);

  useEffect(() => {
    if (hydrated) saveState(id, placement);
  }, [id, placement, hydrated]);

  const activeCard = useMemo(
    () => cards.find((c) => c.id === activeId) ?? null,
    [activeId, cards],
  );

  const cardsByLocation: Record<string, Card[]> = useMemo(() => {
    const groups: Record<string, Card[]> = {
      pool: [],
      domain: [],
      application: [],
      infrastructure: [],
      interface: [],
    };
    for (const c of cards) {
      const loc = placement[c.id] ?? 'pool';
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

  const handleDragStart = (e: DragStartEvent) => {
    setActiveId(e.active.id as string);
  };

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const overId = e.over?.id as string | undefined;
    const cardId = e.active.id as string;
    if (!overId) return;
    setChecked(false);
    setPlacement((prev) => ({ ...prev, [cardId]: overId as Layer | 'pool' }));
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

      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className={styles.grid}>
          <PoolZone cards={cardsByLocation.pool} checked={checked} activeId={activeId} />
          <div className={styles.bins}>
            {LAYERS.map((layer) => (
              <BinZone
                key={layer.id}
                layer={layer}
                cards={cardsByLocation[layer.id]}
                checked={checked}
                activeId={activeId}
              />
            ))}
          </div>
        </div>

        <DragOverlay dropAnimation={null}>
          {activeCard ? <CardFloating card={activeCard} /> : null}
        </DragOverlay>
      </DndContext>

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

function PoolZone({
  cards,
  checked,
  activeId,
}: {
  cards: Card[];
  checked: boolean;
  activeId: string | null;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: 'pool' });
  return (
    <div
      ref={setNodeRef}
      className={`${styles.pool} ${isOver ? styles.poolOver : ''}`}
      aria-label="Карточки, которые ещё не размещены"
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
}: {
  layer: LayerInfo;
  cards: Card[];
  checked: boolean;
  activeId: string | null;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: layer.id });
  return (
    <div
      ref={setNodeRef}
      className={`${styles.bin} ${isOver ? styles.binOver : ''}`}
      data-layer={layer.id}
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
}: {
  card: Card;
  checked: boolean;
  placed: boolean;
  layer?: Layer;
  isBeingDragged: boolean;
}) {
  const { attributes, listeners, setNodeRef } = useDraggable({ id: card.id });
  const isCorrect = checked && placed && layer === card.correct;
  const isWrong = checked && placed && layer !== card.correct;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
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

function CardFloating({ card }: { card: Card }) {
  return (
    <div className={`${styles.card} ${styles.cardFloating}`}>
      <div className={styles.cardBody}>
        <pre className={styles.code}>
          <code>{card.code}</code>
        </pre>
      </div>
    </div>
  );
}
