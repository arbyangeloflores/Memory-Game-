import { useState, useCallback } from "react";

const COLORS = [
  "#E24B4A", // 1 - red
  "#188E3A", // 2 - green
  "#378ADD", // 3 - blue
  "#CC5AC1", // 4 - purple
  "#D68B1A", // 5 - amber
  "#D85A30", // 6 - orange
  "#0E7C8B", // 7 - teal
  "#7F77DD", // 8 - indigo
];

function shuffle(arr) {
  return arr.slice().sort(() => Math.random() - 0.5);
}

function createDeck() {
  const nums = [1, 2, 3, 4, 5, 6, 7, 8];
  const deck = shuffle([...nums, ...nums]);
  return deck.map((num, index) => ({
    id: index,
    num,
    color: COLORS[num - 1],
  }));
}

// ── Card Component ──────────────────────────────────────────────────────────
function Card({ card, isFlipped, isMatched, isDisabled, onClick }) {
  return (
    <div
      onClick={() => !isDisabled && onClick(card)}
      style={{
        aspectRatio: "1",
        perspective: "600px",
        cursor: isDisabled ? "default" : "pointer",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          transformStyle: "preserve-3d",
          transition: "transform 0.4s cubic-bezier(.4,0,.2,1)",
          transform: isFlipped || isMatched ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* Back face */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            borderRadius: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#F3F4F6",
            border: "0.5px solid #E5E7EB",
            fontSize: 28,
            color: "#9CA3AF",
            fontWeight: 900,
          }}
        >
          ?
        </div>

        {/* Front face */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            borderRadius: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: "rotateY(180deg)",
            background: isMatched ? "#F0FDF4" : "#FFFFFF",
            border: isMatched ? "0.5px solid #86EFAC" : "0.5px solid #E5E7EB",
            fontSize: 34,
            fontWeight: 900,
            color: isMatched ? "#16A34A" : card.color,
            fontFamily: "'Nunito', sans-serif",
          }}
        >
          {card.num}
        </div>
      </div>
    </div>
  );
}

// ── Main Game Component ─────────────────────────────────────────────────────
export default function MemoryCardGame() {
  const [cards, setCards] = useState(createDeck);
  const [flipped, setFlipped] = useState([]);   // at most 2 card objects
  const [matched, setMatched] = useState([]);   // array of matched card IDs
  const [lockBoard, setLockBoard] = useState(false);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [revealCount, setRevealCount] = useState({});
  const [gameWon, setGameWon] = useState(false);

  // ── Restart ───────────────────────────────────────────────────────────────
  const restartGame = useCallback(() => {
    setCards(createDeck());
    setFlipped([]);
    setMatched([]);
    setLockBoard(false);
    setScore(0);
    setMoves(0);
    setRevealCount({});
    setGameWon(false);
  }, []);

  // ── Card click handler ────────────────────────────────────────────────────
  const handleCardClick = useCallback(
    (card) => {
      if (lockBoard) return;
      if (matched.includes(card.id)) return;
      if (flipped.length === 1 && flipped[0].id === card.id) return; // same card
      if (flipped.some((c) => c.id === card.id)) return;

      // Track re-reveals (penalty)
      const prevCount = revealCount[card.id] ?? 0;
      const newCount = prevCount + 1;
      setRevealCount((prev) => ({ ...prev, [card.id]: newCount }));

      // Deduct 1 point if this card was already revealed (but not yet matched)
      if (newCount > 1) {
        setScore((s) => Math.max(0, s - 1));
      }

      const newFlipped = [...flipped, card];
      setFlipped(newFlipped);

      // Two cards are now revealed
      if (newFlipped.length === 2) {
        setLockBoard(true);
        setMoves((m) => m + 1);

        const [a, b] = newFlipped;

        if (a.num === b.num) {
          // ✅ Match!
          const newMatched = [...matched, a.id, b.id];
          setScore((s) => s + 20);
          setMatched(newMatched);
          setFlipped([]);
          setLockBoard(false);
          if (newMatched.length === cards.length) {
            setGameWon(true);
          }
        } else {
          // ❌ No match — flip back after delay
          setTimeout(() => {
            setFlipped([]);
            setLockBoard(false);
          }, 900);
        }
      }
    },
    [lockBoard, matched, flipped, revealCount, cards.length]
  );

  // ── Helpers ───────────────────────────────────────────────────────────────
  const isFlipped = (card) => flipped.some((c) => c.id === card.id);
  const isMatched = (card) => matched.includes(card.id);
  const isDisabled = (card) =>
    lockBoard || isMatched(card) || isFlipped(card);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        fontFamily: "'Nunito', sans-serif",
        padding: "16px 12px",
        minHeight: "100vh",
        background: "#F3F4F6",
        maxWidth: 420,
        margin: "0 auto",
      }}
    >
      {/* Title */}
      <h1
        style={{
          fontSize: 22,
          fontWeight: 900,
          color: "#111827",
          marginBottom: 16,
          letterSpacing: "-0.5px",
        }}
      >
        Memory Game
      </h1>

      {/* Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
          marginBottom: 16,
        }}
      >
        {[
          { icon: "⭐", label: "Score", value: score },
          { icon: "🔄", label: "Moves", value: moves },
        ].map(({ icon, label, value }) => (
          <div
            key={label}
            style={{
              background: "#FFFFFF",
              border: "0.5px solid #E5E7EB",
              borderRadius: 12,
              padding: "10px 14px",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span style={{ fontSize: 22 }}>{icon}</span>
            <div>
              <div
                style={{
                  fontSize: 11,
                  color: "#6B7280",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                {label}
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: "#111827", lineHeight: 1 }}>
                {value}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Card Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 8,
          marginBottom: 16,
        }}
      >
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            isFlipped={isFlipped(card)}
            isMatched={isMatched(card)}
            isDisabled={isDisabled(card)}
            onClick={handleCardClick}
          />
        ))}
      </div>

      {/* Win Banner */}
      {gameWon && (
        <div
          style={{
            background: "#F0FDF4",
            border: "0.5px solid #86EFAC",
            borderRadius: 12,
            padding: 16,
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <span style={{ fontSize: 36 }}>🎉</span>
          <div>
            <div style={{ fontSize: 18, fontWeight: 900, color: "#16A34A" }}>
              Congratulations!
            </div>
            <div style={{ fontSize: 13, color: "#16A34A", opacity: 0.8 }}>
              Score: {score} pts in {moves} moves!
            </div>
          </div>
        </div>
      )}

      {/* Restart Button */}
      <button
        onClick={restartGame}
        style={{
          width: "100%",
          padding: 14,
          background: "#2563EB",
          color: "#FFFFFF",
          border: "none",
          borderRadius: 12,
          fontSize: 16,
          fontWeight: 800,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          fontFamily: "'Nunito', sans-serif",
          letterSpacing: "0.2px",
        }}
      >
        🔄 Restart Game
      </button>
    </div>
  );
}
