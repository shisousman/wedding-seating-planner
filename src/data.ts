/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SeatingZone, Table, Seat } from './types';

/// Empty initial layout ready for real guest mapping
const initialGuests: { [key: string]: { name: string; notes?: string; isVip?: boolean } } = {};

export const generateInitialLayout = (): SeatingZone[] => {
  const zones: SeatingZone[] = [];

  // Zone 1: Patio Zone 1 (Giardino degli Ulivi)
  const z1Tables: Table[] = [];
  zones.push({
    id: 'patio-z1',
    name: 'Giardino degli Ulivi',
    x: 50,
    y: 35,
    width: 280,
    height: 180,
    tables: z1Tables,
  });

  // Zone 2: Patio Zone 2 (Belvedere Foresta)
  const z2Tables: Table[] = [];
  zones.push({
    id: 'patio-z2',
    name: 'Belvedere Foresta',
    x: 50,
    y: 245,
    width: 280,
    height: 180,
    tables: z2Tables,
  });

  // Zone 3: Patio Zone 3 (Terrazza Panoramica)
  const z3Tables: Table[] = [];
  zones.push({
    id: 'patio-z3',
    name: 'Terrazza Panoramica',
    x: 50,
    y: 615,
    width: 280,
    height: 180,
    tables: z3Tables,
  });

  // Zone 4: Patio Zone 4 (Viale delle Querce)
  const z4Tables: Table[] = [];
  zones.push({
    id: 'patio-z4',
    name: 'Viale delle Querce',
    x: 50,
    y: 825,
    width: 280,
    height: 180,
    tables: z4Tables,
  });

  // Indoor Main Hall: Salone dei Centenari
  const hallTables: Table[] = [];
  zones.push({
    id: 'main-hall',
    name: 'Salone dei Centenari',
    x: 400,
    y: 590,
    width: 280,
    height: 415,
    tables: hallTables,
  });

  // Honor Table / Sweetheart stage
  const staffTables: Table[] = [];
  zones.push({
    id: 'staff-lounge',
    name: 'Giardino d\'Onore',
    x: 400,
    y: 35,
    width: 280,
    height: 520,
    tables: staffTables,
  });

  // helper to generate 8 seats around a vertical table
  const createVerticalTableSeats = (
    tableId: string,
    tableName: string,
    zoneId: string,
    zoneName: string,
    tableX: number,
    tableY: number,
    w: number,
    h: number
  ): Seat[] => {
    const seats: Seat[] = [];
    const padding = 18;

    // Left seats (3 seats)
    const leftX = tableX - padding;
    const leftYs = [tableY + 18, tableY + 50, tableY + 82];
    leftYs.forEach((y, index) => {
      const id = `${tableId}-s${index + 1}`;
      seats.push({
        id,
        label: `${index + 1}`,
        tableId,
        tableName,
        zoneId,
        zoneName,
        type: 'guest',
        name: initialGuests[id]?.name || null,
        notes: initialGuests[id]?.notes || '',
        isVip: initialGuests[id]?.isVip || false,
        x: leftX,
        y,
      });
    });

    // Right seats (3 seats)
    const rightX = tableX + w + padding;
    const rightYs = [tableY + 18, tableY + 50, tableY + 82];
    rightYs.forEach((y, index) => {
      const id = `${tableId}-s${index + 4}`;
      seats.push({
        id,
        label: `${index + 4}`,
        tableId,
        tableName,
        zoneId,
        zoneName,
        type: 'guest',
        name: initialGuests[id]?.name || null,
        notes: initialGuests[id]?.notes || '',
        isVip: initialGuests[id]?.isVip || false,
        x: rightX,
        y,
      });
    });

    // Top seat (1 seat)
    const topId = `${tableId}-s7`;
    seats.push({
      id: topId,
      label: '7',
      tableId,
      tableName,
      zoneId,
      zoneName,
      type: 'guest',
      name: initialGuests[topId]?.name || null,
      notes: initialGuests[topId]?.notes || '',
      isVip: initialGuests[topId]?.isVip || false,
      x: tableX + w / 2,
      y: tableY - padding,
    });

    // Bottom seat (1 seat)
    const bottomId = `${tableId}-s8`;
    seats.push({
      id: bottomId,
      label: '8',
      tableId,
      tableName,
      zoneId,
      zoneName,
      type: 'guest',
      name: initialGuests[bottomId]?.name || null,
      notes: initialGuests[bottomId]?.notes || '',
      isVip: initialGuests[bottomId]?.isVip || false,
      x: tableX + w / 2,
      y: tableY + h + padding,
    });

    return seats;
  };

  // Helper to generate 6 seats for horizontal tables
  const createHorizontalTableSeats = (
    tableId: string,
    tableName: string,
    zoneId: string,
    zoneName: string,
    tableX: number,
    tableY: number,
    w: number,
    h: number
  ): Seat[] => {
    const seats: Seat[] = [];
    const padding = 18;

    // Top seats (3 seats)
    const topY = tableY - padding;
    const topXs = [tableX + 22, tableX + 60, tableX + 98];
    topXs.forEach((x, index) => {
      const id = `${tableId}-s${index + 1}`;
      seats.push({
        id,
        label: `${index + 1}`,
        tableId,
        tableName,
        zoneId,
        zoneName,
        type: 'guest',
        name: initialGuests[id]?.name || null,
        notes: initialGuests[id]?.notes || '',
        isVip: initialGuests[id]?.isVip || false,
        x,
        y: topY,
      });
    });

    // Bottom seats (3 seats)
    const bottomY = tableY + h + padding;
    const bottomXs = [tableX + 22, tableX + 60, tableX + 98];
    bottomXs.forEach((x, index) => {
      const id = `${tableId}-s${index + 4}`;
      seats.push({
        id,
        label: `${index + 4}`,
        tableId,
        tableName,
        zoneId,
        zoneName,
        type: 'guest',
        name: initialGuests[id]?.name || null,
        notes: initialGuests[id]?.notes || '',
        isVip: initialGuests[id]?.isVip || false,
        x,
        y: bottomY,
      });
    });

    // Right end seat (1 seat)
    const rightId = `${tableId}-s7`;
    seats.push({
      id: rightId,
      label: '7',
      tableId,
      tableName,
      zoneId,
      zoneName,
      type: 'guest',
      name: initialGuests[rightId]?.name || null,
      notes: initialGuests[rightId]?.notes || '',
      isVip: initialGuests[rightId]?.isVip || false,
      x: tableX + w + padding,
      y: tableY + h / 2,
    });

    return seats;
  };

  // Giardino degli Ulivi (Olive Patio) Tables
  const p1Id = 'patio-z1-t1';
  z1Tables.push({
    id: p1Id,
    name: 'Tavolo Ulivo A',
    zoneId: 'patio-z1',
    zoneName: 'Giardino degli Ulivi',
    type: 'patio',
    x: 90,
    y: 80,
    width: 60,
    height: 100,
    orientation: 'vertical',
    seats: createVerticalTableSeats(p1Id, 'Tavolo Ulivo A', 'patio-z1', 'Giardino degli Ulivi', 90, 80, 60, 100),
  });

  const p2Id = 'patio-z1-t2';
  z1Tables.push({
    id: p2Id,
    name: 'Tavolo Ulivo B',
    zoneId: 'patio-z1',
    zoneName: 'Giardino degli Ulivi',
    type: 'patio',
    x: 210,
    y: 80,
    width: 60,
    height: 100,
    orientation: 'vertical',
    seats: createVerticalTableSeats(p2Id, 'Tavolo Ulivo B', 'patio-z1', 'Giardino degli Ulivi', 210, 80, 60, 100),
  });

  // Belvedere Foresta (Forest View) Tables
  const p3Id = 'patio-z2-t3';
  z2Tables.push({
    id: p3Id,
    name: 'Tavolo Quercia A',
    zoneId: 'patio-z2',
    zoneName: 'Belvedere Foresta',
    type: 'patio',
    x: 90,
    y: 290,
    width: 60,
    height: 100,
    orientation: 'vertical',
    seats: createVerticalTableSeats(p3Id, 'Tavolo Quercia A', 'patio-z2', 'Belvedere Foresta', 90, 290, 60, 100),
  });

  const p4Id = 'patio-z2-t4';
  z2Tables.push({
    id: p4Id,
    name: 'Tavolo Quercia B',
    zoneId: 'patio-z2',
    zoneName: 'Belvedere Foresta',
    type: 'patio',
    x: 210,
    y: 290,
    width: 60,
    height: 100,
    orientation: 'vertical',
    seats: createVerticalTableSeats(p4Id, 'Tavolo Quercia B', 'patio-z2', 'Belvedere Foresta', 210, 290, 60, 100),
  });

  // Terrazza Panoramica (Panoramic Patio) Tables
  const p5Id = 'patio-z3-t5';
  z3Tables.push({
    id: p5Id,
    name: 'Tavolo Panorama A',
    zoneId: 'patio-z3',
    zoneName: 'Terrazza Panoramica',
    type: 'patio',
    x: 90,
    y: 660,
    width: 60,
    height: 100,
    orientation: 'vertical',
    seats: createVerticalTableSeats(p5Id, 'Tavolo Panorama A', 'patio-z3', 'Terrazza Panoramica', 90, 660, 60, 100),
  });

  const p6Id = 'patio-z3-t6';
  z3Tables.push({
    id: p6Id,
    name: 'Tavolo Panorama B',
    zoneId: 'patio-z3',
    zoneName: 'Terrazza Panoramica',
    type: 'patio',
    x: 210,
    y: 660,
    width: 60,
    height: 100,
    orientation: 'vertical',
    seats: createVerticalTableSeats(p6Id, 'Tavolo Panorama B', 'patio-z3', 'Terrazza Panoramica', 210, 660, 60, 100),
  });

  // Viale delle Querce (Oak Walk) Tables
  const p7Id = 'patio-z4-t7';
  z4Tables.push({
    id: p7Id,
    name: 'Tavolo Boschetto A',
    zoneId: 'patio-z4',
    zoneName: 'Viale delle Querce',
    type: 'patio',
    x: 90,
    y: 870,
    width: 60,
    height: 100,
    orientation: 'vertical',
    seats: createVerticalTableSeats(p7Id, 'Tavolo Boschetto A', 'patio-z4', 'Viale delle Querce', 90, 870, 60, 100),
  });

  const p8Id = 'patio-z4-t8';
  z4Tables.push({
    id: p8Id,
    name: 'Tavolo Boschetto B',
    zoneId: 'patio-z4',
    zoneName: 'Viale delle Querce',
    type: 'patio',
    x: 210,
    y: 870,
    width: 60,
    height: 100,
    orientation: 'vertical',
    seats: createVerticalTableSeats(p8Id, 'Tavolo Boschetto B', 'patio-z4', 'Viale delle Querce', 210, 870, 60, 100),
  });

  // Tavolo Imperiale d'Onore (Bridal Head Table) (Using staff archetype layout)
  const sTableId = 'staff-t1';
  const staffSeats: Seat[] = [];
  const sTableX = 430;
  const sTableY = 245;
  const sWidth = 60;
  const sHeight = 40;

  // 2 elegant main seats (Bride & Groom) on the right of the sweetheart desk
  const sRightX = sTableX + sWidth + 16;
  const sYs = [sTableY + 10, sTableY + 30];
  sYs.forEach((y, index) => {
    const id = `${sTableId}-s${index + 1}`;
    staffSeats.push({
      id,
      label: index === 0 ? 'BR' : 'GR', // BR for Bride, GR for Groom
      tableId: sTableId,
      tableName: 'Tavolo Imperiale d\'Onore',
      zoneId: 'staff-lounge',
      zoneName: 'Giardino d\'Onore',
      type: 'staff',
      name: initialGuests[id]?.name || null,
      notes: initialGuests[id]?.notes || '',
      isVip: true, // Bride & Groom are VIPs by default!
      x: sRightX,
      y,
    });
  });

  staffTables.push({
    id: sTableId,
    name: 'Tavolo Imperiale d\'Onore',
    zoneId: 'staff-lounge',
    zoneName: 'Giardino d\'Onore',
    type: 'staff',
    x: sTableX,
    y: sTableY,
    width: sWidth,
    height: sHeight,
    orientation: 'horizontal',
    seats: staffSeats,
  });

  // Ballroom Tables (3 beautiful horizontal banquets)
  const h1Id = 'hall-t1';
  hallTables.push({
    id: h1Id,
    name: 'Tavolo Magnolia',
    zoneId: 'main-hall',
    zoneName: 'Salone dei Centenari',
    type: 'hall',
    x: 430,
    y: 660,
    width: 120,
    height: 50,
    orientation: 'horizontal',
    seats: createHorizontalTableSeats(h1Id, 'Tavolo Magnolia', 'main-hall', 'Salone dei Centenari', 430, 660, 120, 50),
  });

  const h2Id = 'hall-t2';
  hallTables.push({
    id: h2Id,
    name: 'Tavolo Gelsomino',
    zoneId: 'main-hall',
    zoneName: 'Salone dei Centenari',
    type: 'hall',
    x: 430,
    y: 760,
    width: 120,
    height: 50,
    orientation: 'horizontal',
    seats: createHorizontalTableSeats(h2Id, 'Tavolo Gelsomino', 'main-hall', 'Salone dei Centenari', 430, 760, 120, 50),
  });

  const h3Id = 'hall-t3';
  hallTables.push({
    id: h3Id,
    name: 'Tavolo Oleandro',
    zoneId: 'main-hall',
    zoneName: 'Salone dei Centenari',
    type: 'hall',
    x: 430,
    y: 860,
    width: 120,
    height: 50,
    orientation: 'horizontal',
    seats: createHorizontalTableSeats(h3Id, 'Tavolo Oleandro', 'main-hall', 'Salone dei Centenari', 430, 860, 120, 50),
  });

  return zones;
};
