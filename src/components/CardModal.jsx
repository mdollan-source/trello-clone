import { useState } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { format } from 'date-fns';
import {
  X,
  AlignLeft,
  Tag,
  Calendar,
  CheckSquare,
  MessageSquare,
  Trash2,
  Plus,
  Check
} from 'lucide-react';

const LABEL_COLORS = [
  { name: 'Green', color: '#61bd4f' },
  { name: 'Yellow', color: '#f2d600' },
  { name: 'Orange', color: '#ff9f1a' },
  { name: 'Red', color: '#eb5a46' },
  { name: 'Purple', color: '#c377e0' },
  { name: 'Blue', color: '#0079bf' },
  { name: 'Sky', color: '#00c2e0' },
  { name: 'Lime', color: '#51e898' },
  { name: 'Pink', color: '#ff78cb' },
  { name: 'Black', color: '#344563' },
];

const quillModules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
    ['blockquote', 'code-block'],
    ['link', 'image'],
    [{ 'color': [] }, { 'background': [] }],
    ['clean']
  ],
};

export default function CardModal({ card, onClose, onUpdate, onDelete }) {
  const [title, setTitle] = useState(card.content);
  const [description, setDescription] = useState(card.description || '');
  const [labels, setLabels] = useState(card.labels || []);
  const [dueDate, setDueDate] = useState(card.dueDate || '');
  const [checklists, setChecklists] = useState(card.checklists || []);
  const [comments, setComments] = useState(card.comments || []);
  const [newComment, setNewComment] = useState('');
  const [showLabelPicker, setShowLabelPicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [newChecklistName, setNewChecklistName] = useState('');
  const [showNewChecklist, setShowNewChecklist] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);

  const handleSave = () => {
    onUpdate({
      ...card,
      content: title,
      description,
      labels,
      dueDate,
      checklists,
      comments,
    });
    onClose();
  };

  const handleAddLabel = (label) => {
    if (labels.find(l => l.color === label.color)) {
      setLabels(labels.filter(l => l.color !== label.color));
    } else {
      setLabels([...labels, label]);
    }
  };

  const handleAddChecklist = () => {
    if (newChecklistName.trim()) {
      setChecklists([
        ...checklists,
        {
          id: Date.now().toString(),
          name: newChecklistName,
          items: [],
        },
      ]);
      setNewChecklistName('');
      setShowNewChecklist(false);
    }
  };

  const handleAddChecklistItem = (checklistId, itemText) => {
    setChecklists(
      checklists.map((checklist) =>
        checklist.id === checklistId
          ? {
              ...checklist,
              items: [
                ...checklist.items,
                {
                  id: Date.now().toString(),
                  text: itemText,
                  completed: false,
                },
              ],
            }
          : checklist
      )
    );
  };

  const handleToggleChecklistItem = (checklistId, itemId) => {
    setChecklists(
      checklists.map((checklist) =>
        checklist.id === checklistId
          ? {
              ...checklist,
              items: checklist.items.map((item) =>
                item.id === itemId
                  ? { ...item, completed: !item.completed }
                  : item
              ),
            }
          : checklist
      )
    );
  };

  const handleDeleteChecklistItem = (checklistId, itemId) => {
    setChecklists(
      checklists.map((checklist) =>
        checklist.id === checklistId
          ? {
              ...checklist,
              items: checklist.items.filter((item) => item.id !== itemId),
            }
          : checklist
      )
    );
  };

  const handleDeleteChecklist = (checklistId) => {
    setChecklists(checklists.filter((c) => c.id !== checklistId));
  };

  const handleAddComment = () => {
    if (newComment.trim()) {
      setComments([
        ...comments,
        {
          id: Date.now().toString(),
          text: newComment,
          timestamp: new Date().toISOString(),
        },
      ]);
      setNewComment('');
    }
  };

  const handleDeleteComment = (commentId) => {
    setComments(comments.filter((c) => c.id !== commentId));
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this card?')) {
      onDelete(card.id);
      onClose();
    }
  };

  const completedItems = checklists.reduce(
    (acc, checklist) => acc + checklist.items.filter((item) => item.completed).length,
    0
  );
  const totalItems = checklists.reduce((acc, checklist) => acc + checklist.items.length, 0);
  const completionPercentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <X size={20} />
        </button>

        {/* Header */}
        <div className="modal-header">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="modal-title-input"
          />
          {labels.length > 0 && (
            <div className="modal-labels">
              {labels.map((label, index) => (
                <span
                  key={index}
                  className="label-badge"
                  style={{ backgroundColor: label.color }}
                >
                  {label.name}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="modal-body">
          {/* Main Content */}
          <div className="modal-main">
            {/* Description */}
            <div className="modal-section">
              <div className="section-header">
                <AlignLeft size={20} />
                <h3>Description</h3>
              </div>
              {isEditingDescription ? (
                <div className="description-editor">
                  <ReactQuill
                    theme="snow"
                    value={description}
                    onChange={setDescription}
                    modules={quillModules}
                    placeholder="Add a more detailed description..."
                  />
                  <div className="editor-actions">
                    <button
                      onClick={() => setIsEditingDescription(false)}
                      className="btn-primary"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setDescription(card.description || '');
                        setIsEditingDescription(false);
                      }}
                      className="btn-cancel"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className="description-display"
                  onClick={() => setIsEditingDescription(true)}
                >
                  {description ? (
                    <div dangerouslySetInnerHTML={{ __html: description }} />
                  ) : (
                    <p className="description-placeholder">
                      Add a more detailed description...
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Checklists */}
            {checklists.map((checklist) => (
              <div key={checklist.id} className="modal-section">
                <div className="section-header">
                  <CheckSquare size={20} />
                  <h3>{checklist.name}</h3>
                  <button
                    onClick={() => handleDeleteChecklist(checklist.id)}
                    className="btn-icon btn-delete-small"
                  >
                    Delete
                  </button>
                </div>
                {checklist.items.length > 0 && (
                  <div className="checklist-progress">
                    <span className="progress-text">{completionPercentage}%</span>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${completionPercentage}%` }}
                      />
                    </div>
                  </div>
                )}
                <div className="checklist-items">
                  {checklist.items.map((item) => (
                    <div key={item.id} className="checklist-item">
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => handleToggleChecklistItem(checklist.id, item.id)}
                        className="checklist-checkbox"
                      />
                      <span className={item.completed ? 'completed' : ''}>
                        {item.text}
                      </span>
                      <button
                        onClick={() => handleDeleteChecklistItem(checklist.id, item.id)}
                        className="btn-icon-tiny"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  <AddChecklistItem
                    onAdd={(text) => handleAddChecklistItem(checklist.id, text)}
                  />
                </div>
              </div>
            ))}

            {/* Comments */}
            <div className="modal-section">
              <div className="section-header">
                <MessageSquare size={20} />
                <h3>Comments</h3>
              </div>
              <div className="comments-list">
                {comments.map((comment) => (
                  <div key={comment.id} className="comment">
                    <div className="comment-header">
                      <span className="comment-author">You</span>
                      <span className="comment-time">
                        {format(new Date(comment.timestamp), 'MMM d, yyyy at h:mm a')}
                      </span>
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="btn-icon-tiny"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <div className="comment-text">{comment.text}</div>
                  </div>
                ))}
              </div>
              <div className="add-comment">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="comment-textarea"
                />
                <button onClick={handleAddComment} className="btn-primary">
                  Save
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="modal-sidebar">
            <h4>Add to card</h4>

            {/* Labels */}
            <div className="sidebar-section">
              <button
                onClick={() => setShowLabelPicker(!showLabelPicker)}
                className="sidebar-btn"
              >
                <Tag size={16} />
                Labels
              </button>
              {showLabelPicker && (
                <div className="label-picker">
                  {LABEL_COLORS.map((label) => (
                    <button
                      key={label.color}
                      className="label-option"
                      style={{ backgroundColor: label.color }}
                      onClick={() => handleAddLabel(label)}
                    >
                      {label.name}
                      {labels.find((l) => l.color === label.color) && (
                        <Check size={16} className="label-check" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Due Date */}
            <div className="sidebar-section">
              <button
                onClick={() => setShowDatePicker(!showDatePicker)}
                className="sidebar-btn"
              >
                <Calendar size={16} />
                Due Date
              </button>
              {showDatePicker && (
                <div className="date-picker">
                  <input
                    type="datetime-local"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="date-input"
                  />
                  {dueDate && (
                    <button
                      onClick={() => setDueDate('')}
                      className="btn-remove"
                    >
                      Remove
                    </button>
                  )}
                </div>
              )}
              {dueDate && !showDatePicker && (
                <div className="due-date-display">
                  Due: {format(new Date(dueDate), 'MMM d, yyyy')}
                </div>
              )}
            </div>

            {/* Checklist */}
            <div className="sidebar-section">
              {showNewChecklist ? (
                <div className="new-checklist">
                  <input
                    type="text"
                    value={newChecklistName}
                    onChange={(e) => setNewChecklistName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddChecklist();
                      if (e.key === 'Escape') {
                        setNewChecklistName('');
                        setShowNewChecklist(false);
                      }
                    }}
                    placeholder="Checklist name"
                    className="checklist-name-input"
                    autoFocus
                  />
                  <button onClick={handleAddChecklist} className="btn-primary">
                    Add
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowNewChecklist(true)}
                  className="sidebar-btn"
                >
                  <CheckSquare size={16} />
                  Checklist
                </button>
              )}
            </div>

            <h4>Actions</h4>

            {/* Delete */}
            <div className="sidebar-section">
              <button onClick={handleDelete} className="sidebar-btn btn-danger">
                <Trash2 size={16} />
                Delete Card
              </button>
            </div>

            {/* Save Changes */}
            <div className="sidebar-section">
              <button onClick={handleSave} className="btn-primary btn-full">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddChecklistItem({ onAdd }) {
  const [isAdding, setIsAdding] = useState(false);
  const [text, setText] = useState('');

  const handleAdd = () => {
    if (text.trim()) {
      onAdd(text);
      setText('');
      setIsAdding(false);
    }
  };

  if (!isAdding) {
    return (
      <button onClick={() => setIsAdding(true)} className="add-checklist-item-btn">
        <Plus size={16} />
        Add item
      </button>
    );
  }

  return (
    <div className="add-checklist-item">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleAdd();
          if (e.key === 'Escape') {
            setText('');
            setIsAdding(false);
          }
        }}
        placeholder="Add an item"
        className="checklist-item-input"
        autoFocus
      />
      <div className="add-item-actions">
        <button onClick={handleAdd} className="btn-primary-small">
          Add
        </button>
        <button
          onClick={() => {
            setText('');
            setIsAdding(false);
          }}
          className="btn-cancel"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
