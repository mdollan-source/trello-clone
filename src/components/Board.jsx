import { useState } from 'react';
import { DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { Plus, X } from 'lucide-react';
import List from './List';
import { v4 as uuidv4 } from 'uuid';

export default function Board({ board, onUpdateBoard }) {
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [activeCard, setActiveCard] = useState(null);
  const [activeList, setActiveList] = useState(null);
  const [overId, setOverId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleAddList = () => {
    if (newListTitle.trim()) {
      const newList = {
        id: uuidv4(),
        title: newListTitle,
        cards: [],
      };
      onUpdateBoard({
        ...board,
        lists: [...board.lists, newList],
      });
      setNewListTitle('');
      setIsAddingList(false);
    }
  };

  const handleDeleteList = (listId) => {
    onUpdateBoard({
      ...board,
      lists: board.lists.filter((list) => list.id !== listId),
    });
  };

  const handleEditList = (listId, newTitle) => {
    onUpdateBoard({
      ...board,
      lists: board.lists.map((list) =>
        list.id === listId ? { ...list, title: newTitle } : list
      ),
    });
  };

  const handleAddCard = (listId, content) => {
    const newCard = {
      id: uuidv4(),
      content,
    };
    onUpdateBoard({
      ...board,
      lists: board.lists.map((list) =>
        list.id === listId
          ? { ...list, cards: [...list.cards, newCard] }
          : list
      ),
    });
  };

  const handleDeleteCard = (cardId) => {
    onUpdateBoard({
      ...board,
      lists: board.lists.map((list) => ({
        ...list,
        cards: list.cards.filter((card) => card.id !== cardId),
      })),
    });
  };

  const handleEditCard = (cardId, updatedCard) => {
    onUpdateBoard({
      ...board,
      lists: board.lists.map((list) => ({
        ...list,
        cards: list.cards.map((card) =>
          card.id === cardId ? updatedCard : card
        ),
      })),
    });
  };

  const findCardAndList = (cardId) => {
    for (const list of board.lists) {
      const card = list.cards.find((c) => c.id === cardId);
      if (card) {
        return { card, listId: list.id };
      }
    }
    return null;
  };

  const findList = (listId) => {
    return board.lists.find((list) => list.id === listId);
  };

  const handleDragStart = (event) => {
    const { active } = event;

    // Check if dragging a list
    const list = findList(active.id);
    if (list) {
      setActiveList(list);
      return;
    }

    // Otherwise, it's a card
    const result = findCardAndList(active.id);
    if (result) {
      setActiveCard(result.card);
    }
  };

  const handleDragOver = (event) => {
    const { over } = event;
    setOverId(over ? over.id : null);
  };

  const handleDragCancel = () => {
    setActiveCard(null);
    setActiveList(null);
    setOverId(null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    setActiveCard(null);
    setActiveList(null);
    setOverId(null);

    if (!over) return;

    // Handle list reordering
    const activeList = findList(active.id);
    const overList = findList(over.id);

    if (activeList && overList && active.id !== over.id) {
      const oldIndex = board.lists.findIndex((list) => list.id === active.id);
      const newIndex = board.lists.findIndex((list) => list.id === over.id);

      onUpdateBoard({
        ...board,
        lists: arrayMove(board.lists, oldIndex, newIndex),
      });
      return;
    }

    // Handle card reordering
    const activeCardId = active.id;
    const overListId = over.id;

    const sourceData = findCardAndList(activeCardId);
    if (!sourceData) return;

    const sourceListId = sourceData.listId;
    const sourceCard = sourceData.card;

    // If dropped on a card, find the list containing that card
    let targetListId = overListId;
    const overCardData = findCardAndList(overListId);
    if (overCardData) {
      targetListId = overCardData.listId;
    }

    const newLists = [...board.lists];
    const sourceListIndex = newLists.findIndex((l) => l.id === sourceListId);
    const targetListIndex = newLists.findIndex((l) => l.id === targetListId);

    if (sourceListIndex === -1 || targetListIndex === -1) return;

    const sourceList = newLists[sourceListIndex];
    const targetList = newLists[targetListIndex];

    // Remove card from source list
    const sourceCardIndex = sourceList.cards.findIndex((c) => c.id === activeCardId);
    const [movedCard] = sourceList.cards.splice(sourceCardIndex, 1);

    if (sourceListId === targetListId) {
      // Moving within the same list
      if (overCardData) {
        const overCardIndex = targetList.cards.findIndex((c) => c.id === overListId);
        targetList.cards.splice(overCardIndex, 0, movedCard);
      } else {
        targetList.cards.push(movedCard);
      }
    } else {
      // Moving to a different list
      if (overCardData) {
        const overCardIndex = targetList.cards.findIndex((c) => c.id === overListId);
        targetList.cards.splice(overCardIndex, 0, movedCard);
      } else {
        targetList.cards.push(movedCard);
      }
    }

    onUpdateBoard({
      ...board,
      lists: newLists,
    });
  };

  const handleListKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleAddList();
    } else if (e.key === 'Escape') {
      setNewListTitle('');
      setIsAddingList(false);
    }
  };

  return (
    <div className="board">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <SortableContext
          items={board.lists.map(list => list.id)}
          strategy={horizontalListSortingStrategy}
        >
          <div className="board-lists">
            {board.lists.map((list, index) => (
              <div key={list.id} style={{ display: 'flex', alignItems: 'flex-start' }}>
                {activeList && overId === list.id && (
                  <div className="list-drop-indicator" />
                )}
                <List
                  list={list}
                  onDeleteList={handleDeleteList}
                  onEditList={handleEditList}
                  onAddCard={handleAddCard}
                  onDeleteCard={handleDeleteCard}
                  onEditCard={handleEditCard}
                />
              </div>
            ))}

            {isAddingList ? (
              <div className="list add-list-form">
                <input
                  type="text"
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  onKeyDown={handleListKeyDown}
                  placeholder="Enter list title..."
                  autoFocus
                  className="list-title-input"
                />
                <div className="add-list-actions">
                  <button onClick={handleAddList} className="btn-primary">
                    Add List
                  </button>
                  <button
                    onClick={() => {
                      setNewListTitle('');
                      setIsAddingList(false);
                    }}
                    className="btn-icon"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsAddingList(true)}
                className="btn-add-list"
              >
                <Plus size={16} />
                Add another list
              </button>
            )}
          </div>
        </SortableContext>

        <DragOverlay>
          {activeCard ? (
            <div className="card card-dragging">
              <div className="card-content">{activeCard.content}</div>
            </div>
          ) : null}
          {activeList ? (
            <div className="list list-dragging">
              <div className="list-header">
                <h3 className="list-title">{activeList.title}</h3>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
