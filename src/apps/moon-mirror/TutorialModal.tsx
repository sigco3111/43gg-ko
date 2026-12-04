import React, { useEffect, useRef } from 'react';
import { Flower2, Grid2X2, MousePointer2, Move, RotateCw, Split, X } from 'lucide-react';

interface TutorialModalProps {
  onClose: () => void;
}

export function TutorialModal({ onClose }: TutorialModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const dialog = closeRef.current?.closest('[role="dialog"]');
      const focusable = dialog?.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previous?.focus();
    };
  }, [onClose]);

  return (
    <div className="mm-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="mm-manual" role="dialog" aria-modal="true" aria-labelledby="mm-manual-title">
        <header className="mm-manual-header">
          <div>
            <p className="mm-kicker">달맞이 설명서</p>
            <h2 id="mm-manual-title">모든 빛줄기에 돌아갈 곳을 만드세요</h2>
          </div>
          <button ref={closeRef} type="button" className="mm-icon-button" onClick={onClose} aria-label="설명서 닫기" title="설명서 닫기">
            <X size={19} />
          </button>
        </header>

        <div className="mm-manual-grid">
          <article>
            <MousePointer2 size={20} />
            <h3>먼저 거울을 고른 뒤 동작을 정하세요</h3>
            <p>은거울을 선택하면 90도 회전하거나 이동 모드로 들어갈 수 있습니다. 마우스를 올리면 빛길을 미리 보고, 터치는 처음 가볍게 누르면 미리보기, 다시 누르거나 확정 실행을 누르면 적용됩니다.</p>
          </article>
          <article>
            <RotateCw size={20} />
            <h3>두 가지 거울면</h3>
            <p>사선 방향이 반사 방향을 정합니다. 은거울을 선택하고 「회전」을 쓰면 한 번에 한 단계를 소모하며, 취소는 단계를 소모하지 않습니다.</p>
          </article>
          <article>
            <Move size={20} />
            <h3>한 칸씩 이동</h3>
            <p>점선 받침이 있는 은거울은 인접한 빈 칸으로 옮길 수 있습니다. 석대, 꽃방울, 광원, 달 고리, 다른 거울이 있는 칸은 쓸 수 없습니다.</p>
          </article>
          <article>
            <Split size={20} />
            <h3>분광과 도약</h3>
            <p>삼각 수정 무리는 들어온 빛을 좌우 두 줄기로 나눕니다. 빛이 달 고리에 들어가면 다른 달 고리에서 원래 방향으로 계속 나아갑니다.</p>
          </article>
          <article>
            <Flower2 size={20} />
            <h3>꽃 색이 곧 빛 색</h3>
            <p>꽃방울은 자기와 같은 색의 빛만 받습니다. 복합색 꽃방울은 여러 빛이 함께 닿아야 하며, 한 색이라도 빠지면 피지 않습니다.</p>
          </article>
          <article>
            <Grid2X2 size={20} />
            <h3>단계와 난이도</h3>
            <p>별 세 개는 최적 단계에 대응합니다. 쉬움 모드는 단계가 넉넉하고 힌트가 세 번, 표준 모드는 힌트 한 번, 마스터 모드는 최적 단계만 줍니다.</p>
          </article>
        </div>

        <footer className="mm-manual-footer">
          <span>키보드: 방향키로 포커스 이동, 엔터로 선택, R 회전, M 이동, Ctrl / ⌘ + Z 취소, Esc 일시정지.</span>
          <button type="button" className="mm-primary-button" onClick={onClose}>밤 정원으로 돌아가기</button>
        </footer>
      </section>
    </div>
  );
}
