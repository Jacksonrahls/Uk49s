import { useEffect, useState } from "react";
import { api } from "../api";

function blockEvent(e) {
  e.preventDefault();
}

export default function WinningProofs() {
  const [proofs, setProofs] = useState([]);
  const [openProof, setOpenProof] = useState(null);

  useEffect(() => {
    api.getWinningProofs().then(setProofs).catch(() => {});
  }, []);

  useEffect(() => {
    if (!openProof) return;
    function handleKey(e) {
      if (e.key === "Escape") setOpenProof(null);
    }
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [openProof]);

  if (proofs.length === 0) return null;

  return (
    <section className="winning-proofs">
      <div className="section-heading">
        <h2>Winning Proof</h2>
        <p className="page__updated">Real payout screenshots from our community</p>
      </div>
      <div className="winning-proofs__grid">
        {proofs.map((proof) => (
          <div
            className="proof-frame"
            key={proof.id}
            role="button"
            tabIndex={0}
            onClick={() => setOpenProof(proof)}
            onKeyDown={(e) => e.key === "Enter" && setOpenProof(proof)}
          >
            <img src={proof.url} alt={proof.caption || "Winning proof"} draggable={false} />
            <div className="proof-frame__shield" onContextMenu={blockEvent} onDragStart={blockEvent} />
            {proof.caption && <p className="proof-frame__caption">{proof.caption}</p>}
          </div>
        ))}
      </div>

      {openProof && (
        <div className="proof-lightbox" onClick={() => setOpenProof(null)}>
          <button
            className="proof-lightbox__close"
            aria-label="Close"
            onClick={() => setOpenProof(null)}
          >
            ×
          </button>
          <div className="proof-lightbox__frame" onClick={(e) => e.stopPropagation()}>
            <img src={openProof.url} alt={openProof.caption || "Winning proof"} draggable={false} />
            <div className="proof-frame__shield" onContextMenu={blockEvent} onDragStart={blockEvent} />
            {openProof.caption && <p className="proof-lightbox__caption">{openProof.caption}</p>}
          </div>
        </div>
      )}
    </section>
  );
}
