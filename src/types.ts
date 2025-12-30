export type NoteId = string;

export type Note = {
  id: NoteId;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  color: string;
  text: string;
  createdAt: number;
};

export type Rect = { left: number; top: number; right: number; bottom: number };

export function rectFromDom(el: Element): Rect {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
}

export function pointInRect(clientX: number, clientY: number, rect: Rect): boolean {
  return clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
}
