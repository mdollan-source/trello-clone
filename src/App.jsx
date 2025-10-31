import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Trello } from 'lucide-react';
import Board from './components/Board';
import './App.css';

const STORAGE_KEY = 'trello-clone-boards';

const defaultBoards = [
  {
    id: uuidv4(),
    name: 'My First Board',
    lists: [
      {
        id: uuidv4(),
        title: 'To Do',
        cards: [
          { id: uuidv4(), content: 'Welcome to your Trello clone!' },
          { id: uuidv4(), content: 'Drag cards between lists' },
        ],
      },
      {
        id: uuidv4(),
        title: 'In Progress',
        cards: [
          { id: uuidv4(), content: 'Click on any card to edit it' },
        ],
      },
      {
        id: uuidv4(),
        title: 'Done',
        cards: [
          { id: uuidv4(), content: 'All changes are saved automatically!' },
        ],
      },
    ],
  },
];

function App() {
  const [boards, setBoards] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : defaultBoards;
  });
  const [currentBoardIndex, setCurrentBoardIndex] = useState(0);
  const [isAddingBoard, setIsAddingBoard] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');

  // Save to localStorage whenever boards change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(boards));
  }, [boards]);

  const handleAddBoard = () => {
    if (newBoardName.trim()) {
      const newBoard = {
        id: uuidv4(),
        name: newBoardName,
        lists: [],
      };
      setBoards([...boards, newBoard]);
      setCurrentBoardIndex(boards.length);
      setNewBoardName('');
      setIsAddingBoard(false);
    }
  };

  const handleDeleteBoard = (index) => {
    if (boards.length > 1) {
      const newBoards = boards.filter((_, i) => i !== index);
      setBoards(newBoards);
      if (currentBoardIndex >= newBoards.length) {
        setCurrentBoardIndex(newBoards.length - 1);
      }
    } else {
      alert('You must have at least one board!');
    }
  };

  const handleUpdateBoard = (updatedBoard) => {
    const newBoards = [...boards];
    newBoards[currentBoardIndex] = updatedBoard;
    setBoards(newBoards);
  };

  const handleBoardKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleAddBoard();
    } else if (e.key === 'Escape') {
      setNewBoardName('');
      setIsAddingBoard(false);
    }
  };

  const currentBoard = boards[currentBoardIndex];

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <Trello size={24} className="logo" />
          <h1 className="app-title">Trello Clone</h1>
        </div>
        <nav className="board-tabs">
          {boards.map((board, index) => (
            <div
              key={board.id}
              className={`board-tab ${index === currentBoardIndex ? 'active' : ''}`}
            >
              <button
                onClick={() => setCurrentBoardIndex(index)}
                className="board-tab-button"
              >
                {board.name}
              </button>
              {boards.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`Delete board "${board.name}"?`)) {
                      handleDeleteBoard(index);
                    }
                  }}
                  className="board-tab-delete"
                  title="Delete board"
                >
                  ×
                </button>
              )}
            </div>
          ))}
          {isAddingBoard ? (
            <div className="board-tab add-board-form">
              <input
                type="text"
                value={newBoardName}
                onChange={(e) => setNewBoardName(e.target.value)}
                onKeyDown={handleBoardKeyDown}
                onBlur={() => {
                  if (!newBoardName.trim()) {
                    setIsAddingBoard(false);
                  }
                }}
                placeholder="Board name..."
                autoFocus
                className="board-name-input"
              />
            </div>
          ) : (
            <button
              onClick={() => setIsAddingBoard(true)}
              className="board-tab-add"
              title="Add board"
            >
              <Plus size={16} />
            </button>
          )}
        </nav>
      </header>

      <main className="app-main">
        {currentBoard && (
          <Board
            board={currentBoard}
            onUpdateBoard={handleUpdateBoard}
          />
        )}
      </main>
    </div>
  );
}

export default App;
