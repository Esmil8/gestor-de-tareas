import { randomUUID } from "node:crypto";
import { HttpError } from "../../shared/http-error.js";
import {
  DEFAULT_PRIORITY,
  DEFAULT_STATUS,
  DUE_DATE_PATTERN,
  PRIORITIES,
  STATUS_LABELS,
  STATUSES,
} from "./tasks.constants.js";
import * as repository from "./tasks.repository.js";

function isValidDate(value) {
  if (!DUE_DATE_PATTERN.test(value)) return false;

  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function validate(body) {
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const description =
    typeof body?.description === "string" ? body.description.trim() : "";
  const status = body?.status ?? DEFAULT_STATUS;
  const priority = body?.priority ?? DEFAULT_PRIORITY;
  const dueDate = typeof body?.dueDate === "string" ? body.dueDate.trim() : "";

  if (!title) throw new HttpError(400, "El título es obligatorio.");
  if (title.length > 80) {
    throw new HttpError(400, "El título supera los 80 caracteres.");
  }
  if (description.length > 300) {
    throw new HttpError(400, "La descripción supera los 300 caracteres.");
  }
  if (!STATUSES.has(status)) throw new HttpError(400, "Estado no válido.");
  if (!PRIORITIES.has(priority)) {
    throw new HttpError(400, "Prioridad no válida.");
  }
  if (dueDate && !isValidDate(dueDate)) {
    throw new HttpError(400, "Fecha límite no válida.");
  }

  return { title, description, status, priority, dueDate };
}

function historyEntry(action, detail = "", actor = "sistema") {
  return {
    id: randomUUID(),
    action,
    detail,
    actor,
    at: new Date().toISOString(),
  };
}

function diffHistory(before, after, actor) {
  const entries = [];
  if (before.title !== after.title) {
    entries.push(historyEntry("edición", `Título: "${before.title}" → "${after.title}"`, actor));
  }
  if (before.description !== after.description) {
    entries.push(historyEntry("edición", "Descripción actualizada.", actor));
  }
  if (before.status !== after.status) {
    entries.push(
      historyEntry(
        "cambio de estado",
        `${STATUS_LABELS[before.status] || before.status} → ${STATUS_LABELS[after.status] || after.status}`,
        actor
      )
    );
  }
  if (before.priority !== after.priority) {
    entries.push(historyEntry("edición", `Prioridad: ${before.priority} → ${after.priority}`, actor));
  }
  if (before.dueDate !== after.dueDate) {
    entries.push(historyEntry("edición", `Fecha límite: ${before.dueDate || "sin fecha"} → ${after.dueDate || "sin fecha"}`, actor));
  }
  if (entries.length === 0) {
    entries.push(historyEntry("edición", "Tarea guardada sin cambios visibles.", actor));
  }
  return entries;
}

function escapeCsv(value) {
  const text = String(value ?? "");
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function list() {
  return repository.findAll();
}

export function create(body, actor = "sistema") {
  const now = new Date().toISOString();
  const task = validate(body);
  return repository.insert({
    id: randomUUID(),
    ...task,
    comments: [],
    history: [historyEntry("creación", `Tarea creada: ${task.title}`, actor)],
    createdAt: now,
    updatedAt: now,
  });
}

export function update(id, body, actor = "sistema") {
  const existing = repository.findById(id);
  if (!existing) throw new HttpError(404, "Tarea no encontrada.");
  const next = validate(body);

  return repository.replace(id, {
    ...existing,
    ...next,
    history: [...(existing.history || []), ...diffHistory(existing, next, actor)],
    updatedAt: new Date().toISOString(),
  });
}

export function remove(id) {
  if (!repository.remove(id)) {
    throw new HttpError(404, "Tarea no encontrada.");
  }
}

export function addComment(id, body, actor = "sistema") {
  const existing = repository.findById(id);
  if (!existing) throw new HttpError(404, "Tarea no encontrada.");
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) throw new HttpError(400, "El comentario es obligatorio.");
  if (text.length > 500) throw new HttpError(400, "El comentario supera los 500 caracteres.");

  const comment = {
    id: randomUUID(),
    text,
    author: actor,
    createdAt: new Date().toISOString(),
  };

  return repository.replace(id, {
    ...existing,
    comments: [...(existing.comments || []), comment],
    history: [
      ...(existing.history || []),
      historyEntry("comentario", `Comentario agregado por ${actor}.`, actor),
    ],
    updatedAt: new Date().toISOString(),
  });
}

export function exportCsv() {
  const header = ["id", "title", "description", "status", "priority", "dueDate", "commentsCount", "createdAt", "updatedAt"];
  const rows = repository.findAll().map((task) => [
    task.id,
    task.title,
    task.description,
    task.status,
    task.priority,
    task.dueDate,
    (task.comments || []).length,
    task.createdAt,
    task.updatedAt,
  ]);
  return [header, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
}
