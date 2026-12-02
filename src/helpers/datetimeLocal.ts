/** Converte ISO ↔ valor de input datetime-local (horário local, sem drift UTC). */

export function paraDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function deDatetimeLocal(valor: string): string {
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  return d.toISOString();
}
