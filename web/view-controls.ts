// The web adapter accesses UML private controls only through the View's public getters.
import { Button, File as FileControl, Input, Label, Select, Table } from "../src/view/common/controls.ts";

type Control = Button | FileControl | Input | Label | Select | Table<unknown>;

export function viewControls(view: object): Record<string, Control> {
  const controls: Record<string, Control> = Object.create(null);
  const prototype = Object.getPrototypeOf(view);
  for (const name of Object.getOwnPropertyNames(prototype)) {
    if (!/^get(?:In|Out|Sub)/.test(name)) continue;
    const getter: unknown = Object.getOwnPropertyDescriptor(prototype, name)?.value;
    if (typeof getter !== "function" || getter.length !== 0) continue;
    const control: unknown = getter.call(view);
    if (control instanceof Button || control instanceof FileControl || control instanceof Input
      || control instanceof Label || control instanceof Select || control instanceof Table) {
      const attribute = name[3].toLowerCase() + name.slice(4);
      controls[attribute] = control;
    }
  }
  return controls;
}

/** Apply browser inputs and dispatch the existing button or table handler. */
export async function act(view: object, values: Iterable<[string, unknown]>, action: string): Promise<void> {
  const controls = viewControls(view);
  for (const [key, value] of values) {
    if (key.endsWith("__sel")) {
      const table = controls[key.slice(0, -5)];
      if (table instanceof Table) table.selected = table.rows[Number(value)] ?? null;
      continue;
    }
    const control = controls[key];
    if ((control instanceof Input || control instanceof Select) && typeof value === "string") control.value = value;
    else if (control instanceof Label && typeof value === "string") control.text = value;
    else if (control instanceof FileControl && value instanceof Blob) control.value = value.size > 0 ? value : null;
  }
  const [name, row] = action.split(":");
  const control = controls[name];
  if (control instanceof Button) await control.click();
  else if (control instanceof Table && control.rows[Number(row)] !== undefined) await control.select(control.rows[Number(row)]);
}
