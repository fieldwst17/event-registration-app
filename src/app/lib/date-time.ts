const BANGKOK_OFFSET_MS = 7 * 60 * 60 * 1000;

const WEEKDAY_SHORT_TH = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];

function pad2(value: number) {
  return String(value).padStart(2, "0");
}

function getBangkokParts(input: string | Date) {
  const utcDate = new Date(input);
  const bangkokVirtualUtc = new Date(utcDate.getTime() + BANGKOK_OFFSET_MS);

  return {
    year: bangkokVirtualUtc.getUTCFullYear(),
    month: bangkokVirtualUtc.getUTCMonth() + 1,
    day: bangkokVirtualUtc.getUTCDate(),
    weekday: bangkokVirtualUtc.getUTCDay(),
    hour: bangkokVirtualUtc.getUTCHours(),
    minute: bangkokVirtualUtc.getUTCMinutes(),
    second: bangkokVirtualUtc.getUTCSeconds(),
  };
}

export function toBangkokDayKey(input: string | Date) {
  const { year, month, day } = getBangkokParts(input);
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function formatWeekdayTH(input: string | Date) {
  const { weekday } = getBangkokParts(input);
  return WEEKDAY_SHORT_TH[weekday] ?? "-";
}

export function formatDateTimeTH(input: string | Date) {
  const { year, month, day, hour, minute, second } = getBangkokParts(input);
  const buddhistYear = year + 543;

  return `${day}/${month}/${buddhistYear} ${pad2(hour)}:${pad2(minute)}:${pad2(second)}`;
}
