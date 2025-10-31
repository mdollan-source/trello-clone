import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { X, Plus, Edit2, GripVertical } from 'lucide-react';
import Card from './Card';

export default function List({ list, onDeleteList, onEditList, onAddCard, onDeleteCard, onEditCard }) {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardContent, setNewCardContent] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(list.title);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: list.id,
    data: {
      type: 'list',
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleAddCard = () => {
    if (newCardContent.trim()) {
      onAddCard(list.id, newCardContent);
      setNewCardContent('');
      setIsAddingCard(false);
    }
  };

  const handleSaveTitle = () => {
    if (editedTitle.trim()) {
      onEditList(list.id, editedTitle);
      setIsEditingTitle(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddCard();
    } else if (e.key === 'Escape') {
      setNewCardContent('');
      setIsAddingCard(false);
    }
  };

  const handleTitleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSaveTitle();
    } else if (e.key === 'Escape') {
      setEditedTitle(list.title);
      setIsEditingTitle(false);
    }
  };

  return (
    <div ref={setNodeRef} style={style} className="list">
      <div className="list-header">
        <div className="list-drag-handle" {...attributes} {...listeners}>
          <GripVertical size={16} />
        </div>
        {isEditingTitle ? (
          <div className="list-title-editing">
            <input
              type="text"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              onKeyDown={handleTitleKeyDown}
              onBlur={handleSaveTitle}
              autoFocus
              className="list-title-input"
            />
          </div>
        ) : (
          <>
            <h3 className="list-title" onClick={() => setIsEditingTitle(true)}>
              {list.title}
            </h3>
            <div className="list-actions">
              <button
                onClick={() => setIsEditingTitle(true)}
                className="btn-icon"
                title="Edit list"
              >
                <Edit2 size={14} />
              </button>
              <button
                onClick={() => onDeleteList(list.id)}
                className="btn-icon btn-delete"
                title="Delete list"
              >
                <X size={14} />
              </button>
            </div>
          </>
        )}
      </div>

      <div className="list-cards">
        <SortableContext
          items={list.cards.map(card => card.id)}
          strategy={verticalListSortingStrategy}
        >
          {list.cards.map((card) => (
            <Card
              key={card.id}
              card={card}
              onDelete={onDeleteCard}
              onEdit={onEditCard}
            />
          ))}
        </SortableContext>
      </div>

      {isAddingCard ? (
        <div className="add-card-form">
          <textarea
            value={newCardContent}
            onChange={(e) => setNewCardContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter card content..."
            autoFocus
            className="card-textarea"
          />
          <div className="add-card-actions">
            <button onClick={handleAddCard} className="btn-primary">
              Add Card
            </button>
            <button
              onClick={() => {
                setNewCardContent('');
                setIsAddingCard(false);
              }}
              className="btn-icon"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsAddingCard(true)}
          className="btn-add"
        >
          <Plus size={16} />
          Add a card
        </button>
      )}
    </div>
  );
}
