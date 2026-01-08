
import { format, startOfWeek, addDays } from 'date-fns';
import { it } from 'date-fns/locale';
import { LessonSlot } from './types';

// Identificativo univoco per il database dello studio
const STUDIO_ID = 'studio_performance_donati_production_v1_stable';
const KV_URL = `https://kvstore.io/api/v1/items/${STUDIO_ID}`;

export const getWeekDays = (date: Date) => {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
};

export const fetchCloudSlots = async (): Promise<LessonSlot[]> => {
  try {
    const response = await fetch(KV_URL, { 
      cache: 'no-store',
      headers: { 'Accept': 'application/json' }
    });
    if (!response.ok) return [];
    const data = await response.json();
    return data.value ? JSON.parse(data.value) : [];
  } catch (e) {
    console.warn("Recupero dati da backup locale...");
    const local = localStorage.getItem('studio_performance_backup');
    return local ? JSON.parse(local) : [];
  }
};

export const saveCloudSlots = async (slots: LessonSlot[]): Promise<boolean> => {
  try {
    localStorage.setItem('studio_performance_backup', JSON.stringify(slots));
    
    const response = await fetch(KV_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value: JSON.stringify(slots) })
    });
    return response.ok;
  } catch (e) {
    console.error("Errore critico durante il salvataggio cloud:", e);
    return false;
  }
};
