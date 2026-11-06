import { ServiceCategory } from '@/lib/types';
import { SlotCollisionWarning } from './serviceForm.types';

export const CATEGORIES: { value: ServiceCategory; label: string }[] = [
  { value: 'HOT_TUB', label: 'Чан на дровах' },
  { value: 'JACUZZI', label: 'Джакузі / Купіль' },
  { value: 'SAUNA', label: 'Сауна / Лазня' },
  { value: 'BBQ', label: 'Альтанка / Зона BBQ' },
  { value: 'TERRACE', label: 'Панорамна тераса' },
  { value: 'MASSAGE', label: 'Масаж / SPA' },
  { value: 'HOOKAH', label: 'Кальян' },
  { value: 'OTHER', label: 'Інша послуга' },
];

export const PRESET_HOURS = [
  '09:00', '10:00', '11:00', '12:00', '13:00', '14:00',
  '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00',
];

export const PRESET_HALF_HOURS = [
  '09:30', '10:30', '11:30', '12:30', '13:30', '14:30',
  '15:30', '16:30', '17:30', '18:30', '19:30', '20:30',
];

export function parseMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function formatMinutes(mins: number): string {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function autoGenerateSlotGrid(
  durationMin: number,
  bufferBefore: number,
  bufferAfter: number,
  startHour = 10,
  endHour = 23
): string[] {
  const startMin = startHour * 60;
  const endMin = endHour * 60;
  const turnaround = durationMin + bufferAfter + bufferBefore;

  const generated: string[] = [];
  let cur = startMin;
  while (cur + durationMin <= endMin) {
    generated.push(formatMinutes(cur));
    cur += turnaround;
  }
  return generated;
}

export function detectSlotCollisions(
  fixedSlots: string[],
  durationMin: number,
  bufferBefore: number,
  bufferAfter: number
): SlotCollisionWarning[] {
  if (fixedSlots.length <= 1) return [];

  const warnings: SlotCollisionWarning[] = [];
  const sorted = [...fixedSlots].sort((a, b) => parseMinutes(a) - parseMinutes(b));

  for (let i = 0; i < sorted.length - 1; i++) {
    const s1 = sorted[i];
    const s2 = sorted[i + 1];
    const s1Start = parseMinutes(s1);
    const s1CleanEnd = s1Start + durationMin + bufferAfter;
    const s2PrepStart = parseMinutes(s2) - bufferBefore;

    if (s1CleanEnd > s2PrepStart) {
      warnings.push({
        slot: s2,
        message: `Слот ${s2} накладається на ${s1}: сеанс з прибиранням завершиться о ${formatMinutes(s1CleanEnd)}, а підготовка до наступного має розпочатися о ${formatMinutes(s2PrepStart)}`,
      });
    }
  }

  return warnings;
}
