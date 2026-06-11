/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Seat {
  id: string;
  label: string;
  tableId: string;
  tableName: string;
  zoneId: string;
  zoneName: string;
  type: 'guest' | 'staff';
  name: string | null;
  notes?: string;
  isVip?: boolean;
  x: number;
  y: number;
}

export interface Table {
  id: string;
  name: string;
  zoneId: string;
  zoneName: string;
  type: 'patio' | 'hall' | 'staff';
  x: number;
  y: number;
  width: number;
  height: number;
  orientation: 'vertical' | 'horizontal';
  seats: Seat[];
}

export interface SeatingZone {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tables: Table[];
}

export interface SeatStats {
  total: number;
  filled: number;
  available: number;
  staff: number;
  vip: number;
}
