/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SeatingZone, Seat } from '../types';
import { SeatMap } from './SeatMap';
import { Printer, ChevronLeft, Calendar, FileText, CheckCircle, Download, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

// Keep a cached color conversion map to optimize performance during html2canvas render cycles
const oklchCache: { [key: string]: string } = {};
let tempCanvas: HTMLCanvasElement | null = null;
let tempCtx: CanvasRenderingContext2D | null = null;

function convertOklchColor(colorStr: string): string {
  if (!colorStr || typeof colorStr !== 'string' || !colorStr.includes('oklch')) {
    return colorStr;
  }
  if (oklchCache[colorStr]) {
    return oklchCache[colorStr];
  }
  try {
    if (!tempCanvas) {
      tempCanvas = document.createElement('canvas');
      tempCanvas.width = 1;
      tempCanvas.height = 1;
      tempCtx = tempCanvas.getContext('2d');
    }
    if (!tempCtx) return '#ffffff';
    tempCtx.clearRect(0, 0, 1, 1);
    tempCtx.fillStyle = colorStr;
    const resolved = tempCtx.fillStyle;
    oklchCache[colorStr] = resolved;
    return resolved;
  } catch (e) {
    return '#ffffff';
  }
}

function replaceOklchInString(str: string): string {
  if (!str || typeof str !== 'string' || !str.includes('oklch')) {
    return str;
  }
  return str.replace(/oklch\([^)]+\)/g, (match) => {
    return convertOklchColor(match);
  });
}

interface PrintViewProps {
  zones: SeatingZone[];
  onExit: () => void;
  selectedSeatId: string | null;
  onSelectSeat: (seatId: string) => void;
}

export const PrintView: React.FC<PrintViewProps> = ({
  zones,
  onExit,
  selectedSeatId,
  onSelectSeat,
}) => {
  // Grab all tables with filled seats to print in a legend
  const allTables = zones.flatMap((z) => z.tables);
  const activeAssignments = zones
    .flatMap((z) => z.tables.flatMap((t) => t.seats))
    .filter((s) => s.name);

  // Group assignments by Table Names for easy physical checksheets
  const tablesWithAssignments = allTables
    .map((table) => {
      const assignedSeats = table.seats.filter((s) => s.name);
      return {
        ...table,
        assignedSeats,
      };
    })
    .filter((t) => t.assignedSeats.length > 0);

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Download PDF function
  const triggerPrint = async () => {
    setIsGeneratingPdf(true);
    
    // Save original getComputedStyle to restore later
    const originalMainGetComputedStyle = window.getComputedStyle;
    
    try {
      const element = document.getElementById('print-area');
      if (!element) return;

      // Temporarily intercept main window's getComputedStyle during html2canvas calculations
      window.getComputedStyle = function (elt, pseudoElt) {
        const style = originalMainGetComputedStyle(elt, pseudoElt);
        return new Proxy(style, {
          get(target, prop, receiver) {
            const val = Reflect.get(target, prop, receiver);
            if (typeof val === 'string' && val.includes('oklch')) {
              return replaceOklchInString(val);
            }
            if (typeof val === 'function') {
              return function (...args: any[]) {
                const res = val.apply(target, args);
                if (typeof res === 'string' && res.includes('oklch')) {
                  return replaceOklchInString(res);
                }
                return res;
              };
            }
            return val;
          }
        });
      };

      // Render the element as canvas
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          // Intercept cloned document's iframe window getComputedStyle as well
          const win = clonedDoc.defaultView;
          if (win) {
            const originalIframeGetComputedStyle = win.getComputedStyle;
            win.getComputedStyle = function (elt, pseudoElt) {
              const style = originalIframeGetComputedStyle(elt, pseudoElt);
              return new Proxy(style, {
                get(target, prop, receiver) {
                  const val = Reflect.get(target, prop, receiver);
                  if (typeof val === 'string' && val.includes('oklch')) {
                    return replaceOklchInString(val);
                  }
                  if (typeof val === 'function') {
                    return function (...args: any[]) {
                      const res = val.apply(target, args);
                      if (typeof res === 'string' && res.includes('oklch')) {
                        return replaceOklchInString(res);
                      }
                      return res;
                    };
                  }
                  return val;
                }
              });
            };
          }
        }
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      const todayDate = new Date().toISOString().slice(0, 10);
      pdf.save(`Layout_Posti_Borgo_Musolino_${todayDate}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      // Fallback
      window.print();
    } finally {
      // Restore standard behavior
      window.getComputedStyle = originalMainGetComputedStyle;
      setIsGeneratingPdf(false);
    }
  };

  const currentDate = new Date().toLocaleDateString('it-IT', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col no-print-background select-none">
      {/* Print Control Bar (Hidden on actual print) */}
      <div className="no-print bg-emerald-950 border-b border-emerald-900 text-amber-100 py-3 px-4 flex items-center justify-between sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onExit}
            className="flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-xs font-bold transition-all text-amber-100 hover:text-white"
          >
            <ChevronLeft className="w-4 h-4" /> Torna all'Editor
          </button>
          <span className="text-emerald-800">|</span>
          <h1 className="font-display font-bold text-sm tracking-wide flex items-center gap-1.5">
            <Printer className="w-4 h-4 text-amber-400" /> Configurazione di Stampa Ricevimento
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <p className="text-[10px] text-amber-300 font-mono">SCALA DI STAMPA OTTIMALE</p>
            <p className="text-xs font-semibold text-emerald-400">Adattamento perfetto per esportazione PDF (A4)</p>
          </div>
          <button
            onClick={triggerPrint}
            disabled={isGeneratingPdf}
            className={`py-1.5 px-4 bg-amber-500 hover:bg-amber-400 text-emerald-950 text-xs font-bold rounded-lg transition-colors shadow flex items-center justify-center gap-1.5 ${
              isGeneratingPdf ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generazione PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Scarica PDF Planimetria</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Actual Printable Page Area */}
      <div className="flex-1 flex justify-center p-4 md:p-8 shrink-0">
        <div id="print-area" className="print-page w-full max-w-[850px] bg-white border border-slate-200 shadow-xl rounded-2xl p-6 md:p-8 space-y-6 flex flex-col justify-between shrink-0">
          
          {/* Print Sheet Header */}
          <div className="border-b-2 border-emerald-800 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              {/* Elegant Royal Crest Concept SVG as a premium wedding logo */}
              <div className="h-12 w-12 border-2 border-amber-600 rounded-full flex items-center justify-center text-amber-600 shrink-0 select-none bg-stone-50 font-serif italic text-lg font-bold tracking-tighter">
                BM
              </div>
              <div>
                <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-[3px] font-sans">BORGO MUSOLINO RESORT</p>
                <h2 className="font-display font-extrabold text-2xl text-slate-900 leading-tight">Ricevimento di Nozze • Planimetria dei Posti</h2>
              </div>
            </div>
            
            <div className="text-left sm:text-right text-xs text-slate-600 space-y-1 font-mono">
              <p className="flex items-center sm:justify-end gap-1.5 font-semibold text-emerald-950">
                <Calendar className="w-3.5 h-3.5 text-emerald-800" /> {currentDate}
              </p>
              <p className="flex items-center sm:justify-end gap-1.5 text-slate-700">
                <FileText className="w-3.5 h-3.5 text-emerald-800" /> Assegnati: <strong className="text-slate-900">{activeAssignments.length} Posti Occupati</strong>
              </p>
            </div>
          </div>

          {/* Map and Legend Horizontal Grid Container */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start flex-1">
            {/* The Map occupies major column space */}
            <div className="md:col-span-7 flex justify-center bg-white p-2 border border-slate-100 rounded-xl">
              <div className="w-full">
                <SeatMap
                  zones={zones}
                  selectedSeatId={selectedSeatId}
                  onSelectSeat={onSelectSeat}
                  searchQuery=""
                  printMode={true}
                />
              </div>
            </div>

            {/* Structured Table Checklists index alongside */}
            <div className="md:col-span-5 space-y-4">
              <h3 className="font-display font-extrabold text-sm text-slate-800 uppercase tracking-wider border-b border-slate-300 pb-1 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-slate-600" /> Elenco Assegnazione Invitati
              </h3>

              <div className="space-y-3.5 overflow-y-auto max-h-[580px] pr-1 scrollbar-thin">
                {tablesWithAssignments.length > 0 ? (
                  tablesWithAssignments.map((table) => (
                    <div key={`legend-${table.id}`} className="space-y-1 select-none">
                      <div className="flex justify-between items-center bg-slate-100 px-2.5 py-1 rounded">
                        <span className="font-display font-bold text-xs text-slate-800">
                          {table.zoneName} - {table.name}
                        </span>
                        <span className="text-[10px] font-mono font-semibold text-slate-500 bg-slate-200 px-1.5 py-0.2 rounded">
                          {table.assignedSeats.length} Occupati
                        </span>
                      </div>
                      
                      <div className="divide-y divide-slate-100 pl-2 text-xs">
                        {table.assignedSeats.map((seat) => (
                          <div key={`legend-seat-${seat.id}`} className="py-1 flex justify-between items-center gap-2">
                            <span className="font-mono text-[10px] text-slate-500 font-bold bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200">
                              {seat.label}
                            </span>
                            <span className="font-semibold text-slate-800 flex-1 truncate">
                              {seat.name}
                            </span>
                            {seat.isVip && (
                              <span className="text-[9px] font-mono font-bold text-amber-600 bg-amber-50 border border-amber-200 px-1 rounded">
                                VIP
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-xl">
                    <p className="text-xs font-semibold text-slate-400">Nessun invitato registrato trovato.</p>
                    <p className="text-[10px] text-slate-400 mt-1">Il diagramma è formattato e pronto per annotazioni manuali a penna.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Printable Layout Footer */}
          <div className="border-t border-slate-200 pt-4 flex justify-between items-center text-[10px] text-slate-400 font-mono">
            <span>STAMPATO TRAMITE IL GESTORE DISPOSIZIONE POSTI BORGO MUSOLINO</span>
            <span className="text-right">RIF. PLANNER: {Math.random().toString(36).substring(2, 8).toUpperCase()}</span>
          </div>

        </div>
      </div>
    </div>
  );
};
