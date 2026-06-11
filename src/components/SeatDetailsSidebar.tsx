/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Seat, SeatingZone, SeatStats } from '../types';
import {
  X,
  User,
  Trash2,
  Bookmark,
  Check,
  Search,
  Users,
  Grid,
  Shield,
  HelpCircle,
  Sparkles,
  Award,
} from 'lucide-react';

interface SeatDetailsSidebarProps {
  selectedSeat: Seat | null;
  onClose: () => void;
  onUpdateSeat: (seatId: string, name: string | null, notes: string, isVip: boolean) => void;
  onClearSeat: (seatId: string) => void;
  zones: SeatingZone[];
  stats: SeatStats;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectSeat: (seatId: string) => void;
}

export const SeatDetailsSidebar: React.FC<SeatDetailsSidebarProps> = ({
  selectedSeat,
  onClose,
  onUpdateSeat,
  onClearSeat,
  zones,
  stats,
  searchQuery,
  onSearchChange,
  onSelectSeat,
}) => {
  // Local form states
  const [nameInput, setNameInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [isVipInput, setIsVipInput] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'directory'>('details');
  const [filterType, setFilterType] = useState<'all' | 'filled' | 'available' | 'vips'>('all');

  // Load selected seat details into form on mount/change
  useEffect(() => {
    if (selectedSeat) {
      setNameInput(selectedSeat.name || '');
      setNotesInput(selectedSeat.notes || '');
      setIsVipInput(selectedSeat.isVip || false);
      setActiveTab('details');
    }
  }, [selectedSeat]);

  // Handle form save
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSeat) return;
    onUpdateSeat(
      selectedSeat.id,
      nameInput.trim() ? nameInput.trim() : null,
      notesInput.trim(),
      isVipInput
    );
  };

  // Extract all assigned guests to helper with listing them in the directory
  const allSeats: Seat[] = zones.flatMap((z) => z.tables.flatMap((t) => t.seats));

  // Determine sorted Guest Directory list
  const guestDirectory = allSeats
    .filter((seat) => {
      // Filter by seating status
      if (filterType === 'filled' && !seat.name) return false;
      if (filterType === 'available' && seat.name) return false;
      if (filterType === 'vips' && (!seat.name || !seat.isVip)) return false;

      // Filter by search query keyword
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return (
        seat.name?.toLowerCase().includes(query) ||
        seat.notes?.toLowerCase().includes(query) ||
        seat.tableName.toLowerCase().includes(query) ||
        seat.zoneName.toLowerCase().includes(query) ||
        seat.label.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      const aName = a.name || 'ZZZZZ';
      const bName = b.name || 'ZZZZZ';
      return aName.localeCompare(bName);
    });

  return (
    <div className="flex flex-col h-full bg-white border-l border-slate-200 shadow-xl overflow-hidden select-none">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-zinc-100 flex items-center justify-between bg-emerald-950 text-amber-100">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-amber-400" />
          <h2 className="font-display font-bold text-lg tracking-wide">Pannello di Controllo</h2>
        </div>
        {selectedSeat && (
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Mode Tabs */}
      <div className="flex border-b border-slate-100">
        <button
          onClick={() => setActiveTab('details')}
          className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'details'
              ? 'border-emerald-700 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          {selectedSeat ? 'Profilo Invitato' : 'Riepilogo Posti'}
        </button>
        <button
          onClick={() => setActiveTab('directory')}
          className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'directory'
              ? 'border-emerald-700 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Elenco Invitati ({guestDirectory.length})
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {activeTab === 'details' ? (
          /* Active Selected Seat Form */
          selectedSeat ? (
            <div className="space-y-4">
              {/* Highlight card for selected seat */}
              <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">
                      {selectedSeat.zoneName}
                    </p>
                    <h3 className="font-display font-bold text-slate-900 text-base">
                      {selectedSeat.tableName} • Seat {selectedSeat.label}
                    </h3>
                  </div>
                  <div className="h-9 w-9 rounded-full bg-emerald-700 text-white flex items-center justify-center font-mono font-bold text-sm shadow-sm">
                    {selectedSeat.label}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-slate-500 font-mono">
                  <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                    {selectedSeat.type === 'staff' ? 'Tavolo d\'Onore Sposi' : 'Tavolo Invitati'}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-semibold ${
                      selectedSeat.name
                        ? 'bg-slate-200 text-slate-700'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    Stato: {selectedSeat.name ? 'Assegnato' : 'Libero'}
                  </span>
                </div>
              </div>

              {/* Assignment Form */}
              <form onSubmit={handleSave} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 tracking-wide block">
                    Nome dell'Invitato <span className="text-slate-400 font-normal">(Lascia vuoto per liberare il posto)</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-emerald-600" />
                    <input
                      type="text"
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                      placeholder="es. Sofia Moretti"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 tracking-wide block">
                    Note di Seduta / Alimentari / Celiachia
                  </label>
                  <textarea
                    className="w-full p-2 border border-slate-200 rounded-lg text-sm text-slate-800 h-20 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                    placeholder="Allergie, intolleranze, menu bambini o dettagli logistici..."
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                  />
                </div>

                {/* VIP Checkbox toggles */}
                {selectedSeat.type !== 'staff' && (
                  <label className="flex items-center gap-2.5 p-2 border border-amber-100 bg-amber-50/30 rounded-lg cursor-pointer hover:bg-amber-50/50 transition-colors select-none">
                    <input
                      type="checkbox"
                      checked={isVipInput}
                      onChange={(e) => setIsVipInput(e.target.checked)}
                      className="rounded border-amber-300 text-amber-500 focus:ring-amber-500 h-4 w-4"
                    />
                    <div>
                      <span className="text-xs font-bold text-amber-800 block flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-amber-500" /> Segna come Ospite VIP
                      </span>
                      <span className="text-[10px] text-amber-600 block leading-tight">
                        Applica un'evidenziazione dorata e stelline d'onore
                      </span>
                    </div>
                  </label>
                )}

                {/* Buttons controls */}
                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-2 px-4 bg-emerald-700 text-white font-medium rounded-lg text-sm transition-colors hover:bg-emerald-800 active:scale-[0.98] shadow flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Salva Selezione
                  </button>
                  {selectedSeat.name && (
                    <button
                      type="button"
                      onClick={() => {
                        onClearSeat(selectedSeat.id);
                        setNameInput('');
                        setNotesInput('');
                        setIsVipInput(false);
                      }}
                      className="py-2 px-3 border border-red-200 text-red-600 font-medium rounded-lg text-sm hover:bg-red-50 transition-colors active:scale-[0.98]"
                      title="Clear Guest Registration"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </form>

              {/* Informative seating assistance tips */}
              <div className="p-3 bg-stone-50 rounded-lg border border-stone-200/55 flex gap-2.5">
                <HelpCircle className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                <p className="text-[11px] text-zinc-600 leading-normal">
                  Stai assegnando un posto a <strong className="font-semibold text-stone-700">Borgo Musolino</strong>. Scrivi un nome nel campo sovrastante per occupare la sedia. Gli ospiti VIP hanno un bordo dorato. Lascia vuoto il nome per liberare la sedia.
                </p>
              </div>
            </div>
          ) : (
            /* General Room Seat Layout Stats Dashboard */
            <div className="space-y-5">
              {/* Summary Tally Cards */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                    Posti Disponibili
                  </span>
                  <p className="font-display font-extrabold text-emerald-900 text-2xl mt-0.5">
                    {stats.available}
                  </p>
                  <span className="text-[10px] text-emerald-700 block mt-0.5">
                    Spazio Libero (Verde)
                  </span>
                </div>

                <div className="p-3 bg-stone-100 border border-stone-200 rounded-xl">
                  <span className="text-[10px] font-bold text-stone-700 uppercase tracking-wider block">
                    Ospiti Assegnati
                  </span>
                  <p className="font-display font-extrabold text-stone-900 text-2xl mt-0.5">
                    {stats.filled}
                  </p>
                  <span className="text-[10px] text-stone-600 block mt-0.5">
                    Posto Occupato (Grigio)
                  </span>
                </div>
              </div>

              {/* Additional statistics */}
              <div className="bg-stone-50 rounded-xl p-3 border border-stone-200/60 space-y-3">
                <h4 className="font-display font-bold text-xs text-stone-800 uppercase tracking-widest flex items-center gap-1.5">
                  <Grid className="w-3.5 h-3.5 text-emerald-800" /> Caratteristiche Tenuta
                </h4>

                <div className="space-y-2">
                  {/* Progress bar */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                      <span>Stato Assegnazione Ricevimento</span>
                      <span>{Math.round((stats.filled / stats.total) * 100) || 0}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-700 h-full rounded-full transition-all duration-500"
                        style={{ width: `${(stats.filled / stats.total) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-1 text-xs">
                    <div className="flex justify-between py-1 border-b border-stone-200/50">
                      <span className="text-zinc-500">Chairs Totali:</span>
                      <span className="font-semibold text-slate-800 font-mono">{stats.total}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-stone-200/50">
                      <span className="text-zinc-500">Ospiti VIP:</span>
                      <span className="font-bold text-amber-600 font-mono">{stats.vip} ★</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-stone-200/50 col-span-2">
                      <span className="text-zinc-500">Tavolo d'Onore (Sposi):</span>
                      <span className="font-semibold text-emerald-800 font-mono">2 Posti (Sp. / Sp.)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Instructions Callout */}
              <div className="p-3 border border-emerald-100 bg-emerald-50/20 rounded-xl space-y-1.5">
                <h5 className="font-display font-medium text-xs text-emerald-950">Istruzioni d'Uso:</h5>
                <ol className="list-decimal list-inside text-[11px] text-zinc-600 space-y-1 leading-normal font-sans">
                  <li>Clicca su qualsiasi cerchio-sedia verde sulla mappa.</li>
                  <li>Digita il nome dell'invitato nel pannello Profilo.</li>
                  <li>Associa note alimentari, celiachia o allergie.</li>
                  <li>Premi <strong>Salva Selezione</strong> (diventerà Grigio).</li>
                  <li>Clicca su <strong>Stampa Planimetria</strong> nell'intestazione per stampare.</li>
                </ol>
              </div>
            </div>
          )
        ) : (
          /* Seating Directory panel */
          <div className="space-y-4 flex flex-col h-full">
            {/* Directory Sub-Filters */}
            <div className="space-y-2">
              <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
                {(['all', 'filled', 'available', 'vips'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setFilterType(filter)}
                    className={`flex-1 py-1 px-1 text-[10px] uppercase font-bold tracking-wider rounded transition-colors ${
                      filterType === filter
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {filter === 'vips' ? '★ VIP' : filter}
                  </button>
                ))}
              </div>

              {/* Search directory */}
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cerca e filtra invitati..."
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 bg-slate-50"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
              </div>
            </div>

            {/* Directory List Container */}
            <div className="flex-1 overflow-y-auto max-h-[360px] md:max-h-[500px] border border-slate-100 rounded-xl bg-slate-50 p-1 divide-y divide-slate-100">
              {guestDirectory.length > 0 ? (
                guestDirectory.map((seat) => (
                  <div
                    key={seat.id}
                    onClick={() => onSelectSeat(seat.id)}
                    className={`p-2.5 rounded-lg transition-all cursor-pointer text-left flex items-start gap-2.5 ${
                      selectedSeat?.id === seat.id
                        ? 'bg-blue-50/80 border border-blue-200'
                        : 'hover:bg-white border border-transparent'
                    }`}
                  >
                    {/* Circle badge */}
                    <div
                      className={`h-7 w-7 rounded-full text-white font-mono font-bold text-[9px] shrink-0 flex items-center justify-center ${
                        seat.name
                          ? seat.isVip
                            ? 'bg-amber-500 text-slate-950 border border-amber-600 animate-pulse'
                            : 'bg-slate-400'
                          : 'bg-emerald-500'
                      }`}
                    >
                      {seat.label}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className={`text-xs truncate ${seat.name ? 'font-bold text-slate-800' : 'italic text-emerald-700'}`}>
                          {seat.name || 'Posto Libero Disponibile'}
                        </p>
                        {seat.isVip && (
                          <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1 rounded flex items-center gap-0.5 shrink-0">
                            ★ VIP
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 truncate font-mono mt-0.5">
                        {seat.tableName} ({seat.zoneName})
                      </p>
                      {seat.notes && (
                        <p className="text-[10px] text-slate-400 mt-1 truncate border-l-2 border-slate-200 pl-1.5 leading-tight italic">
                          {seat.notes}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 px-4">
                  <User className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-600">Nessun risultato trovato</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Modifica i filtri di selezione o svuota i filtri di ricerca.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Branding (Hidden or Clean) */}
      <div className="p-3 border-t border-slate-100 bg-slate-50 text-center flex items-center justify-center text-[10px] font-mono text-slate-400">
        <span className="flex items-center gap-1">
          <Shield className="w-3 h-3 text-emerald-500" /> CONNESSIONE SICURA
        </span>
      </div>
    </div>
  );
};
