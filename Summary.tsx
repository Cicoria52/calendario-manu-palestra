
import React from 'react';
import { LessonSlot } from '../types';
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';

interface SummaryProps {
  slots: LessonSlot[];
  onClose: () => void;
}

const Summary: React.FC<SummaryProps> = ({ slots, onClose }) => {
  const bookedSlots = slots
    .filter(s => s.isBooked)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-6 border-b pb-4">
          <h2 className="text-2xl font-bold text-gray-800">Riepilogo Settimanale</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 p-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {bookedSlots.length === 0 ? (
            <p className="text-center text-gray-500 py-10">Nessuna prenotazione trovata.</p>
          ) : (
            bookedSlots.map(slot => (
              <div key={slot.id} className="border-l-4 border-yellow-600 bg-gray-50 p-4 rounded-r-lg shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-semibold text-yellow-700 uppercase tracking-wider">
                      {format(parseISO(slot.date), 'EEEE d MMMM', { locale: it })}
                    </p>
                    <p className="text-lg font-bold text-gray-900">{slot.title}</p>
                    <p className="text-gray-600">Orario: {slot.startTime}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400 uppercase">Cliente</p>
                    <p className="font-semibold text-gray-900">{slot.bookedBy}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 pt-4 border-t flex justify-end">
          <button 
            onClick={() => window.print()}
            className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
            Stampa Riepilogo
          </button>
        </div>
      </div>
    </div>
  );
};

export default Summary;
