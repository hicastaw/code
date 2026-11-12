// Snapshot of an interface object for the React UI: every control of the view (Input, Select, File, Label,
// Table, Button) under its attribute name, entity objects read through their get...() methods.
// The UI shows exactly these controls; hidden attributes of the view (orderId, query, cart...) are not sent.
import { Button, File as FileControl, Input, Label, Select, Table } from "../src/view/common/controls.ts";
import { viewControls } from "./view-controls.ts";
import type { User } from "../src/model/User.ts";

export type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

/** An entity object as plain data: { id, name, variants: [...] }, nested objects up to `depth` levels. */
export function entity(o: unknown, depth = 5): Json {
  if (o === null || o === undefined) return null;
  if (typeof o === "number" || typeof o === "string" || typeof o === "boolean") return o;
  if (o instanceof Date) return isNaN(o.getTime()) || o.getTime() === 0 ? null : o.toISOString();
  if (Array.isArray(o)) return o.map((x) => entity(x, depth));            // a list is not a level of its own
  if (typeof o !== "object" || o instanceof Float32Array) return null;
  if (depth === 0) return null;
  const out: { [k: string]: Json } = {};
  for (let p = Object.getPrototypeOf(o); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
    for (const m of Object.getOwnPropertyNames(p)) {
      if (!m.startsWith("get") || m.length < 4 || m === "getPassword" || m === "getVector") continue;
      const key = m[3].toLowerCase() + m.slice(4);
      if (key in out) continue;
      const fn = (o as Record<string, unknown>)[m];
      if (typeof fn === "function" && fn.length === 0) out[key] = entity((fn as () => unknown).call(o), depth - 1);
    }
  }
  return out;
}

export interface Snapshot {
  view: string;
  seq: number;
  controls: { [name: string]: Json };
  user: Json;
  flash: string;
  canBack: boolean;
}

/** Controls of a view object, keyed by attribute name. */
export function controls(view: object): { [name: string]: Json } {
  const out: { [name: string]: Json } = {};
  for (const [name, c] of Object.entries(viewControls(view))) {
    if (c instanceof Input) out[name] = { kind: "input", value: c.value };
    else if (c instanceof Select) out[name] = { kind: "select", value: c.value, options: c.options, labels: c.labels };
    else if (c instanceof FileControl) out[name] = { kind: "file" };
    else if (c instanceof Label) out[name] = { kind: "label", text: c.text, data: entity(c.data) };
    else if (c instanceof Table) {
      out[name] = { kind: "table", rows: c.rows.map((r) => entity(r)), selected: c.selected === null ? -1 : c.rows.indexOf(c.selected) };
    } else if (c instanceof Button) out[name] = { kind: "button" };
  }
  return out;
}

export function snapshot(view: object, seq: number, user: User | null, flash: string, canBack: boolean): Snapshot {
  const u = entity(user, 1);
  return { view: view.constructor.name, seq, controls: controls(view), user: u, flash, canBack };
}
