/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { SeatingZone, Seat, SeatStats } from './types';
import { generateInitialLayout } from './data';
import { SeatMap } from './components/SeatMap';
import { SeatDetailsSidebar } from './components/SeatDetailsSidebar';
import { PrintView } from './components/PrintView';
import {
  Armchair,
  Printer,
  RotateCcw,
  Sparkles,
  Search,
  CheckCircle,
  HelpCircle,
  X,
  FileSpreadsheet,
} from 'lucide-react';

export default function App() {
  // Main interactive state
  const [zones, setZones] = useState<SeatingZone[]>([]);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [printMode, setPrintMode] = useState(false);

  // Initialize and load seat data from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('seating-selection-layout-v1');
      if (stored) {
        setZones(JSON.parse(stored));
      } else {
        setZones(generateInitialLayout());
      }
    } catch (e) {
      console.error('Error parsing seating layout', e);
      setZones(generateInitialLayout());
    }
  }, []);

  // Save changes to localStorage on any state mutation
  const saveZones = (updatedZones: SeatingZone[]) => {
    setZones(updatedZones);
    localStorage.setItem('seating-selection-layout-v1', JSON.stringify(updatedZones));
  };

  // Find currently selected seat details from ID
  const getSelectedSeat = (): Seat | null => {
    if (!selectedSeatId) return null;
    for (const zone of zones) {
      for (const table of zone.tables) {
        const found = table.seats.find((s) => s.id === selectedSeatId);
        if (found) return found;
      }
    }
    return null;
  };

  const selectedSeat = getSelectedSeat();

  // Helper to update specific seat properties
  const handleUpdateSeat = (
    seatId: string,
    name: string | null,
    notes: string,
    isVip: boolean
  ) => {
    const updated = zones.map((zone) => {
      const updatedTables = zone.tables.map((table) => {
        const updatedSeats = table.seats.map((seat) => {
          if (seat.id === seatId) {
            return {
              ...seat,
              name,
              notes,
              isVip,
            };
          }
          return seat;
        });
        return { ...table, seats: updatedSeats };
      });
      return { ...zone, tables: updatedTables };
    });
    saveZones(updated);
  };

  // Helper to clear seat assignment parameters
  const handleClearSeat = (seatId: string) => {
    handleUpdateSeat(seatId, null, '', false);
  };

  // Helper to clear all guest seating assignments
  const handleClearAllSeats = () => {
    const confirmClean = window.confirm(
      'Sei sicuro di voler svuotare tutti i posti degli invitati? L\'azione è irreversibile.'
    );
    if (!confirmClean) return;

    const cleaned = zones.map((zone) => {
      const updatedTables = zone.tables.map((table) => {
        const updatedSeats = table.seats.map((seat) => ({
          ...seat,
          name: null,
          notes: '',
          isVip: false,
        }));
        return { ...table, seats: updatedSeats };
      });
      return { ...zone, tables: updatedTables };
    });
    saveZones(cleaned);
    setSelectedSeatId(null);
  };

  // Compute live statistics
  const getStats = (): SeatStats => {
    let total = 0;
    let filled = 0;
    let available = 0;
    let staff = 0;
    let vip = 0;

    zones.forEach((zone) => {
      zone.tables.forEach((table) => {
        table.seats.forEach((seat) => {
          total++;
          if (seat.type === 'staff') {
            staff++;
          }
          if (seat.name) {
            filled++;
            if (seat.isVip) {
              vip++;
            }
          } else {
            available++;
          }
        });
      });
    });

    return { total, filled, available, staff, vip };
  };

  const stats = getStats();

  // Handle printing setup
  if (printMode) {
    return (
      <PrintView
        zones={zones}
        selectedSeatId={selectedSeatId}
        onSelectSeat={(id) => setSelectedSeatId(id)}
        onExit={() => setPrintMode(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 text-slate-800 flex flex-col font-sans antialiased">
      {/* 1. Header Navigation Workspace */}
      <header className="bg-emerald-950 border-b border-emerald-900 py-4 px-4 shadow-md select-none">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo & Headline */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="logo-container flex items-center py-2">
              <img
                src="/logo.png"
                alt="Borgo Musolino"
                className="h-16 w-auto object-contain"
              />
            </div>
            <div className="border-l border-emerald-800 pl-4 hidden sm:block">
              <h1 className="font-display font-bold text-xs text-amber-200 uppercase tracking-wider">
                Mappa dei Posti
              </h1>
              <p className="text-[11px] text-emerald-300">
                Disposizione e Allocazione Invitati al Ricevimento
              </p>
            </div>
          </div>

          {/* Action Utilities Buttons */}
          <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
            {/* Search Input bar */}
            <div className="relative max-w-xs w-full hidden sm:block">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-emerald-400" />
              <input
                type="text"
                placeholder="Cerca invitati o tavoli..."
                className="w-full pl-9 pr-3 py-1.5 border border-emerald-800 rounded-lg text-xs text-amber-50 placeholder:text-emerald-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400 bg-emerald-900/60"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2 py-0.5 text-emerald-400 hover:text-amber-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Print Setup trigger */}
            <button
              onClick={() => {
                setSelectedSeatId(null);
                setPrintMode(true);
              }}
              className="py-1.5 px-4 bg-amber-500 hover:bg-amber-400 text-emerald-950 text-xs font-bold rounded-lg transition-all shadow-md flex items-center justify-center gap-1.5 select-none"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-950" /> Esporta PDF Planimetria
            </button>

            {/* Hard Reset Layout */}
            <button
              onClick={handleClearAllSeats}
              className="p-2 border border-emerald-800 text-emerald-300 hover:text-amber-100 hover:bg-emerald-900 rounded-lg transition-colors"
              title="Azzera mappa posti"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Interactive Floorplan Map Panel */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          
          {/* Legend indicator bar */}
          <div className="bg-white p-3 border border-stone-200/60 rounded-xl flex flex-wrap items-center justify-between gap-4 shadow-sm select-none">
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
              <span className="text-stone-400 font-mono tracking-wider text-[10px] uppercase">
                Legenda Posti:
              </span>
              
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-full bg-emerald-500 border border-emerald-600 scale-90" />
                <span className="text-zinc-700">Posto Libero ({stats.available})</span>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-full bg-slate-400 border border-slate-500 scale-90" />
                <span className="text-zinc-700">Invitato Assegnato ({stats.filled})</span>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-full bg-blue-500 border border-blue-600 scale-90" />
                <span className="text-zinc-700">Sedia Selezionata</span>
              </div>
              
              <div className="flex items-center gap-1.5 border-l border-stone-200 pl-3">
                <div className="w-4 h-4 rounded-full border border-amber-400 bg-emerald-100 scale-90 flex items-center justify-center text-amber-500 text-[8px] font-bold">★</div>
                <span className="text-zinc-700">Ospite VIP d'Onore</span>
              </div>
            </div>

            {searchQuery && (
              <div className="text-[11px] bg-amber-50 text-amber-800 py-1 px-2.5 rounded-md border border-amber-200 font-medium">
                Ricerca attiva: filtri evidenziati in oro
              </div>
            )}
          </div>

          {/* Interactive Seat map itself */}
          <div className="bg-white p-4 md:p-6 border border-stone-200 rounded-xl shadow-sm flex flex-col space-y-4 flex-1">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-sm text-emerald-950 uppercase tracking-wider">
                  Planimetria Interattiva del Ricevimento
                </h2>
                <p className="text-xs text-stone-400 font-medium">
                  Seleziona una sedia sulle Terrazze del Ricevimento (Sinistra) o nel Salone dei Centenari (Destra) per assegnare i posti.
                </p>
              </div>

              {/* Reset layout mini trigger */}
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                  Sincronizzazione Attiva
                </span>
              </div>
            </div>

            {/* Seat Map component */}
            <div className="flex-1 flex items-center justify-center">
              <SeatMap
                zones={zones}
                selectedSeatId={selectedSeatId}
                onSelectSeat={(id) => setSelectedSeatId(id)}
                searchQuery={searchQuery}
                printMode={false}
              />
            </div>
          </div>
        </div>

        {/* Right Side: Operations Console Sidebar */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col h-[600px] lg:h-auto min-h-[580px]">
          <SeatDetailsSidebar
            selectedSeat={selectedSeat}
            onClose={() => setSelectedSeatId(null)}
            onUpdateSeat={handleUpdateSeat}
            onClearSeat={handleClearSeat}
            zones={zones}
            stats={stats}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectSeat={(id) => setSelectedSeatId(id)}
          />
        </div>
      </main>

      {/* 3. Global Footer */}
      <footer className="bg-emerald-950 text-amber-100 mt-12 py-6 border-t border-emerald-900 shadow-inner select-none">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
          <div className="flex items-center gap-2 text-emerald-300">
            <Armchair className="w-4 h-4 text-amber-300" />
            <span>Borgo Musolino Resort • Gestore Planimetria Ricevimenti di Nozze</span>
          </div>

          <div className="flex items-center gap-4 text-emerald-450 font-mono text-[11px]">
            <span>Messina, Sicilia</span>
            <span className="text-emerald-400">|</span>
            <span>Elegante Tenuta Siciliana di Campagna</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
