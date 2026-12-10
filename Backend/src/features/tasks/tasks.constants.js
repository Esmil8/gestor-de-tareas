export const STATUSES = new Set(["pendiente", "en-progreso", "completada"]);
export const PRIORITIES = new Set(["alta", "media", "baja"]);
export const DEFAULT_STATUS = "pendiente";
export const DEFAULT_PRIORITY = "media";
export const DUE_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const STATUS_LABELS = {
  pendiente: "Pendiente",
  "en-progreso": "En progreso",
  completada: "Completada",
};

export const PRIORITY_LABELS = {
  alta: "Alta",
  media: "Media",
  baja: "Baja",
};
