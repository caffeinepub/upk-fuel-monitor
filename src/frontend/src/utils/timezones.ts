export function formatWITDateTime(date: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Jayapura',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };
  
  return new Intl.DateTimeFormat('id-ID', options).format(date);
}

export function formatWITDate(date: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Jayapura',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  
  return new Intl.DateTimeFormat('id-ID', options).format(date);
}
