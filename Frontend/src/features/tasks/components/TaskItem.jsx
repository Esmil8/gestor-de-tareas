import { useState } from "react";
import {
  formatDate,
  formatDueDate,
  isOverdue,
} from "../task-utils.js";
import { PRIORITY_LABELS, STATUS_LABELS } from "../tasks.constants.js";

export default function TaskItem({ task, onEdit, onDelete, onComment }) {
  const [comment, setComment] = useState("");
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const overdue = isOverdue(task);
  const comments = task.comments || [];
  const history = [...(task.history || [])].reverse().slice(0, 8);

  async function handleComment(event) {
    event.preventDefault();
    const text = comment.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      const saved = await onComment(task, text);
      if (saved) setComment("");
    } finally {
      setSending(false);
    }
  }

  return (
    <li className={`task-card${open ? " task-card--open" : ""}`}>
      <div className="task-body">
        <button className="task-open" type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          <div className="task-open-main">
            <h3 className="task-title">{task.title}</h3>
            <p className="task-description">{task.description || "Sin descripción"}</p>
          </div>
          <span className="task-open-hint">{open ? "Ocultar" : "Ver detalles"}</span>
        </button>

        <div className="task-meta">
          <span className={`status status--${task.status}`}>
            {STATUS_LABELS[task.status] || task.status}
          </span>
          <span className={`priority priority--${task.priority || "media"}`}>
            Prioridad: {PRIORITY_LABELS[task.priority] || "Media"}
          </span>
          {task.dueDate && (
            <span className={`due-date${overdue ? " due-date--overdue" : ""}`}>
              Vence: {formatDueDate(task.dueDate)}
              {overdue ? " (atrasada)" : ""}
            </span>
          )}
          <span>Creada: {formatDate(task.createdAt)}</span>
        </div>

        {open && (
          <div className="task-details-body">
            <form className="comment-form" onSubmit={handleComment}>
              <input
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Escribe un comentario..."
                maxLength={500}
                aria-label={`Comentario para ${task.title}`}
              />
              <button className="btn btn-small" type="submit" disabled={sending || !comment.trim()}>
                {sending ? "Guardando..." : "Comentar"}
              </button>
            </form>

            <div className="task-subsection">
              <p className="task-subtitle">Comentarios ({comments.length})</p>
              {comments.length === 0 ? (
                <p className="task-empty">Sin comentarios.</p>
              ) : (
                <ul className="task-mini-list">
                  {comments.map((item) => (
                    <li key={item.id}>
                      <strong>{item.author}:</strong> {item.text}
                      <span className="task-mini-meta"> · {formatDate(item.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="task-subsection">
              <p className="task-subtitle">Historial reciente</p>
              {history.length === 0 ? (
                <p className="task-empty">Sin historial.</p>
              ) : (
                <ul className="task-mini-list">
                  {history.map((item) => (
                    <li key={item.id}>
                      <strong>{item.action}:</strong> {item.detail}
                      <span className="task-mini-meta"> · {item.actor} · {formatDate(item.at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="task-actions">
        <button
          className="btn btn-small"
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Editar ${task.title}`}
        >
          Editar
        </button>
        <button
          className="btn btn-small btn-danger"
          type="button"
          onClick={() => onDelete(task)}
          aria-label={`Eliminar ${task.title}`}
        >
          Eliminar
        </button>
      </div>
    </li>
  );
}
