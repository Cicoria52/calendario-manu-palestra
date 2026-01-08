
import React, { useState, useEffect, useCallback } from 'react';
import { format, addWeeks, subWeeks, isSameDay, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';
import { LessonSlot, UserRole } from './types';
import { BUSINESS_HOURS } from './constants';
import { getWeekDays, fetchCloudSlots, saveCloudSlots } from './utils';
import Logo from './components/Logo';
import Summary from './components/Summary';

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [role, setRole] = useState<UserRole>(UserRole.CLIENT);
  const [slots, setSlots] = useState<LessonSlot[]>([]);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [bookingName, setBookingName] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<LessonSlot | null>(null);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Password protection state
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);

  // Caricamento iniziale e Polling (ogni 10 secondi)
  const loadData = useCallback(async (showLoader = false) => {
    if (showLoader) setIsSyncing(true);
    const cloudData = await fetchCloudSlots();
    setSlots(cloudData);
    setLastUpdated(new Date());
    setIsSyncing(false);
  }, []);

  useEffect(() => {
    loadData(true);
    const interval = setInterval(() => loadData(), 10000); // Controlla aggiornamenti ogni 10s
    return () => clearInterval(interval);
  }, [loadData]);

  const syncData = async (updatedSlots: LessonSlot[]) => {
    setIsSyncing(true);
    setSlots(updatedSlots);
    const success = await saveCloudSlots(updatedSlots);
    if (success) setLastUpdated(new Date());
    setIsSyncing(false);
  };

  const weekDays = getWeekDays(currentDate);

  const handlePrevWeek = () => setCurrentDate(subWeeks(currentDate, 1));
  const handleNextWeek = () => setCurrentDate(addWeeks(currentDate, 1));
  const handleToday = () => setCurrentDate(new Date());

  const handleRoleToggle = () => {
    if (role === UserRole.ADMIN) {
      setRole(UserRole.CLIENT);
    } else {
      setIsPasswordModalOpen(true);
      setAdminPassword('');
      setPasswordError(false);
    }
  };

  const verifyAdminPassword = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (adminPassword === 'jecchino') {
      setRole(UserRole.ADMIN);
      setIsPasswordModalOpen(false);
      setPasswordError(false);
    } else {
      setPasswordError(true);
    }
  };

  const addSlot = (date: string, hour: string) => {
    if (!newLessonTitle.trim()) return;
    const newSlot: LessonSlot = {
      id: `${date}-${hour}-${Date.now()}`,
      date,
      startTime: hour,
      title: newLessonTitle,
      isBooked: false
    };
    syncData([...slots, newSlot]);
    setNewLessonTitle('');
    setSelectedSlot(null);
  };

  const deleteSlot = (id: string) => {
    syncData(slots.filter(s => s.id !== id));
  };

  const bookSlot = () => {
    if (!bookingName.trim() || !selectedSlot) return;
    const updated = slots.map(s => 
      s.id === selectedSlot.id 
        ? { ...s, isBooked: true, bookedBy: bookingName } 
        : s
    );
    syncData(updated);
    setBookingName('');
    setSelectedSlot(null);
  };

  const unbookSlot = (id: string) => {
    const updated = slots.map(s => 
      s.id === id ? { ...s, isBooked: false, bookedBy: undefined } : s
    );
    syncData(updated);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col pb-20 md:pb-0">
      {/* Header */}
      <header className="bg-black text-white p-4 shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <Logo className="h-14 w-14 border border-white rounded-lg p-1" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight">Studio Performance</h1>
                <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`} title={isSyncing ? "Sincronizzazione..." : "Sincronizzato"}></div>
              </div>
              <p className="text-sm text-yellow-500 font-medium">Dott.ssa Emanuela Donati</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden md:block text-[10px] text-gray-500 mr-2 italic">
              Ultimo aggiornamento: {lastUpdated ? format(lastUpdated, 'HH:mm:ss') : '...'}
            </div>
            <button 
              onClick={handleRoleToggle}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                role === UserRole.ADMIN 
                  ? 'bg-yellow-600 text-white shadow-[0_0_10px_rgba(202,138,4,0.5)]' 
                  : 'bg-gray-800 text-gray-300 hover:text-white border border-gray-700'
              }`}
            >
              {role === UserRole.ADMIN ? 'MODALITÀ ADMIN' : 'PASSA AD ADMIN'}
            </button>
            {role === UserRole.ADMIN && (
              <button 
                onClick={() => setIsSummaryOpen(true)}
                className="bg-white text-black px-4 py-2 rounded-full text-xs font-bold hover:bg-yellow-500 transition-colors shadow-sm"
              >
                RIEPILOGO
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Calendar Controls */}
      <div className="bg-white border-b px-4 py-3 sticky top-[88px] md:top-[88px] z-30 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <button onClick={handlePrevWeek} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <h2 className="text-lg font-semibold text-gray-800 hidden sm:block">
              {format(weekDays[0], 'MMMM yyyy', { locale: it }).toUpperCase()}
            </h2>
            <button onClick={handleNextWeek} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
          <div className="flex gap-2 items-center">
            {isSyncing && <span className="text-[10px] text-yellow-600 font-bold animate-pulse mr-2">SYNC...</span>}
            <button onClick={handleToday} className="px-4 py-1.5 border border-gray-300 rounded text-sm font-medium hover:bg-gray-50 transition-colors">Oggi</button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-2 md:p-6 overflow-x-auto">
        <div className="min-w-[800px] md:min-w-0 bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
          {/* Days Header */}
          <div className="grid grid-cols-8 border-b bg-gray-50">
            <div className="p-4 border-r bg-gray-100 font-bold text-gray-500 text-xs text-center uppercase">Orario</div>
            {weekDays.map(day => (
              <div key={day.toString()} className={`p-3 text-center border-r last:border-r-0 ${isSameDay(day, new Date()) ? 'bg-yellow-50' : ''}`}>
                <div className="text-xs font-bold text-gray-400 uppercase">{format(day, 'EEE', { locale: it })}</div>
                <div className={`text-xl font-bold ${isSameDay(day, new Date()) ? 'text-yellow-600' : 'text-gray-800'}`}>
                  {format(day, 'd')}
                </div>
              </div>
            ))}
          </div>

          {/* Time Rows */}
          <div className="divide-y">
            {BUSINESS_HOURS.map(hour => (
              <div key={hour} className="grid grid-cols-8 group">
                <div className="p-4 border-r bg-gray-50 text-gray-400 font-medium text-sm text-center">
                  {hour}
                </div>
                {weekDays.map(day => {
                  const dateStr = format(day, 'yyyy-MM-dd');
                  const currentSlots = slots.filter(s => s.date === dateStr && s.startTime === hour);

                  return (
                    <div 
                      key={`${dateStr}-${hour}`} 
                      className={`p-2 border-r last:border-r-0 min-h-[100px] transition-colors relative ${
                        role === UserRole.ADMIN ? 'hover:bg-gray-50 cursor-pointer' : ''
                      }`}
                      onClick={() => {
                        if (role === UserRole.ADMIN && currentSlots.length === 0) {
                          setSelectedSlot({ id: 'new', date: dateStr, startTime: hour, title: '', isBooked: false });
                        }
                      }}
                    >
                      {currentSlots.length > 0 ? (
                        currentSlots.map(slot => (
                          <div 
                            key={slot.id} 
                            className={`p-2 rounded-lg text-xs shadow-sm mb-1 border-l-4 h-full flex flex-col justify-between ${
                              slot.isBooked 
                                ? 'bg-gray-800 text-white border-yellow-600' 
                                : 'bg-yellow-50 text-yellow-900 border-yellow-400'
                            }`}
                          >
                            <div>
                              <div className="font-bold uppercase mb-1 leading-tight">{slot.title}</div>
                              {slot.isBooked && (
                                <div className="text-[10px] bg-yellow-600 px-1 py-0.5 rounded inline-block font-semibold">
                                  {slot.bookedBy}
                                </div>
                              )}
                            </div>
                            
                            <div className="mt-2 flex gap-1">
                              {role === UserRole.CLIENT && !slot.isBooked && (
                                <button 
                                  onClick={(e) => { e.stopPropagation(); setSelectedSlot(slot); }}
                                  className="w-full bg-white text-black font-bold py-1 rounded hover:bg-yellow-400 transition shadow-sm border border-yellow-200"
                                >
                                  PRENOTA
                                </button>
                              )}
                              {role === UserRole.ADMIN && (
                                <div className="flex gap-1 w-full">
                                  {slot.isBooked && (
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); unbookSlot(slot.id); }}
                                      className="flex-1 bg-white text-black font-bold py-1 rounded hover:bg-red-100 transition text-[10px]"
                                      title="Libera slot"
                                    >
                                      LIBERA
                                    </button>
                                  )}
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); deleteSlot(slot.id); }}
                                    className="p-1 bg-red-600 text-white rounded hover:bg-red-700 transition"
                                    title="Elimina lezione"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        role === UserRole.ADMIN && (
                          <div className="opacity-0 group-hover:opacity-100 flex items-center justify-center h-full transition-opacity">
                             <span className="text-yellow-600 font-bold text-2xl">+</span>
                          </div>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Admin Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-[60] backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-center mb-6">
              <div className="bg-black p-3 rounded-xl shadow-lg border border-yellow-600/30">
                 <svg className="w-8 h-8 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
              </div>
            </div>
            <h3 className="text-xl font-bold text-center mb-1 text-gray-900">Accesso Riservato</h3>
            <p className="text-sm text-gray-500 text-center mb-6">Inserisci la password per gestire il calendario</p>
            
            <form onSubmit={verifyAdminPassword} className="space-y-4">
              <div>
                <input 
                  type="password" 
                  value={adminPassword}
                  onChange={(e) => {
                    setAdminPassword(e.target.value);
                    setPasswordError(false);
                  }}
                  placeholder="Password"
                  className={`w-full border-2 rounded-xl p-3 outline-none transition text-center font-bold tracking-widest ${
                    passwordError ? 'border-red-500 bg-red-50' : 'border-gray-100 focus:border-yellow-500 shadow-inner'
                  }`}
                  autoFocus
                />
                {passwordError && <p className="text-xs text-red-500 mt-1 text-center font-semibold uppercase tracking-tighter">Accesso negato</p>}
              </div>
              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)} 
                  className="flex-1 py-3 font-bold text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200 transition"
                >
                  Annulla
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 font-bold text-white bg-black rounded-xl hover:bg-yellow-600 transition shadow-lg"
                >
                  ACCEDI
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking / Lesson Creation Modal */}
      {selectedSlot && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-in fade-in zoom-in duration-200">
            <h3 className="text-2xl font-bold mb-2 text-gray-900">
              {selectedSlot.id === 'new' ? 'Inserisci Lezione' : 'Prenota Lezione'}
            </h3>
            <p className="text-sm text-gray-500 mb-6 font-medium">
              {format(parseISO(selectedSlot.date), 'EEEE d MMMM', { locale: it })} alle ore {selectedSlot.startTime}
            </p>

            {selectedSlot.id === 'new' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Nome della lezione</label>
                  <input 
                    type="text" 
                    value={newLessonTitle}
                    onChange={(e) => setNewLessonTitle(e.target.value)}
                    placeholder="es. Pilates Private, Training..."
                    className="w-full border-2 border-gray-100 rounded-xl p-3 focus:border-yellow-500 outline-none transition font-medium shadow-inner"
                    autoFocus
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button onClick={() => setSelectedSlot(null)} className="flex-1 py-3 font-bold text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200 transition">Annulla</button>
                  <button 
                    onClick={() => addSlot(selectedSlot.date, selectedSlot.startTime)} 
                    className="flex-1 py-3 font-bold text-white bg-black rounded-xl hover:bg-yellow-600 transition shadow-lg"
                  >
                    CONFERMA
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-yellow-50 p-4 rounded-xl mb-4 border border-yellow-100 shadow-sm">
                  <p className="text-xs text-yellow-600 font-bold uppercase mb-1">Sessione</p>
                  <p className="text-lg text-yellow-900 font-bold leading-tight">{selectedSlot.title}</p>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Il tuo nome</label>
                  <input 
                    type="text" 
                    value={bookingName}
                    onChange={(e) => setBookingName(e.target.value)}
                    placeholder="Nome e Cognome"
                    className="w-full border-2 border-gray-100 rounded-xl p-3 focus:border-yellow-500 outline-none transition font-medium shadow-inner"
                    autoFocus
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button onClick={() => setSelectedSlot(null)} className="flex-1 py-3 font-bold text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200 transition">Annulla</button>
                  <button 
                    onClick={bookSlot} 
                    className="flex-1 py-3 font-bold text-white bg-yellow-600 rounded-xl hover:bg-yellow-700 transition shadow-lg"
                  >
                    PRENOTA ORA
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Summary View */}
      {isSummaryOpen && (
        <Summary slots={slots} onClose={() => setIsSummaryOpen(false)} />
      )}

      {/* Footer Info (Mobile) */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t p-3 flex justify-around items-center z-40 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        <div className="text-center">
          <p className="text-[10px] text-gray-400 font-bold uppercase">Ruolo</p>
          <p className="text-sm font-bold text-yellow-600">{role === UserRole.ADMIN ? 'Amministratore' : 'Cliente'}</p>
        </div>
        <div className="flex gap-2">
            <button 
              onClick={handleRoleToggle}
              className={`px-4 py-2 rounded-full text-[10px] font-bold transition-all border ${
                role === UserRole.ADMIN 
                  ? 'bg-yellow-600 text-white border-yellow-700' 
                  : 'bg-gray-100 text-gray-700 border-gray-200'
              }`}
            >
              {role === UserRole.ADMIN ? 'MODALITÀ CLIENTE' : 'ADMIN'}
            </button>
            {role === UserRole.ADMIN && (
              <button 
                onClick={() => setIsSummaryOpen(true)}
                className="bg-black text-white px-4 py-2 rounded-full font-bold text-[10px] shadow-lg"
              >
                RIEPILOGO
              </button>
            )}
        </div>
      </footer>
    </div>
  );
};

export default App;
