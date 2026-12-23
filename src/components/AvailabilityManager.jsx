import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ChevronLeft, ChevronRight, Calendar, Download, Check, X,
  RefreshCw, Lock, DollarSign, TrendingUp, Eye, Edit3, Layers, Search
} from 'lucide-react';
import { supabase } from '../supabase';

const CHANNELS = [
  { id: 'available', label: 'Disponible', bg: '#DCFCE7', border: '#86EFAC', text: '#166534', dot: '#22C55E', isRevenue: false },
  { id: 'airbnb',    label: 'Airbnb',     bg: '#FEF08A', border: '#FACC15', text: '#854D0E', dot: '#EAB308', isRevenue: true  },
  { id: 'booking',   label: 'Booking',    bg: '#BAE6FD', border: '#38BDF8', text: '#075985', dot: '#0284C7', isRevenue: true  },
  { id: 'vrbo',      label: 'Vrbo',       bg: '#E0E7FF', border: '#818CF8', text: '#3730A3', dot: '#4F46E5', isRevenue: true  },
  { id: 'direct',    label: 'Directo',    bg: '#E9D5FF', border: '#C084FC', text: '#6B21A8', dot: '#9333EA', isRevenue: true  },
  { id: 'blocked',   label: 'Bloqueado',  bg: '#FEE2E2', border: '#FCA5A5', text: '#991B1B', dot: '#EF4444', isRevenue: false },
];

const CHANNEL_MAP = Object.fromEntries(CHANNELS.map(c => [c.id, c]));

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];
const DAY_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

const parseBasePrice = (raw) => {
  if (typeof raw === 'number' && !isNaN(raw)) return raw;
  if (!raw) return 200000;
  const digits = String(raw).replace(/[^0-9]/g, '');
  const parsed = parseInt(digits, 10);
  return isNaN(parsed) || parsed <= 0 ? 200000 : parsed;
};

const formatCOP = (val) => {
  const num = Number(val) || 0;
  return '$' + num.toLocaleString('es-CO', { maximumFractionDigits: 0 });
};

const toISODate = (y, m, d) => {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
};

const getMonthBounds = (y, m) => {
  const lastDay = new Date(y, m + 1, 0).getDate();
  return {
    from: toISODate(y, m, 1),
    to: toISODate(y, m, lastDay),
  };
};

const addDaysISO = (iso, days) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return toISODate(dt.getFullYear(), dt.getMonth(), dt.getDate());
};

const buildDaysBetween = (fromISO, toISO) => {
  if (!fromISO || !toISO || fromISO > toISO) return [];
  const list = [];
  const [sy, sm, sd] = fromISO.split('-').map(Number);
  const [ey, em, ed] = toISO.split('-').map(Number);
  const cursor = new Date(sy, sm - 1, sd);
  const end = new Date(ey, em - 1, ed);
  const now = new Date();
  const todayISO = toISODate(now.getFullYear(), now.getMonth(), now.getDate());

  let safety = 0;
  while (cursor <= end && safety < 95) {
    const y = cursor.getFullYear();
    const m = cursor.getMonth();
    const d = cursor.getDate();
    const iso = toISODate(y, m, d);
    list.push({
      day: d,
      iso,
      display: `${String(d).padStart(2, '0')}/${String(m + 1).padStart(2, '0')}/${y}`,
      weekday: DAY_SHORT[cursor.getDay()],
      isWeekend: cursor.getDay() === 0 || cursor.getDay() === 6,
      isToday: iso === todayISO,
    });
    cursor.setDate(cursor.getDate() + 1);
    safety++;
  }
  return list;
};

export default function AvailabilityManager({ properties = [], userRole = 'admin', userEmail = '' }) {
  const canEdit = userRole === 'admin';
  const now = new Date();
  const todayISO = toISODate(now.getFullYear(), now.getMonth(), now.getDate());
  const initialBounds = getMonthBounds(now.getFullYear(), now.getMonth());

  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-11
  const [dateFrom, setDateFrom] = useState(initialBounds.from);
  const [dateTo, setDateTo] = useState(initialBounds.to);
  const [activePreset, setActivePreset] = useState('month'); // 'month' | 'from_today' | 'next_7' | 'next_15' | 'custom'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | channel id
  const [propSearch, setPropSearch] = useState(''); // Filtro rápido por nombre de apartamento
  const [showPropPicker, setShowPropPicker] = useState(false);
  const [managedIds, setManagedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('rentun_pms_managed_ids_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return null;
  });

  // Apartamentos de gestión directa activos en el tablero
  const activeProperties = useMemo(() => {
    if (managedIds && managedIds.length > 0) {
      const filtered = properties.filter(p => managedIds.includes(String(p.id)));
      if (filtered.length > 0) return filtered;
    }
    const directMatches = properties.filter(p => {
      const n = (p.name || '').toLowerCase();
      return n.includes('814') || n.includes('711') || n.includes('704') || n.includes('atlantis') || n.includes('muttuo') || n.includes('andino');
    });
    return directMatches.length > 0 ? directMatches : properties;
  }, [properties, managedIds]);

  const toggleManagedProperty = (propId) => {
    const idStr = String(propId);
    const baseList = activeProperties.map(p => String(p.id));
    const exists = baseList.includes(idStr);
    const next = exists ? baseList.filter(x => x !== idStr) : [...baseList, idStr];
    if (next.length === 0) return; // mantener al menos 1 visible
    setManagedIds(next);
    try { localStorage.setItem('rentun_pms_managed_ids_v1', JSON.stringify(next)); } catch {}
  };
  const [entries, setEntries] = useState({}); // key: `${propertyId}__${dateISO}` -> row
  const [loading, setLoading] = useState(true);
  const [realtimeStatus, setRealtimeStatus] = useState('connecting'); // connecting | connected | error
  const [lastSync, setLastSync] = useState(null);

  // Selección de celdas para edición inline (soporta 1 o múltiples celdas)
  const [selectedKeys, setSelectedKeys] = useState([]); // array of `${propertyId}__${dateISO}`
  const [multiSelectMode, setMultiSelectMode] = useState(false);

  // Estado del formulario inline de edición
  const [editStatus, setEditStatus] = useState('available');
  const [editPrice, setEditPrice] = useState('');
  const [editNote, setEditNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Días del rango filtrado actual
  const monthDays = useMemo(() => {
    return buildDaysBetween(dateFrom, dateTo);
  }, [dateFrom, dateTo]);

  const startDateISO = dateFrom;
  const endDateISO = dateTo;

  const fetchMonthAvailability = useCallback(async () => {
    if (!startDateISO || !endDateISO) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('availability_calendar')
        .select('*')
        .gte('date', startDateISO)
        .lte('date', endDateISO);

      if (error) throw error;

      const map = {};
      (data || []).forEach(row => {
        map[`${row.property_id}__${row.date}`] = row;
      });
      setEntries(map);
      setLastSync(new Date());
    } catch (err) {
      console.error('Error cargando disponibilidad:', err);
      setFeedback('⚠️ Error cargando calendario: ' + (err.message || 'Verifica que ejecutaste el script 23 en Supabase.'));
    } finally {
      setLoading(false);
    }
  }, [startDateISO, endDateISO]);

  useEffect(() => {
    fetchMonthAvailability();
    setSelectedKeys([]);
  }, [fetchMonthAvailability]);

  // Suscripción Realtime en Supabase
  useEffect(() => {
    if (!startDateISO || !endDateISO) return;

    const channel = supabase
      .channel(`availability_${year}_${month}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'availability_calendar' },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const oldRow = payload.old;
            if (oldRow?.property_id && oldRow?.date) {
              setEntries(prev => {
                const next = { ...prev };
                delete next[`${oldRow.property_id}__${oldRow.date}`];
                return next;
              });
            }
          } else {
            const row = payload.new;
            if (row?.property_id && row?.date && row.date >= startDateISO && row.date <= endDateISO) {
              setEntries(prev => ({
                ...prev,
                [`${row.property_id}__${row.date}`]: row,
              }));
              setLastSync(new Date());
            }
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setRealtimeStatus('connected');
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') setRealtimeStatus('error');
        else setRealtimeStatus('connecting');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [year, month, startDateISO, endDateISO]);

  const handlePrevMonth = () => {
    const nextM = month === 0 ? 11 : month - 1;
    const nextY = month === 0 ? year - 1 : year;
    setYear(nextY);
    setMonth(nextM);
    const bounds = getMonthBounds(nextY, nextM);
    setDateFrom(bounds.from);
    setDateTo(bounds.to);
    setActivePreset('month');
  };

  const handleNextMonth = () => {
    const nextM = month === 11 ? 0 : month + 1;
    const nextY = month === 11 ? year + 1 : year;
    setYear(nextY);
    setMonth(nextM);
    const bounds = getMonthBounds(nextY, nextM);
    setDateFrom(bounds.from);
    setDateTo(bounds.to);
    setActivePreset('month');
  };

  const handleGoToday = () => {
    const y = now.getFullYear();
    const m = now.getMonth();
    setYear(y);
    setMonth(m);
    const bounds = getMonthBounds(y, m);
    setDateFrom(todayISO);
    setDateTo(bounds.to);
    setActivePreset('from_today');
  };

  const applyDatePreset = (preset) => {
    setActivePreset(preset);
    if (preset === 'month') {
      const bounds = getMonthBounds(year, month);
      setDateFrom(bounds.from);
      setDateTo(bounds.to);
    } else if (preset === 'from_today') {
      const y = now.getFullYear();
      const m = now.getMonth();
      setYear(y);
      setMonth(m);
      const bounds = getMonthBounds(y, m);
      setDateFrom(todayISO);
      setDateTo(bounds.to);
    } else if (preset === 'next_7') {
      setDateFrom(todayISO);
      setDateTo(addDaysISO(todayISO, 6));
    } else if (preset === 'next_15') {
      setDateFrom(todayISO);
      setDateTo(addDaysISO(todayISO, 14));
    }
  };

  // Obtener datos efectivos de una celda (si no existe en BD, por defecto disponible con precio base)
  const getCellData = useCallback((prop, dateISO) => {
    const key = `${prop.id}__${dateISO}`;
    const existing = entries[key];
    if (existing) {
      return {
        status: existing.status || 'available',
        price: Number(existing.price ?? parseBasePrice(prop.price)),
        note: existing.note || '',
        updated_by: existing.updated_by || '',
        isSaved: true,
      };
    }
    return {
      status: 'available',
      price: parseBasePrice(prop.price),
      note: '',
      updated_by: '',
      isSaved: false,
    };
  }, [entries]);

  const handleCellClick = (prop, dateISO, event) => {
    if (!canEdit) return;
    const key = `${prop.id}__${dateISO}`;
    const cell = getCellData(prop, dateISO);

    // Soporte para Shift+Clic (rango en la misma propiedad) o modo multiselección
    if (event.shiftKey && selectedKeys.length > 0) {
      const [lastPropId, lastDateISO] = selectedKeys[selectedKeys.length - 1].split('__');
      if (lastPropId === String(prop.id)) {
        const idxA = monthDays.findIndex(d => d.iso === lastDateISO);
        const idxB = monthDays.findIndex(d => d.iso === dateISO);
        if (idxA !== -1 && idxB !== -1) {
          const [start, end] = idxA < idxB ? [idxA, idxB] : [idxB, idxA];
          const rangeKeys = monthDays.slice(start, end + 1).map(d => `${prop.id}__${d.iso}`);
          setSelectedKeys(prev => Array.from(new Set([...prev, ...rangeKeys])));
          return;
        }
      }
    }

    if (multiSelectMode || event.ctrlKey || event.metaKey) {
      setSelectedKeys(prev => {
        const exists = prev.includes(key);
        const next = exists ? prev.filter(k => k !== key) : [...prev, key];
        if (next.length === 1) {
          const [pId, dIso] = next[0].split('__');
          const p = properties.find(x => String(x.id) === pId);
          if (p) {
            const c = getCellData(p, dIso);
            setEditStatus(c.status);
            setEditPrice(String(c.price));
            setEditNote(c.note);
          }
        }
        return next;
      });
      return;
    }

    // Selección individual normal
    setSelectedKeys([key]);
    setEditStatus(cell.status);
    setEditPrice(String(cell.price));
    setEditNote(cell.note);
  };

  const handleApplyChanges = async (targetStatus = editStatus) => {
    if (!canEdit || selectedKeys.length === 0) return;
    setSaving(true);
    setFeedback('');

    try {
      const priceNum = editPrice !== '' ? Number(String(editPrice).replace(/[^0-9.]/g, '')) : null;
      const rows = selectedKeys.map(key => {
        const [propertyId, dateISO] = key.split('__');
        const prop = properties.find(p => String(p.id) === propertyId);
        const current = prop ? getCellData(prop, dateISO) : { price: 200000, note: '' };
        return {
          property_id: propertyId,
          date: dateISO,
          status: targetStatus,
          price: priceNum !== null && !isNaN(priceNum) ? priceNum : current.price,
          note: editNote,
          updated_by: userEmail || 'admin',
          updated_at: new Date().toISOString(),
        };
      });

      const { data, error } = await supabase
        .from('availability_calendar')
        .upsert(rows, { onConflict: 'property_id,date' })
        .select();

      if (error) throw error;

      // Actualización optimista inmediata
      setEntries(prev => {
        const next = { ...prev };
        (data || rows).forEach(r => {
          next[`${r.property_id}__${r.date}`] = r;
        });
        return next;
      });
      setLastSync(new Date());
      setFeedback(`✅ ${rows.length} ${rows.length === 1 ? 'día actualizado' : 'días actualizados'} en tiempo real.`);
      setTimeout(() => setFeedback(''), 3500);
    } catch (err) {
      console.error('Error guardando disponibilidad:', err);
      setFeedback('❌ Error al guardar: ' + (err.message || 'Intenta nuevamente.'));
    } finally {
      setSaving(false);
    }
  };

  // Cálculo del Cierre Mensual en Vivo
  const summary = useMemo(() => {
    const byChannel = {
      available: { nights: 0, total: 0 },
      airbnb:    { nights: 0, total: 0 },
      booking:   { nights: 0, total: 0 },
      vrbo:      { nights: 0, total: 0 },
      direct:    { nights: 0, total: 0 },
      blocked:   { nights: 0, total: 0 },
    };

    const byProperty = activeProperties.map(prop => {
      let soldNights = 0;
      let availableNights = 0;
      let blockedNights = 0;
      let revenue = 0;

      monthDays.forEach(d => {
        const cell = getCellData(prop, d.iso);
        const ch = CHANNEL_MAP[cell.status] || CHANNEL_MAP.available;
        byChannel[ch.id].nights += 1;
        byChannel[ch.id].total += cell.price;

        if (ch.isRevenue) {
          soldNights += 1;
          revenue += cell.price;
        } else if (ch.id === 'blocked') {
          blockedNights += 1;
        } else {
          availableNights += 1;
        }
      });

      const bookableDays = monthDays.length - blockedNights;
      const occupancyPct = bookableDays > 0 ? Math.round((soldNights / bookableDays) * 100) : 0;

      return {
        id: prop.id,
        name: prop.name,
        soldNights,
        availableNights,
        blockedNights,
        revenue,
        occupancyPct,
        avgRate: soldNights > 0 ? Math.round(revenue / soldNights) : parseBasePrice(prop.price),
      };
    });

    const totalRevenue = byProperty.reduce((acc, p) => acc + p.revenue, 0);
    const totalSoldNights = byProperty.reduce((acc, p) => acc + p.soldNights, 0);
    const totalAvailableNights = byProperty.reduce((acc, p) => acc + p.availableNights, 0);
    const totalBlockedNights = byProperty.reduce((acc, p) => acc + p.blockedNights, 0);
    const totalBookable = totalSoldNights + totalAvailableNights;
    const globalOccupancy = totalBookable > 0 ? Math.round((totalSoldNights / totalBookable) * 100) : 0;

    return {
      byChannel,
      byProperty,
      totalRevenue,
      totalSoldNights,
      totalAvailableNights,
      totalBlockedNights,
      globalOccupancy,
    };
  }, [activeProperties, monthDays, getCellData]);

  // Exportar Cierre Mensual y Matriz a Excel (CSV con BOM UTF-8)
  const handleExportCSV = () => {
    const headers = ['Fecha', 'Día', ...activeProperties.map(p => `${p.name} (Estado | Tarifa | Nota)`)];
    const rows = monthDays.map(d => {
      const cols = activeProperties.map(p => {
        const cell = getCellData(p, d.iso);
        const label = CHANNEL_MAP[cell.status]?.label || 'Disponible';
        const noteStr = cell.note ? ` | ${cell.note.replace(/"/g, '""')}` : '';
        return `"${label} | ${cell.price}${noteStr}"`;
      });
      return [`"${d.display}"`, `"${d.weekday}"`, ...cols].join(';');
    });

    rows.push('');
    rows.push(`"CIERRE MENSUAL - ${MONTH_NAMES[month].toUpperCase()} ${year}"`);
    rows.push('"Apartamento";"Noches Vendidas";"Noches Libres";"Bloqueadas";"Ocupación %";"Tarifa Promedio";"Total Vendido (COP)"');
    summary.byProperty.forEach(p => {
      rows.push(`"${p.name}";${p.soldNights};${p.availableNights};${p.blockedNights};"${p.occupancyPct}%";${p.avgRate};${p.revenue}`);
    });
    rows.push(`"TOTAL GENERAL";${summary.totalSoldNights};${summary.totalAvailableNights};${summary.totalBlockedNights};"${summary.globalOccupancy}%";"";${summary.totalRevenue}`);

    const csvContent = '\uFEFF' + [headers.map(h => `"${h}"`).join(';'), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rentun_Disponibilidad_Cierre_${MONTH_NAMES[month]}_${year}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!properties || properties.length === 0) {
    return (
      <div style={{ background: 'white', borderRadius: 16, padding: '3rem', textAlign: 'center', border: '1px solid #E5E7EB' }}>
        <p style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0F4C81', margin: 0 }}>
          No hay apartamentos configurados aún. Agrega primero tus propiedades en la pestaña "Apartamentos".
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── Encabezado & Controles del Calendario ── */}
      <div style={{
        background: 'white', borderRadius: 16, padding: '1.4rem 1.8rem',
        border: '1px solid #E2E8F0', boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
        display: 'flex', flexDirection: 'column', gap: '1.1rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0B2035', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={22} color="#F57C00" /> Disponibilidad, Tarifas &amp; Cierre Mensual
              </h2>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                padding: '0.25rem 0.75rem', borderRadius: 50, fontSize: '0.72rem', fontWeight: 700,
                background: realtimeStatus === 'connected' ? '#DCFCE7' : '#FEF3C7',
                color: realtimeStatus === 'connected' ? '#166534' : '#92400E',
                border: `1px solid ${realtimeStatus === 'connected' ? '#86EFAC' : '#FDE68A'}`
              }}>
                <span style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: realtimeStatus === 'connected' ? '#22C55E' : '#F59E0B'
                }} />
                {realtimeStatus === 'connected' ? 'Tiempo Real Activo' : 'Sincronizando...'}
              </span>
              {!canEdit && (
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                  padding: '0.25rem 0.75rem', borderRadius: 50, fontSize: '0.72rem', fontWeight: 700,
                  background: '#EFF6FF', color: '#1E40AF', border: '1px solid #BFDBFE'
                }}>
                  <Eye size={13} /> Solo Lectura (Equipo)
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.8rem', color: '#64748B', margin: '0.35rem 0 0' }}>
              {canEdit
                ? 'Haz clic en un día (o Shift+Clic para seleccionar un rango) para editar estado, precio y nota al instante.'
                : 'Visualiza en tiempo real qué apartamentos están disponibles, ocupados o bloqueados.'}
              {lastSync && ` · Última sincronización: ${lastSync.toLocaleTimeString('es-CO')}`}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            {/* Navegación de Mes */}
            <div style={{ display: 'flex', alignItems: 'center', background: '#F8FAFC', borderRadius: 50, padding: '0.25rem', border: '1px solid #E2E8F0' }}>
              <button onClick={handlePrevMonth} title="Mes anterior"
                style={{ border: 'none', background: 'white', width: 34, height: 34, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0B2035', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                <ChevronLeft size={18} />
              </button>
              <span style={{ padding: '0 1rem', fontWeight: 800, fontSize: '0.92rem', color: '#0B2035', minWidth: 145, textAlign: 'center' }}>
                {MONTH_NAMES[month]} {year}
              </span>
              <button onClick={handleNextMonth} title="Mes siguiente"
                style={{ border: 'none', background: 'white', width: 34, height: 34, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0B2035', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                <ChevronRight size={18} />
              </button>
            </div>

            <button onClick={fetchMonthAvailability} title="Recargar datos"
              style={{ padding: '0.55rem 0.9rem', borderRadius: 50, border: '1px solid #E2E8F0', background: 'white', color: '#475569', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Sincronizar
            </button>

            <button onClick={handleExportCSV}
              style={{ padding: '0.55rem 1.1rem', borderRadius: 50, border: 'none', background: 'linear-gradient(135deg,#0A3560,#0F4C81)', color: 'white', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', boxShadow: '0 4px 12px rgba(15,76,129,0.2)' }}>
              <Download size={15} /> Exportar Cierre (Excel)
            </button>
          </div>
        </div>

        {/* ── Barra de Filtros por Fecha ── */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.8rem',
          paddingTop: '0.9rem', borderTop: '1px solid #F1F5F9'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.73rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', marginRight: '0.2rem' }}>
              Vista rápida:
            </span>
            {[
              { id: 'from_today', label: '⚡ Desde hoy' },
              { id: 'month',      label: '📅 Mes completo' },
              { id: 'next_7',     label: 'Próx. 7 días' },
              { id: 'next_15',    label: 'Próx. 15 días' },
            ].map(p => (
              <button
                key={p.id}
                onClick={() => applyDatePreset(p.id)}
                style={{
                  padding: '0.38rem 0.85rem', borderRadius: 50, fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer',
                  background: activePreset === p.id ? '#0F4C81' : '#F8FAFC',
                  color: activePreset === p.id ? 'white' : '#334155',
                  border: activePreset === p.id ? '1px solid #0F4C81' : '1px solid #CBD5E1',
                  transition: 'all 0.15s'
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569' }}>
              Desde:
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) return;
                  setDateFrom(val);
                  if (val > dateTo) setDateTo(val);
                  setActivePreset('custom');
                }}
                style={{ marginLeft: '0.35rem', padding: '0.35rem 0.6rem', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.78rem', fontWeight: 600, color: '#0B2035', background: '#F8FAFC' }}
              />
            </label>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569' }}>
              Hasta:
              <input
                type="date"
                value={dateTo}
                min={dateFrom}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) return;
                  setDateTo(val);
                  setActivePreset('custom');
                }}
                style={{ marginLeft: '0.35rem', padding: '0.35rem 0.6rem', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: '0.78rem', fontWeight: 600, color: '#0B2035', background: '#F8FAFC' }}
              />
            </label>
            <span style={{ fontSize: '0.73rem', fontWeight: 700, color: '#64748B', background: '#F1F5F9', padding: '0.3rem 0.65rem', borderRadius: 50 }}>
              {monthDays.length} {monthDays.length === 1 ? 'día' : 'días'}
            </span>
          </div>
        </div>
      </div>

      {/* ── KPIs del Cierre Mensual en Vivo ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
        <div style={{ background: 'linear-gradient(135deg,#0B2035,#153A60)', color: 'white', borderRadius: 16, padding: '1.2rem 1.4rem', boxShadow: '0 6px 20px rgba(11,32,53,0.12)' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <DollarSign size={14} color="#FACC15" /> Total Vendido ({MONTH_NAMES[month]})
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#FACC15', marginTop: '0.35rem', fontFamily: 'monospace' }}>
            {formatCOP(summary.totalRevenue)} <span style={{ fontSize: '0.8rem', color: '#CBD5E1' }}>COP</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#CBD5E1', marginTop: '0.25rem' }}>
            {summary.totalSoldNights} noches vendidas en total
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: 16, padding: '1.2rem 1.4rem', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748B', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <TrendingUp size={14} color="#0F4C81" /> Ocupación del Mes
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0B2035', marginTop: '0.35rem' }}>
            {summary.globalOccupancy}%
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.25rem' }}>
            🟢 {summary.totalAvailableNights} libres · 🔴 {summary.totalBlockedNights} bloqueadas
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: 16, padding: '1.2rem 1.4rem', border: '1px solid #E2E8F0', gridColumn: 'span 2' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748B', marginBottom: '0.6rem' }}>
            Desglose de Ventas por Plataforma / Canal ({MONTH_NAMES[month]})
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            {CHANNELS.filter(c => c.isRevenue).map(c => {
              const stat = summary.byChannel[c.id];
              return (
                <div key={c.id} style={{
                  flex: '1 1 130px', background: c.bg, border: `1px solid ${c.border}`,
                  borderRadius: 10, padding: '0.55rem 0.8rem', color: c.text
                }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, display: 'flex', justifyContent: 'space-between' }}>
                    <span>{c.label}</span>
                    <span>{stat.nights} n.</span>
                  </div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 900, fontFamily: 'monospace', marginTop: '0.15rem' }}>
                    {formatCOP(stat.total)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Leyenda & Modo Multiselección ── */}
      <div style={{
        background: 'white', borderRadius: 14, padding: '0.85rem 1.2rem',
        border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.8rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Filtrar por estado:</span>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            style={{
              padding: '0.25rem 0.7rem', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer',
              background: statusFilter === 'all' ? '#0B2035' : '#F8FAFC',
              color: statusFilter === 'all' ? 'white' : '#475569',
              border: statusFilter === 'all' ? '1px solid #0B2035' : '1px solid #CBD5E1'
            }}
          >
            Todos
          </button>
          {CHANNELS.map(c => {
            const active = statusFilter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setStatusFilter(prev => prev === c.id ? 'all' : c.id)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer',
                  background: c.bg, color: c.text,
                  border: active ? `2px solid #0B2035` : `1px solid ${c.border}`,
                  padding: '0.25rem 0.65rem', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700,
                  boxShadow: active ? '0 2px 8px rgba(11,32,53,0.18)' : 'none'
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: c.dot }} />
                {c.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setShowPropPicker(v => !v)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
              padding: '0.4rem 0.85rem', borderRadius: 50, fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer',
              background: showPropPicker ? '#0B2035' : '#F8FAFC',
              color: showPropPicker ? 'white' : '#0F4C81',
              border: '1px solid #CBD5E1'
            }}
          >
            🏢 Aptos en Tablero ({activeProperties.length}/{properties.length})
          </button>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={14} color="#64748B" style={{ position: 'absolute', left: 10, pointerEvents: 'none' }} />
              <input
                type="text"
                value={propSearch}
                onChange={(e) => setPropSearch(e.target.value)}
                placeholder="Buscar apartamento..."
                style={{
                  padding: '0.38rem 0.8rem 0.38rem 2rem', borderRadius: 50,
                  border: '1px solid #CBD5E1', fontSize: '0.76rem', color: '#0B2035',
                  background: '#F8FAFC', outline: 'none', width: 185
                }}
              />
            </div>
            {canEdit && (
              <>
                <button
                  onClick={() => setMultiSelectMode(v => !v)}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                    padding: '0.4rem 0.9rem', borderRadius: 50, fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer',
                    background: multiSelectMode ? '#0F4C81' : '#F1F5F9',
                    color: multiSelectMode ? 'white' : '#334155',
                    border: multiSelectMode ? '1px solid #0F4C81' : '1px solid #CBD5E1'
                  }}
                >
                  <Layers size={14} /> {multiSelectMode ? 'Multiselección ACTIVA' : 'Seleccionar varios días'}
                </button>
                {selectedKeys.length > 0 && (
                  <button
                    onClick={() => setSelectedKeys([])}
                    style={{ padding: '0.4rem 0.8rem', borderRadius: 50, border: '1px solid #E2E8F0', background: 'white', color: '#64748B', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Limpiar ({selectedKeys.length})
                  </button>
                )}
              </>
            )}
          </div>
      </div>

      {/* ── Selector Inline de Apartamentos de Gestión Directa ── */}
      {showPropPicker && (
        <div style={{
          background: 'white', borderRadius: 14, padding: '1rem 1.2rem',
          border: '1.5px solid #0F4C81', display: 'flex', flexDirection: 'column', gap: '0.75rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0B2035' }}>
              Selecciona los apartamentos de gestión directa que deseas controlar en este tablero:
            </span>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button type="button" onClick={() => {
                const all = properties.map(p => String(p.id));
                setManagedIds(all);
                try { localStorage.setItem('rentun_pms_managed_ids_v1', JSON.stringify(all)); } catch {}
              }} style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.25rem 0.65rem', borderRadius: 50, border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#334155', cursor: 'pointer' }}>
                Mostrar todos
              </button>
              <button type="button" onClick={() => setShowPropPicker(false)}
                style={{ fontSize: '0.72rem', fontWeight: 700, padding: '0.25rem 0.7rem', borderRadius: 50, border: 'none', background: '#0B2035', color: 'white', cursor: 'pointer' }}>
                Listo
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {properties.map(p => {
              const checked = activeProperties.some(ap => String(ap.id) === String(p.id));
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleManagedProperty(p.id)}
                  style={{
                    padding: '0.35rem 0.85rem', borderRadius: 50, fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer',
                    background: checked ? '#DCFCE7' : '#F8FAFC',
                    color: checked ? '#166534' : '#64748B',
                    border: checked ? '1.5px solid #22C55E' : '1px solid #E2E8F0'
                  }}
                >
                  {checked ? '✓ ' : '+ '}{p.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Barra Inline de Edición Rápida (Sin Modales) ── */}
      {canEdit && selectedKeys.length > 0 && (
        <div style={{
          background: '#0B2035', color: 'white', borderRadius: 16, padding: '1.1rem 1.4rem',
          boxShadow: '0 10px 30px rgba(11,32,53,0.22)', position: 'sticky', top: 12, zIndex: 30,
          display: 'flex', flexDirection: 'column', gap: '0.9rem', border: '1.5px solid #F57C00'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.88rem', fontWeight: 800 }}>
              <Edit3 size={16} color="#FACC15" />
              <span>
                Editando {selectedKeys.length} {selectedKeys.length === 1 ? 'celda seleccionada' : 'celdas seleccionadas'}
              </span>
              {selectedKeys.length === 1 && (() => {
                const [pId, dIso] = selectedKeys[0].split('__');
                const p = properties.find(x => String(x.id) === pId);
                return (
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94A3B8' }}>
                    ({p?.name} · {dIso})
                  </span>
                );
              })()}
            </div>
            <button onClick={() => setSelectedKeys([])}
              style={{ background: 'rgba(255,255,255,0.12)', border: 'none', color: 'white', borderRadius: 50, padding: '0.25rem 0.7rem', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <X size={14} /> Cerrar
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            {CHANNELS.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setEditStatus(c.id)}
                style={{
                  padding: '0.42rem 0.85rem', borderRadius: 50, fontSize: '0.76rem', fontWeight: 800, cursor: 'pointer',
                  background: editStatus === c.id ? c.bg : 'rgba(255,255,255,0.08)',
                  color: editStatus === c.id ? c.text : '#E2E8F0',
                  border: editStatus === c.id ? `2px solid ${c.dot}` : '1px solid rgba(255,255,255,0.18)',
                  transition: 'all 0.15s'
                }}
              >
                {editStatus === c.id ? '✓ ' : ''}{c.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr auto', gap: '0.75rem', alignItems: 'center' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.68rem', color: '#94A3B8', fontWeight: 700, marginBottom: '0.2rem' }}>Tarifa Noche (COP)</label>
              <input
                type="number"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                placeholder="Ej: 180000"
                style={{ width: '100%', padding: '0.55rem 0.8rem', borderRadius: 10, border: '1px solid #334155', background: '#1E293B', color: 'white', fontWeight: 700, fontSize: '0.88rem', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.68rem', color: '#94A3B8', fontWeight: 700, marginBottom: '0.2rem' }}>Nota / Huésped / Asesor (Opcional)</label>
              <input
                type="text"
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                placeholder="Ej: Carlos M. / Reserva 3 noches / Mantenimiento"
                onKeyDown={(e) => { if (e.key === 'Enter') handleApplyChanges(); }}
                style={{ width: '100%', padding: '0.55rem 0.85rem', borderRadius: 10, border: '1px solid #334155', background: '#1E293B', color: 'white', fontSize: '0.85rem', outline: 'none' }}
              />
            </div>

            <button
              onClick={() => handleApplyChanges()}
              disabled={saving}
              style={{
                marginTop: '1rem', padding: '0.62rem 1.4rem', borderRadius: 50, border: 'none',
                background: 'linear-gradient(135deg,#F57C00,#FF9A2F)', color: 'white',
                fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                opacity: saving ? 0.6 : 1
              }}
            >
              <Check size={16} /> {saving ? 'Guardando...' : 'Aplicar'}
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div style={{
          padding: '0.75rem 1.2rem', borderRadius: 12, fontSize: '0.83rem', fontWeight: 700,
          background: feedback.startsWith('❌') || feedback.startsWith('⚠️') ? '#FEF2F2' : '#ECFDF5',
          color: feedback.startsWith('❌') || feedback.startsWith('⚠️') ? '#991B1B' : '#065F46',
          border: `1px solid ${feedback.startsWith('❌') || feedback.startsWith('⚠️') ? '#FECACA' : '#A7F3D0'}`
        }}>
          {feedback}
        </div>
      )}

      {/* ── Matriz Tipo PMS (Apartamentos en Filas x Fechas en Columnas) ── */}
      <div style={{
        background: 'white', borderRadius: 16, border: '1px solid #E2E8F0',
        boxShadow: '0 4px 20px rgba(0,0,0,0.04)', overflow: 'hidden'
      }}>
        <div style={{ overflowX: 'auto', maxHeight: '68vh', overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: '0.8rem' }}>
            <thead>
              <tr>
                <th style={{
                  position: 'sticky', top: 0, left: 0, zIndex: 25,
                  background: '#0B2035', color: 'white', padding: '0.85rem 1rem',
                  textAlign: 'left', fontWeight: 800, minWidth: 230, borderBottom: '2px solid #F57C00',
                  borderRight: '2px solid #1E3A5F'
                }}>
                  APARTAMENTO
                </th>
                {monthDays.map(d => (
                  <th key={d.iso} style={{
                    position: 'sticky', top: 0, zIndex: 20,
                    background: d.isToday ? '#B45309' : (d.isWeekend ? '#153A60' : '#0F4C81'),
                    color: 'white', padding: '0.65rem 0.55rem',
                    textAlign: 'center', fontWeight: 800, minWidth: 105,
                    borderBottom: '2px solid #F57C00', borderRight: '1px solid rgba(255,255,255,0.12)'
                  }}>
                    <div style={{ fontSize: '0.78rem', lineHeight: 1.2 }}>{d.display.slice(0, 5)}</div>
                    <div style={{
                      fontSize: '0.65rem', fontWeight: 800, marginTop: '0.2rem',
                      display: 'inline-block', padding: '0.08rem 0.45rem', borderRadius: 50,
                      background: d.isToday ? '#FACC15' : 'rgba(255,255,255,0.14)',
                      color: d.isToday ? '#0B2035' : '#E2E8F0'
                    }}>
                      {d.isToday ? 'HOY' : d.weekday}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeProperties
                .filter(prop => {
                  const matchesSearch = !propSearch.trim() ||
                    (prop.name || '').toLowerCase().includes(propSearch.trim().toLowerCase()) ||
                    (prop.location || '').toLowerCase().includes(propSearch.trim().toLowerCase());
                  if (!matchesSearch) return false;
                  if (statusFilter === 'all') return true;
                  return monthDays.some(d => getCellData(prop, d.iso).status === statusFilter);
                })
                .map(prop => {
                  const hasAirbnb = Boolean(prop.isAirbnb || prop.airbnbListing);
                  const hasBooking = Boolean(prop.bookingLink);
                  const hasVrbo = Boolean(prop.vrboLink);

                  return (
                    <tr key={prop.id}>
                      <td style={{
                        position: 'sticky', left: 0, zIndex: 10,
                        background: 'white', color: '#0B2035',
                        padding: '0.65rem 0.9rem', fontWeight: 700,
                        borderBottom: '1px solid #E2E8F0', borderRight: '2px solid #CBD5E1',
                        minWidth: 230, maxWidth: 260
                      }}>
                        <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0B2035', lineHeight: 1.25 }}>
                          {prop.name}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                          <span style={{ fontSize: '0.66rem', color: '#64748B', fontWeight: 700, marginRight: '0.2rem' }}>
                            Base: {formatCOP(parseBasePrice(prop.price))}
                          </span>
                          {hasAirbnb && (
                            <a href={prop.airbnbListing || '#'} target="_blank" rel="noopener noreferrer"
                              onClick={(e) => { if (!prop.airbnbListing) e.preventDefault(); e.stopPropagation(); }}
                              title="Publicado en Airbnb"
                              style={{ background: '#FEF08A', color: '#854D0E', fontSize: '0.58rem', fontWeight: 800, padding: '0.08rem 0.38rem', borderRadius: 50, textDecoration: 'none', border: '1px solid #FACC15' }}>
                              Airbnb
                            </a>
                          )}
                          {hasBooking && (
                            <a href={prop.bookingLink} target="_blank" rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              title="Publicado en Booking"
                              style={{ background: '#BAE6FD', color: '#075985', fontSize: '0.58rem', fontWeight: 800, padding: '0.08rem 0.38rem', borderRadius: 50, textDecoration: 'none', border: '1px solid #38BDF8' }}>
                              Booking
                            </a>
                          )}
                          {hasVrbo && (
                            <a href={prop.vrboLink} target="_blank" rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              title="Publicado en Vrbo"
                              style={{ background: '#E0E7FF', color: '#3730A3', fontSize: '0.58rem', fontWeight: 800, padding: '0.08rem 0.38rem', borderRadius: 50, textDecoration: 'none', border: '1px solid #818CF8' }}>
                              Vrbo
                            </a>
                          )}
                        </div>
                      </td>

                      {monthDays.map(d => {
                        const key = `${prop.id}__${d.iso}`;
                        const cell = getCellData(prop, d.iso);
                        const ch = CHANNEL_MAP[cell.status] || CHANNEL_MAP.available;
                        const isSelected = selectedKeys.includes(key);
                        const dimmed = statusFilter !== 'all' && cell.status !== statusFilter;

                        return (
                          <td
                            key={key}
                            onClick={(e) => handleCellClick(prop, d.iso, e)}
                            title={`${prop.name} · ${d.display}\nEstado: ${ch.label}\nTarifa: ${formatCOP(cell.price)}${cell.note ? `\nNota: ${cell.note}` : ''}`}
                            style={{
                              background: ch.bg,
                              color: ch.text,
                              opacity: dimmed ? 0.32 : 1,
                              padding: '0.45rem 0.45rem',
                              textAlign: 'center',
                              cursor: canEdit ? 'pointer' : 'default',
                              borderBottom: '1px solid rgba(0,0,0,0.08)',
                              borderRight: d.isToday ? '2px solid #F59E0B' : '1px solid rgba(0,0,0,0.08)',
                              outline: isSelected ? '2.5px solid #0B2035' : 'none',
                              outlineOffset: '-2px',
                              transition: 'opacity 0.15s',
                              verticalAlign: 'middle'
                            }}
                          >
                            <div style={{ fontWeight: 800, fontSize: '0.78rem', fontFamily: 'monospace' }}>
                              {ch.id === 'blocked' ? (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                                  <Lock size={10} /> Bloq.
                                </span>
                              ) : (
                                formatCOP(cell.price)
                              )}
                            </div>
                            <div style={{ fontSize: '0.62rem', fontWeight: 700, opacity: 0.85, marginTop: '0.1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 96, margin: '0 auto' }}>
                              {cell.note ? cell.note : ch.label}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Tabla de Cierre Mensual por Apartamento ── */}
      <div style={{
        background: 'white', borderRadius: 16, padding: '1.5rem 1.8rem',
        border: '1px solid #E2E8F0', boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
      }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0B2035', margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          📊 Cierre Mensual por Apartamento — {MONTH_NAMES[month]} {year}
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0', textAlign: 'left', color: '#475569' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Apartamento</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Noches Vendidas</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Libres</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Bloqueadas</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Ocupación</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Tarifa Prom.</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Total Vendido</th>
              </tr>
            </thead>
            <tbody>
              {summary.byProperty.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#0B2035' }}>{p.name}</td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'center', fontWeight: 700, color: '#0F4C81' }}>{p.soldNights}</td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'center', color: '#166534', fontWeight: 600 }}>{p.availableNights}</td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'center', color: '#991B1B' }}>{p.blockedNights}</td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                    <span style={{ background: '#EFF6FF', color: '#1E40AF', padding: '0.2rem 0.6rem', borderRadius: 50, fontWeight: 800, fontSize: '0.75rem' }}>
                      {p.occupancyPct}%
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', color: '#475569' }}>{formatCOP(p.avgRate)}</td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 800, color: '#0B2035' }}>{formatCOP(p.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
