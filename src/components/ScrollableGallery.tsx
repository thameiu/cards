import type { CardData } from "../types";
import { ImageCardThumb } from "./ImageCardThumb";
import { RetroScrollArea } from "./RetroScrollArea";

type ScrollableGalleryProps = {
  cards: CardData[];
  onOpenCard: (card: CardData) => void;
  isTooltipDisabled?: boolean;
};

export function ScrollableGallery({
  cards,
  onOpenCard,
  isTooltipDisabled = false,
}: ScrollableGalleryProps) {
  return (
    <RetroScrollArea className="cards-scroll" symmetric>
      <div className="cards-grid">
        {cards.map((card) => (
          <div key={card.id} className="cards-grid-item">
            <ImageCardThumb
              card={card}
              onClick={() => onOpenCard(card)}
              isTooltipDisabled={isTooltipDisabled}
            />
          </div>
        ))}
      </div>
    </RetroScrollArea>
  );
}
