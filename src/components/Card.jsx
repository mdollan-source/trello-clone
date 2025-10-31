import { useState, useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, CheckSquare, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import CardModal from './CardModal';

export default function Card({ card, onDelete, onEdit }) {
  const [showModal, setShowModal] = useState(false);
  const isDraggingRef = useRef(false);
  const mouseDownPos = useRef({ x: 0, y: 0 });

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleMouseDown = (e) => {
    isDraggingRef.current = false;
    mouseDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    const deltaX = Math.abs(e.clientX - mouseDownPos.current.x);
    const deltaY = Math.abs(e.clientY - mouseDownPos.current.y);
    // If moved more than 5 pixels, consider it a drag
    if (deltaX > 5 || deltaY > 5) {
      isDraggingRef.current = true;
    }
  };

  const handleCardClick = (e) => {
    // Only open modal if we didn't drag
    if (!isDraggingRef.current && !isDragging) {
      setShowModal(true);
    }
    isDraggingRef.current = false;
  };

  const handleUpdate = (updatedCard) => {
    onEdit(card.id, updatedCard);
  };

  // Calculate checklist progress
  const totalChecklistItems = card.checklists?.reduce(
    (acc, checklist) => acc + checklist.items.length,
    0
  ) || 0;
  const completedChecklistItems = card.checklists?.reduce(
    (acc, checklist) => acc + checklist.items.filter(item => item.completed).length,
    0
  ) || 0;

  const isOverdue = card.dueDate && new Date(card.dueDate) < new Date();

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className="card"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleCardClick}
        {...attributes}
        {...listeners}
      >
        {/* Labels */}
        {card.labels && card.labels.length > 0 && (
          <div className="card-labels">
            {card.labels.map((label, index) => (
              <span
                key={index}
                className="card-label"
                style={{ backgroundColor: label.color }}
                title={label.name}
              />
            ))}
          </div>
        )}

        {/* Card Content */}
        <div className="card-content">{card.content}</div>

        {/* Card Badges */}
        <div className="card-badges">
          {card.dueDate && (
            <span className={`card-badge ${isOverdue ? 'overdue' : ''}`}>
              <Calendar size={12} />
              {format(new Date(card.dueDate), 'MMM d')}
            </span>
          )}
          {card.description && (
            <span className="card-badge">
              <MessageSquare size={12} />
            </span>
          )}
          {totalChecklistItems > 0 && (
            <span className={`card-badge ${completedChecklistItems === totalChecklistItems ? 'complete' : ''}`}>
              <CheckSquare size={12} />
              {completedChecklistItems}/{totalChecklistItems}
            </span>
          )}
          {card.comments && card.comments.length > 0 && (
            <span className="card-badge">
              <MessageSquare size={12} />
              {card.comments.length}
            </span>
          )}
        </div>
      </div>

      {showModal && (
        <CardModal
          card={card}
          onClose={() => setShowModal(false)}
          onUpdate={handleUpdate}
          onDelete={onDelete}
        />
      )}
    </>
  );
}
