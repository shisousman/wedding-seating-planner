/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SeatingZone, Seat, Table } from '../types';

interface SeatMapProps {
  zones: SeatingZone[];
  selectedSeatId: string | null;
  onSelectSeat: (seatId: string) => void;
  searchQuery: string;
  printMode: boolean;
}

export const SeatMap: React.FC<SeatMapProps> = ({
  zones,
  selectedSeatId,
  onSelectSeat,
  searchQuery,
  printMode,
}) => {
  // Find all seats to helper with search matching and formatting
  const isSearchMatch = (seat: Seat) => {
    if (!searchQuery) return false;
    const query = searchQuery.toLowerCase();
    return (
      seat.name?.toLowerCase().includes(query) ||
      seat.notes?.toLowerCase().includes(query) ||
      seat.label.toLowerCase().includes(query) ||
      seat.tableName.toLowerCase().includes(query)
    );
  };

  // Helper to determine seat color
  const getSeatColor = (seat: Seat) => {
    const isSelected = seat.id === selectedSeatId;
    const isFilled = seat.name !== null && seat.name !== '';
    const isMatched = searchQuery && isSearchMatch(seat);

    if (isSelected) {
      return {
        fill: '#3b82f6', // Elegant Royal Blue
        stroke: '#1d4ed8',
        text: '#ffffff',
      };
    }

    if (isMatched) {
      return {
        fill: '#f59e0b', // Glowing Amber
        stroke: '#d97706',
        text: '#ffffff',
      };
    }

    if (isFilled) {
      if (printMode) {
        return {
          fill: '#f1f5f9', // Soft Matte Gray for print
          stroke: '#64748b',
          text: '#0f172a',
        };
      }
      return {
        fill: '#94a3b8', // Classic Gray
        stroke: '#475569',
        text: '#ffffff',
      };
    }

    // Available seat
    if (printMode) {
      return {
        fill: '#ffffff', // Clean white
        stroke: '#10b981', // Soft olive forest outline
        text: '#065f46',
      };
    }
    return {
      fill: '#10b981', // Romantic Warm Green
      stroke: '#047857',
      text: '#ffffff',
    };
  };

  return (
    <div className={`relative flex items-center justify-center p-2 rounded-xl transition-all duration-300 ${printMode ? 'bg-white' : 'bg-slate-50 border border-slate-200 shadow-inner'}`}>
      <svg
        id="seat-layout-svg"
        viewBox="0 0 720 1020"
        className={`w-full max-w-[550px] md:max-w-[620px] lg:max-w-[680px] h-auto select-none transition-all ${printMode ? 'overflow-visible' : ''}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background Grids or Decorative Boundaries */}
        {!printMode && (
          <>
            {/* Guide Grid */}
            <defs>
              <pattern id="grid" width="40" width-height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" opacity="0.4" rx="8" />
          </>
        )}

        {/* ========================================== */}
        {/* PHYSICAL ZONE BOUNDARIES (OUTLINES)        */}
        {/* ========================================== */}
        {zones.map((zone) => {
          if (zone.id === 'staff-lounge' || zone.id === 'main-hall') return null;
          return (
            <g key={zone.id}>
              {/* Wooden Deck/Patio outline representing architectural zones */}
              <rect
                x={zone.x}
                y={zone.y}
                width={zone.width}
                height={zone.height}
                fill={printMode ? 'none' : '#fafaf9'}
                stroke={printMode ? '#cbd5e1' : '#e7e5e4'}
                strokeWidth={printMode ? 1 : 2}
                strokeDasharray={printMode ? '2 2' : '4 4'}
                rx="6"
              />
              {!printMode && (
                <text
                  x={zone.x + 10}
                  y={zone.y + 20}
                  className="font-display font-medium text-[10px] tracking-wider fill-stone-400 capitalize"
                >
                  {zone.name}
                </text>
              )}
            </g>
          );
        })}

        {/* Boundary border for Main Hall on the right */}
        {(() => {
          const hallZone = zones.find(z => z.id === 'main-hall');
          if (!hallZone) return null;
          return (
            <g>
              <rect
                x={hallZone.x}
                y={35}
                width={hallZone.width}
                height={930}
                fill={printMode ? 'none' : '#f8fafc'}
                stroke={printMode ? '#cbd5e1' : '#e2e8f0'}
                strokeWidth={1}
                rx="8"
              />
              {!printMode && (
                <text
                  x={hallZone.x + 15}
                  y={55}
                  className="font-display font-medium text-[10px] tracking-wider fill-slate-400"
                >
                  SALONE DEI CENTENARI
                </text>
              )}
            </g>
          );
        })()}

        {/* ========================================== */}
        {/* ARCHITECTURAL DIVIDER WALL (CENTER)         */}
        {/* ========================================== */}
        <g>
          {/* Main dividing architectural wall structure */}
          <line
            x1="365"
            y1="35"
            x2="365"
            y2="965"
            stroke={printMode ? '#475569' : '#94a3b8'}
            strokeWidth={printMode ? 2 : 4}
            strokeLinecap="round"
          />
          <line
            x1="371"
            y1="35"
            x2="371"
            y2="965"
            stroke={printMode ? '#94a3b8' : '#cbd5e1'}
            strokeWidth={1}
            strokeLinecap="round"
          />
          {!printMode && (
            <text
              x="368"
              y="500"
              transform="rotate(-90, 368, 500)"
              textAnchor="middle"
              className="font-display font-bold text-[9px] tracking-[4px] fill-slate-400 opacity-60"
            >
              VETRATA PANORAMICA
            </text>
          )}
        </g>

        {/* ========================================== */}
        {/* LANDSCAPING FEATURE: WATER POOL / BASIN   */}
        {/* ========================================== */}
        <g id="water-feature-pool">
          {/* Outer stone ring */}
          <circle
            cx="190"
            cy="495"
            r="65"
            fill={printMode ? '#f8fafc' : '#e2e8f0'}
            stroke={printMode ? '#94a3b8' : '#cbd5e1'}
            strokeWidth="3"
          />
          {/* Water body */}
          <circle
            cx="190"
            cy="495"
            r="57"
            fill={printMode ? 'none' : 'q-water-gradient'}
            style={{ fill: printMode ? '#f1f5f9' : 'url(#waterGradient)' }}
            stroke={printMode ? '#38bdf8' : '#0ea5e9'}
            strokeWidth="1.5"
            opacity={printMode ? 0.3 : 0.8}
          />
          {/* Central fountain jet */}
          <circle
            cx="190"
            cy="495"
            r="8"
            fill={printMode ? '#94a3b8' : '#38bdf8'}
            stroke={printMode ? '#475569' : '#0284c7'}
            strokeWidth="2"
          />
          {/* Water reflection ripples (only Web view) */}
          {!printMode && (
            <>
              <circle cx="190" cy="495" r="35" fill="none" stroke="#e0f2fe" strokeWidth="1" strokeDasharray="15 30" opacity="0.6" />
              <circle cx="190" cy="495" r="20" fill="none" stroke="#e0f2fe" strokeWidth="1" strokeDasharray="8 12" opacity="0.6" />
              <text x="190" y="525" textAnchor="middle" className="font-display text-[9px] font-bold tracking-widest text-[#0369a1] fill-[#0ea5e9] opacity-70">
                FONTANA DEL BORGO
              </text>
            </>
          )}
          
          <defs>
            <radialGradient id="waterGradient" cx="50%" cy="50%" r="50%" fx="30%" fy="30%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="70%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#7dd3fc" />
            </radialGradient>
          </defs>
        </g>

        {/* ========================================== */}
        {/* TABLES & SEATS RENDERING                   */}
        {/* ========================================== */}
        {zones.map((zone) => (
          <g key={`tables-${zone.id}`}>
            {zone.tables.map((table) => {
              const isHostTable = table.type === 'staff';
              return (
                <g key={table.id} id={`group-${table.id}`} className="transition-all">
                  {/* Table Object */}
                  <rect
                    x={table.x}
                    y={table.y}
                    width={table.width}
                    height={table.height}
                    fill={isHostTable ? (printMode ? '#f1f5f9' : '#e2e8f0') : (printMode ? '#f8fafc' : '#ffffff')}
                    stroke={printMode ? '#475569' : (isHostTable ? '#94a3b8' : '#64748b')}
                    strokeWidth={printMode ? 1.5 : 2}
                    rx={isHostTable ? "3" : "4"}
                    filter={printMode ? undefined : "drop-shadow(0 2px 4px rgba(0,0,0,0.04))"}
                  />

                  {/* Wood Grain / Texture accents (only web) */}
                  {!printMode && (
                    <>
                      <line x1={table.x + 4} y1={table.y + 4} x2={table.x + table.width - 4} y2={table.y + 4} stroke="#f1f5f9" strokeWidth="1" />
                      <line x1={table.x + 4} y1={table.y + table.height - 4} x2={table.x + table.width - 4} y2={table.y + table.height - 4} stroke="#cbd5e1" strokeWidth="0.5" />
                    </>
                  )}

                  {/* Table Label */}
                  <text
                    x={table.x + table.width / 2}
                    y={table.y + table.height / 2 + 3}
                    textAnchor="middle"
                    className={`font-display font-bold text-[9px] tracking-wide svg-label ${
                      printMode ? 'fill-slate-600' : 'fill-slate-500'
                    }`}
                  >
                    {isHostTable ? 'TAVOLO D\'ONORE' : table.name}
                  </text>

                  {/* Seats associated with this table */}
                  {table.seats.map((seat) => {
                    const colors = getSeatColor(seat);
                    const isSelected = seat.id === selectedSeatId;
                    const hasOccupant = seat.name !== null && seat.name !== '';

                    return (
                      <g
                        key={seat.id}
                        id={`seat-container-${seat.id}`}
                        onClick={() => onSelectSeat(seat.id)}
                        className="cursor-pointer group/seat"
                      >
                        {/* Hidden larger interactive touch-target circle for flawless UX */}
                        <circle
                          cx={seat.x}
                          cy={seat.y}
                          r="18"
                          fill="transparent"
                          className="pointer-events-all"
                        />

                        {/* Visual Seat Chair Outline */}
                        <circle
                          cx={seat.x}
                          cy={seat.y}
                          r={isSelected ? "11.5" : "11"}
                          fill={colors.fill}
                          stroke={colors.stroke}
                          strokeWidth={isSelected ? 2.5 : 1.2}
                          className="transition-all duration-200"
                        />

                        {/* VIP Golden Halo/Corona Accent */}
                        {seat.isVip && !printMode && (
                          <circle
                            cx={seat.x}
                            cy={seat.y}
                            r="14"
                            fill="none"
                            stroke="#fbbf24"
                            strokeWidth="1"
                            strokeDasharray="2 2"
                            className="animate-spin"
                            style={{ transformOrigin: `${seat.x}px ${seat.y}px`, animationDuration: '10s' }}
                          />
                        )}

                        {/* Seat Label Inside the Chair */}
                        <text
                          x={seat.x}
                          y={seat.y + 3.2}
                          textAnchor="middle"
                          fill={colors.text}
                          className="font-mono text-[8px] font-bold pointer-events-none select-none"
                        >
                          {seat.isVip && !isSelected && !printMode ? '★' : seat.label}
                        </text>

                        {/* Web View Tooltip Overlay */}
                        {!printMode && (
                          <title>
                            {seat.tableName} - Seduta {seat.label} ({seat.type === 'staff' ? 'Sposi' : 'Invitato'})
                            {hasOccupant ? `\nAssegnato a: ${seat.name}` : '\nStato: Libero'}
                            {seat.isVip ? ' [VIP]' : ''}
                            {seat.notes ? `\nNote relative: ${seat.notes}` : ''}
                          </title>
                        )}

                        {/* Print Mode Guest Name Anchor (Display guest name directly on physical map) */}
                        {printMode && hasOccupant && (
                          <g>
                            {/* Smart Label Placement Math to avoid overlapping */}
                            {(() => {
                              let textX = seat.x;
                              let textY = seat.y;
                              let anchor = 'middle';
                              const offset = 18;

                              if (table.orientation === 'vertical') {
                                // Left aligned table seats write label to the left
                                if (seat.x < table.x) {
                                  textX = seat.x - offset;
                                  anchor = 'end';
                                  textY = seat.y + 3;
                                } 
                                // Right aligned table seats write label to the right
                                else if (seat.x > table.x + table.width) {
                                  textX = seat.x + offset;
                                  anchor = 'start';
                                  textY = seat.y + 3;
                                }
                                // Top seat writes label above
                                else if (seat.y < table.y) {
                                  textY = seat.y - offset + 5;
                                  anchor = 'middle';
                                }
                                // Bottom seat writes label below
                                else {
                                  textY = seat.y + offset + 2;
                                  anchor = 'middle';
                                }
                              } else {
                                // Horizontal tables (Main hall)
                                // Top row write labels offset upwards
                                if (seat.y < table.y) {
                                  textY = seat.y - offset + 5;
                                  anchor = 'middle';
                                }
                                // Bottom row write labels offset downwards
                                else {
                                  textY = seat.y + offset + 2;
                                  anchor = 'middle';
                                }
                              }

                              return (
                                <>
                                  {/* White opaque backer to ensure pure legibility against grid/boundaries */}
                                  <text
                                    x={textX}
                                    y={textY}
                                    textAnchor={anchor}
                                    className="font-sans font-extrabold text-[8px] fill-white stroke-white stroke-3"
                                  >
                                    {seat.name}
                                  </text>
                                  {/* Crisp dark label */}
                                  <text
                                    x={textX}
                                    y={textY}
                                    textAnchor={anchor}
                                    className="font-sans font-bold text-[8px] fill-slate-900"
                                  >
                                    {seat.isVip ? `★ ${seat.name}` : seat.name}
                                  </text>
                                </>
                              );
                            })()}
                          </g>
                        )}
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        ))}
      </svg>
    </div>
  );
};
