import * as service from "./tasks.service.js";

function actor(req) {
  return req.user?.username || "sistema";
}

export function list(_req, res) {
  res.json(service.list());
}

export function create(req, res) {
  res.status(201).json(service.create(req.body, actor(req)));
}

export function update(req, res) {
  res.json(service.update(req.params.id, req.body, actor(req)));
}

export function remove(req, res) {
  service.remove(req.params.id);
  res.status(204).end();
}

export function addComment(req, res) {
  res.status(201).json(service.addComment(req.params.id, req.body, actor(req)));
}

export function exportCsv(_req, res) {
  const csv = service.exportCsv();
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="tareas.csv"');
  res.send(csv);
}
