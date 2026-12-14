/**
 * MESORA — Módulo de demostración interactiva aislada.
 * Simulación local con datos de ejemplo en soles (S/).
 * No realiza envíos a servidor ni conecta con cuentas o bases de datos reales.
 */
(function (global) {
  'use strict';

  const MENU_ITEMS = [
    {
      id: 'ceviche',
      name: 'Ceviche clásico de pesca del día',
      category: 'Entradas',
      price: 42.0,
      prepMinutes: 8,
      available: true
    },
    {
      id: 'causa',
      name: 'Causa limeña de pollo y palta',
      category: 'Entradas',
      price: 26.0,
      prepMinutes: 6,
      available: true
    },
    {
      id: 'tequenos',
      name: 'Tequeños de queso con guacamole (6 und.)',
      category: 'Entradas',
      price: 22.0,
      prepMinutes: 7,
      available: true
    },
    {
      id: 'lomo',
      name: 'Lomo saltado al wok con papas nativas',
      category: 'Fondos',
      price: 48.0,
      prepMinutes: 14,
      available: true
    },
    {
      id: 'arroz-pato',
      name: 'Arroz con pato a la norteña',
      category: 'Fondos',
      price: 54.0,
      prepMinutes: 16,
      available: true
    },
    {
      id: 'aji-gallina',
      name: 'Ají de gallina en crema de ají amarillo',
      category: 'Fondos',
      price: 38.0,
      prepMinutes: 10,
      available: true
    },
    {
      id: 'chicha',
      name: 'Jarra de chicha morada (1 L)',
      category: 'Bebidas',
      price: 18.0,
      prepMinutes: 3,
      available: true
    },
    {
      id: 'limonada',
      name: 'Limonada de hierba luisa',
      category: 'Bebidas',
      price: 14.0,
      prepMinutes: 3,
      available: true
    },
    {
      id: 'suspiro',
      name: 'Suspiro a la limeña',
      category: 'Postres',
      price: 19.0,
      prepMinutes: 4,
      available: true
    }
  ];

  const INITIAL_TABLES = [
    { id: 'mesa-1', label: 'Mesa 1', zone: 'Salón principal', seats: 4 },
    { id: 'mesa-2', label: 'Mesa 2', zone: 'Salón principal', seats: 2 },
    { id: 'mesa-3', label: 'Mesa 3', zone: 'Terraza', seats: 4 },
    { id: 'mesa-4', label: 'Mesa 4', zone: 'Ventana', seats: 6 },
    { id: 'barra-1', label: 'Barra 1', zone: 'Barra', seats: 2 },
    { id: 'llevar-1', label: 'Para llevar', zone: 'Mostrador', seats: null }
  ];

  const PAYMENT_METHODS = ['Efectivo', 'Yape / Plin', 'Tarjeta'];

  function cloneMenu() {
    return MENU_ITEMS.map(function (item) {
      return Object.assign({}, item);
    });
  }

  function createInitialState() {
    return {
      menu: cloneMenu(),
      tables: INITIAL_TABLES.map(function (t) {
        return Object.assign({}, t);
      }),
      selectedTableId: 'mesa-1',
      activeCategory: 'Todos',
      activeStation: 'atencion',
      comandaCounter: 105,
      // Borradores por mesa (antes de enviar comanda)
      drafts: {
        'mesa-1': [
          { menuId: 'ceviche', qty: 1, note: 'Ají aparte' },
          { menuId: 'chicha', qty: 1, note: '' }
        ]
      },
      // Comandas ya enviadas a cocina
      comandas: [
        {
          id: 103,
          tableId: 'mesa-2',
          sentAt: '12:41',
          items: [
            { uid: 'c103-1', menuId: 'causa', qty: 1, note: '', status: 'ready' },
            { uid: 'c103-2', menuId: 'lomo', qty: 1, note: 'Término medio', status: 'ready' },
            { uid: 'c103-3', menuId: 'limonada', qty: 2, note: '', status: 'ready' }
          ]
        },
        {
          id: 104,
          tableId: 'mesa-4',
          sentAt: '12:48',
          items: [
            { uid: 'c104-1', menuId: 'tequenos', qty: 1, note: '', status: 'ready' },
            { uid: 'c104-2', menuId: 'arroz-pato', qty: 2, note: 'Sin culantro extra', status: 'pending' },
            { uid: 'c104-3', menuId: 'chicha', qty: 1, note: '', status: 'pending' }
          ]
        }
      ],
      // Pagos parciales o métodos asignados en caja por mesa
      paymentLinesByTable: {
        'mesa-2': [
          { method: 'Yape / Plin', amount: 50.0 },
          { method: 'Efectivo', amount: 52.0 }
        ]
      },
      // Movimientos del turno (solo simulación local)
      shiftMovements: [
        {
          ticketNo: 'T-00101',
          tableLabel: 'Mesa 3',
          time: '12:18',
          total: 84.0,
          methods: [{ method: 'Tarjeta', amount: 84.0 }],
          itemsSnapshot: [
            { name: 'Lomo saltado al wok con papas nativas', qty: 1, subtotal: 48.0 },
            { name: 'Causa limeña de pollo y palta', qty: 1, subtotal: 26.0 },
            { name: 'Limonada de hierba luisa', qty: 1, subtotal: 14.0 }
          ]
        },
        {
          ticketNo: 'T-00102',
          tableLabel: 'Para llevar',
          time: '12:32',
          total: 56.0,
          methods: [{ method: 'Yape / Plin', amount: 56.0 }],
          itemsSnapshot: [
            { name: 'Ceviche clásico de pesca del día', qty: 1, subtotal: 42.0 },
            { name: 'Limonada de hierba luisa', qty: 1, subtotal: 14.0 }
          ]
        }
      ],
      lastTicket: null,
      ticketCounter: 103,
      announcement: ''
    };
  }

  function formatSoles(amount) {
    var safe = Number.isFinite(amount) ? amount : 0;
    return 'S/ ' + safe.toFixed(2);
  }

  function getCurrentTimeLabel() {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, '0');
    var mm = String(now.getMinutes()).padStart(2, '0');
    return hh + ':' + mm;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initMesoraDemo(rootEl) {
    if (!rootEl) return null;

    var state = createInitialState();
    var guidedTimer = null;
    var isGuidedRunning = false;

    var els = {
      stationTabs: rootEl.querySelectorAll('[data-station-tab]'),
      stationPanels: rootEl.querySelectorAll('[data-station-panel]'),
      tablesGrid: rootEl.querySelector('[data-demo-tables]'),
      categoryBar: rootEl.querySelector('[data-demo-categories]'),
      menuList: rootEl.querySelector('[data-demo-menu]'),
      draftList: rootEl.querySelector('[data-demo-draft]'),
      draftCount: rootEl.querySelector('[data-demo-draft-count]'),
      selectedTableBadge: rootEl.querySelector('[data-demo-selected-table]'),
      tableSummaryTotal: rootEl.querySelector('[data-demo-table-total]'),
      sendComandaBtn: rootEl.querySelector('[data-demo-send]'),
      kdsQueue: rootEl.querySelector('[data-demo-kds]'),
      kdsPendingCount: rootEl.querySelector('[data-demo-kds-pending]'),
      kdsAvailability: rootEl.querySelector('[data-demo-availability]'),
      cashierTableSelect: rootEl.querySelector('[data-demo-cashier-tables]'),
      cashierBreakdown: rootEl.querySelector('[data-demo-cashier-breakdown]'),
      cashierTotal: rootEl.querySelector('[data-demo-cashier-total]'),
      cashierPayments: rootEl.querySelector('[data-demo-payments]'),
      cashierPaid: rootEl.querySelector('[data-demo-paid]'),
      cashierBalance: rootEl.querySelector('[data-demo-balance]'),
      addPaymentBtn: rootEl.querySelector('[data-demo-add-payment]'),
      settleBtn: rootEl.querySelector('[data-demo-settle]'),
      ticketBox: rootEl.querySelector('[data-demo-ticket]'),
      movementsList: rootEl.querySelector('[data-demo-movements]'),
      shiftTotalEl: rootEl.querySelector('[data-demo-shift-total]'),
      resetBtn: rootEl.querySelector('[data-demo-reset]'),
      guidedBtn: rootEl.querySelector('[data-demo-guided]'),
      liveRegion: rootEl.querySelector('[data-demo-live]'),
      toastEl: rootEl.querySelector('[data-demo-toast]')
    };

    function getMenuItem(menuId) {
      return state.menu.find(function (m) {
        return m.id === menuId;
      });
    }

    function getTable(tableId) {
      return state.tables.find(function (t) {
        return t.id === tableId;
      });
    }

    function getTableComandas(tableId) {
      return state.comandas.filter(function (c) {
        return c.tableId === tableId;
      });
    }

    function getTableStatus(tableId) {
      var comandas = getTableComandas(tableId);
      var draft = state.drafts[tableId] || [];
      if (comandas.length === 0) {
        return draft.length > 0 ? 'draft' : 'free';
      }
      var hasPending = comandas.some(function (c) {
        return c.items.some(function (it) {
          return it.status === 'pending';
        });
      });
      return hasPending ? 'preparing' : 'ready';
    }

    function getStatusMeta(status) {
      switch (status) {
        case 'draft':
          return { label: 'En borrador', tone: 'draft' };
        case 'preparing':
          return { label: 'En cocina', tone: 'preparing' };
        case 'ready':
          return { label: 'Listo / Por cobrar', tone: 'ready' };
        default:
          return { label: 'Libre', tone: 'free' };
      }
    }

    function getTableConsumedTotal(tableId) {
      var comandas = getTableComandas(tableId);
      var total = 0;
      comandas.forEach(function (c) {
        c.items.forEach(function (it) {
          var item = getMenuItem(it.menuId);
          if (item) total += item.price * it.qty;
        });
      });
      return total;
    }

    function getDraftTotal(tableId) {
      var draft = state.drafts[tableId] || [];
      return draft.reduce(function (sum, entry) {
        var item = getMenuItem(entry.menuId);
        return sum + (item ? item.price * entry.qty : 0);
      }, 0);
    }

    function announce(message) {
      state.announcement = message;
      if (els.liveRegion) {
        els.liveRegion.textContent = message;
      }
      if (els.toastEl) {
        els.toastEl.textContent = message;
        els.toastEl.classList.add('is-visible');
        clearTimeout(els.toastEl._hideTimer);
        els.toastEl._hideTimer = setTimeout(function () {
          els.toastEl.classList.remove('is-visible');
        }, 3200);
      }
    }

    function stopGuidedTour() {
      if (!isGuidedRunning) return;
      isGuidedRunning = false;
      clearTimeout(guidedTimer);
      guidedTimer = null;
      rootEl.querySelectorAll('.is-spotlight').forEach(function (el) {
        el.classList.remove('is-spotlight');
      });
      if (els.guidedBtn) {
        els.guidedBtn.setAttribute('aria-pressed', 'false');
        els.guidedBtn.textContent = 'Ver recorrido animado';
      }
    }

    function setStation(stationName) {
      state.activeStation = stationName;
      els.stationTabs.forEach(function (tab) {
        var active = tab.getAttribute('data-station-tab') === stationName;
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.classList.toggle('is-active', active);
      });
      els.stationPanels.forEach(function (panel) {
        var active = panel.getAttribute('data-station-panel') === stationName;
        panel.classList.toggle('is-active', active);
      });
    }

    function addToDraft(menuId) {
      var item = getMenuItem(menuId);
      if (!item || !item.available) return;
      var tableId = state.selectedTableId;
      if (!state.drafts[tableId]) state.drafts[tableId] = [];
      var existing = state.drafts[tableId].find(function (d) {
        return d.menuId === menuId && !d.note;
      });
      if (existing) {
        existing.qty += 1;
      } else {
        state.drafts[tableId].push({ menuId: menuId, qty: 1, note: '' });
      }
      render();
      announce('Añadido ' + item.name + ' a ' + getTable(tableId).label + '.');
    }

    function updateDraftQty(index, delta) {
      var tableId = state.selectedTableId;
      var draft = state.drafts[tableId];
      if (!draft || !draft[index]) return;
      draft[index].qty += delta;
      if (draft[index].qty <= 0) {
        draft.splice(index, 1);
      }
      render();
    }

    function updateDraftNote(index, note) {
      var tableId = state.selectedTableId;
      var draft = state.drafts[tableId];
      if (!draft || !draft[index]) return;
      draft[index].note = note.slice(0, 48);
    }

    function sendComanda() {
      var tableId = state.selectedTableId;
      var draft = state.drafts[tableId] || [];
      if (draft.length === 0) {
        announce('Agrega al menos un plato antes de enviar la comanda.');
        return;
      }

      var comandaId = state.comandaCounter++;
      var items = draft.map(function (entry, idx) {
        return {
          uid: 'c' + comandaId + '-' + (idx + 1),
          menuId: entry.menuId,
          qty: entry.qty,
          note: entry.note,
          status: 'pending'
        };
      });

      state.comandas.push({
        id: comandaId,
        tableId: tableId,
        sentAt: getCurrentTimeLabel(),
        items: items
      });

      state.drafts[tableId] = [];

      // Pre-llenar una línea de pago sugerida en caja si aún no tiene
      if (!state.paymentLinesByTable[tableId]) {
        state.paymentLinesByTable[tableId] = [
          { method: 'Yape / Plin', amount: getTableConsumedTotal(tableId) }
        ];
      }

      render();
      pulseStation('cocina');
      announce('Comanda #' + comandaId + ' enviada a cocina para ' + getTable(tableId).label + '.');
    }

    function toggleDishReady(comandaId, itemUid) {
      var comanda = state.comandas.find(function (c) {
        return c.id === comandaId;
      });
      if (!comanda) return;
      var item = comanda.items.find(function (it) {
        return it.uid === itemUid;
      });
      if (!item) return;
      item.status = item.status === 'ready' ? 'pending' : 'ready';
      render();

      var allReady = comanda.items.every(function (it) {
        return it.status === 'ready';
      });
      if (allReady) {
        pulseStation('caja');
        announce('Comanda #' + comandaId + ' (' + getTable(comanda.tableId).label + ') lista para servir y cobrar.');
      }
    }

    function markComandaAllReady(comandaId) {
      var comanda = state.comandas.find(function (c) {
        return c.id === comandaId;
      });
      if (!comanda) return;
      comanda.items.forEach(function (it) {
        it.status = 'ready';
      });
      render();
      pulseStation('caja');
      announce('Comanda #' + comandaId + ' marcada lista en cocina.');
    }

    function toggleMenuAvailability(menuId) {
      var item = getMenuItem(menuId);
      if (!item) return;
      item.available = !item.available;
      render();
      announce(
        item.name + (item.available ? ' marcado disponible en carta.' : ' marcado agotado en carta.')
      );
    }

    function pulseStation(stationKey) {
      var panel = rootEl.querySelector('[data-station-panel="' + stationKey + '"]');
      if (!panel) return;
      panel.classList.remove('is-pulsing');
      void panel.offsetWidth;
      panel.classList.add('is-pulsing');
      setTimeout(function () {
        panel.classList.remove('is-pulsing');
      }, 900);
    }

    function getCashierTargetTableId() {
      var activeIds = state.tables
        .filter(function (t) {
          return getTableConsumedTotal(t.id) > 0;
        })
        .map(function (t) {
          return t.id;
        });
      if (activeIds.indexOf(state.selectedTableId) !== -1) {
        return state.selectedTableId;
      }
      return activeIds[0] || state.selectedTableId;
    }

    function ensurePaymentLines(tableId) {
      var total = getTableConsumedTotal(tableId);
      if (!state.paymentLinesByTable[tableId] || state.paymentLinesByTable[tableId].length === 0) {
        state.paymentLinesByTable[tableId] = total > 0 ? [{ method: 'Efectivo', amount: total }] : [];
      }
      return state.paymentLinesByTable[tableId];
    }

    function addPaymentLine() {
      var tableId = getCashierTargetTableId();
      var total = getTableConsumedTotal(tableId);
      if (total <= 0) return;
      var lines = ensurePaymentLines(tableId);
      var currentPaid = lines.reduce(function (s, l) {
        return s + (Number(l.amount) || 0);
      }, 0);
      var remaining = Math.max(0, Number((total - currentPaid).toFixed(2)));
      var usedMethods = lines.map(function (l) {
        return l.method;
      });
      var nextMethod =
        PAYMENT_METHODS.find(function (m) {
          return usedMethods.indexOf(m) === -1;
        }) || 'Efectivo';

      if (lines.length === 1 && remaining === 0 && total > 10) {
        // Divide inteligentemente a la mitad cuando el usuario añade un segundo método para probar cobro mixto
        var half = Number((total / 2).toFixed(2));
        lines[0].amount = half;
        lines.push({ method: nextMethod, amount: Number((total - half).toFixed(2)) });
      } else {
        lines.push({ method: nextMethod, amount: remaining });
      }
      render();
    }

    function removePaymentLine(tableId, idx) {
      var lines = state.paymentLinesByTable[tableId];
      if (!lines || lines.length <= 1) return;
      lines.splice(idx, 1);
      render();
    }

    function settleTablePayment() {
      var tableId = getCashierTargetTableId();
      var total = getTableConsumedTotal(tableId);
      if (total <= 0) {
        announce('Selecciona una mesa con consumo enviado para registrar el cobro.');
        return;
      }

      var lines = ensurePaymentLines(tableId).filter(function (l) {
        return Number(l.amount) > 0;
      });
      var paid = lines.reduce(function (s, l) {
        return s + Number(l.amount);
      }, 0);

      if (paid + 0.001 < total) {
        announce('Falta cubrir ' + formatSoles(total - paid) + ' para completar el cobro.');
        return;
      }

      var tableComandas = getTableComandas(tableId);
      var itemsSnapshot = [];
      tableComandas.forEach(function (c) {
        c.items.forEach(function (it) {
          var menuItem = getMenuItem(it.menuId);
          if (!menuItem) return;
          var existing = itemsSnapshot.find(function (s) {
            return s.name === menuItem.name;
          });
          if (existing) {
            existing.qty += it.qty;
            existing.subtotal += menuItem.price * it.qty;
          } else {
            itemsSnapshot.push({
              name: menuItem.name,
              qty: it.qty,
              subtotal: menuItem.price * it.qty
            });
          }
        });
      });

      var ticketNo = 'T-' + String(state.ticketCounter++).padStart(5, '0');
      var movement = {
        ticketNo: ticketNo,
        tableLabel: getTable(tableId).label,
        time: getCurrentTimeLabel(),
        total: total,
        change: Math.max(0, Number((paid - total).toFixed(2))),
        methods: lines.map(function (l) {
          return { method: l.method, amount: Number(l.amount) };
        }),
        itemsSnapshot: itemsSnapshot
      };

      state.shiftMovements.unshift(movement);
      state.lastTicket = movement;
      state.comandas = state.comandas.filter(function (c) {
        return c.tableId !== tableId;
      });
      delete state.paymentLinesByTable[tableId];

      render();
      announce(
        'Cobro simulado registrado (' + ticketNo + '). ' + getTable(tableId).label + ' quedó libre.'
      );
    }

    function reprintMovement(ticketNo) {
      var found = state.shiftMovements.find(function (m) {
        return m.ticketNo === ticketNo;
      });
      if (!found) return;
      state.lastTicket = found;
      renderTicket();
      announce('Reimprimiendo vista previa del ticket interno ' + ticketNo + '.');
    }

    function resetDemo() {
      stopGuidedTour();
      state = createInitialState();
      render();
      announce('Demo reiniciada con el turno de ejemplo.');
    }

    function runGuidedTour() {
      if (isGuidedRunning) {
        stopGuidedTour();
        return;
      }
      stopGuidedTour();
      state = createInitialState();
      state.selectedTableId = 'mesa-1';
      render();

      isGuidedRunning = true;
      if (els.guidedBtn) {
        els.guidedBtn.setAttribute('aria-pressed', 'true');
        els.guidedBtn.textContent = 'Detener recorrido';
      }

      var steps = [
        function () {
          setStation('atencion');
          spotlight('atencion');
          addToDraft('lomo');
          announce('1/4 · Atención toma el pedido en Mesa 1 desde la carta.');
        },
        function () {
          sendComanda();
          setStation('cocina');
          spotlight('cocina');
          announce('2/4 · La comanda entra al tablero de Cocina en tiempo real.');
        },
        function () {
          var latest = state.comandas[state.comandas.length - 1];
          if (latest) markComandaAllReady(latest.id);
          setStation('caja');
          spotlight('caja');
          state.selectedTableId = 'mesa-1';
          state.paymentLinesByTable['mesa-1'] = [
            { method: 'Yape / Plin', amount: 60.0 },
            { method: 'Efectivo', amount: 48.0 }
          ];
          render();
          announce('3/4 · Cocina marca listo y Caja registra cobro dividido.');
        },
        function () {
          state.selectedTableId = 'mesa-1';
          settleTablePayment();
          spotlight('caja');
          announce('4/4 · Ticket interno emitido y turno actualizado. Ya puedes probar libremente.');
          guidedTimer = setTimeout(function () {
            stopGuidedTour();
          }, 2600);
        }
      ];

      var stepIdx = 0;
      function nextStep() {
        if (!isGuidedRunning || stepIdx >= steps.length) return;
        steps[stepIdx]();
        stepIdx += 1;
        if (stepIdx < steps.length) {
          guidedTimer = setTimeout(nextStep, 2300);
        }
      }
      nextStep();
    }

    function spotlight(stationKey) {
      rootEl.querySelectorAll('[data-station-panel]').forEach(function (p) {
        p.classList.toggle('is-spotlight', p.getAttribute('data-station-panel') === stationKey);
      });
    }

    function renderTables() {
      if (!els.tablesGrid) return;
      els.tablesGrid.innerHTML = state.tables
        .map(function (table) {
          var status = getTableStatus(table.id);
          var meta = getStatusMeta(status);
          var isSelected = table.id === state.selectedTableId;
          var total = getTableConsumedTotal(table.id) + getDraftTotal(table.id);
          return (
            '<button type="button" class="demo-table-btn' +
            (isSelected ? ' is-selected' : '') +
            '" data-select-table="' +
            escapeHtml(table.id) +
            '" data-status="' +
            escapeHtml(meta.tone) +
            '" aria-pressed="' +
            (isSelected ? 'true' : 'false') +
            '">' +
            '<span class="demo-table-top">' +
            '<span class="demo-table-name">' +
            escapeHtml(table.label) +
            '</span>' +
            '<span class="demo-status-dot" aria-hidden="true"></span>' +
            '</span>' +
            '<span class="demo-table-status">' +
            escapeHtml(meta.label) +
            '</span>' +
            '<span class="demo-table-amount">' +
            (total > 0 ? formatSoles(total) : escapeHtml(table.zone)) +
            '</span>' +
            '</button>'
          );
        })
        .join('');
    }

    function renderCategoriesAndMenu() {
      var categories = ['Todos', 'Entradas', 'Fondos', 'Bebidas', 'Postres'];
      if (els.categoryBar) {
        els.categoryBar.innerHTML = categories
          .map(function (cat) {
            var active = state.activeCategory === cat;
            return (
              '<button type="button" class="demo-cat-btn' +
              (active ? ' is-active' : '') +
              '" data-select-cat="' +
              escapeHtml(cat) +
              '" aria-pressed="' +
              (active ? 'true' : 'false') +
              '">' +
              escapeHtml(cat) +
              '</button>'
            );
          })
          .join('');
      }

      if (els.menuList) {
        var visible = state.menu.filter(function (item) {
          return state.activeCategory === 'Todos' || item.category === state.activeCategory;
        });
        els.menuList.innerHTML = visible
          .map(function (item) {
            return (
              '<div class="demo-menu-item' +
              (item.available ? '' : ' is-unavailable') +
              '">' +
              '<div class="demo-menu-info">' +
              '<span class="demo-menu-name">' +
              escapeHtml(item.name) +
              '</span>' +
              '<span class="demo-menu-meta">' +
              escapeHtml(item.category) +
              ' · ' +
              formatSoles(item.price) +
              (item.available ? '' : ' · <strong>Agotado</strong>') +
              '</span>' +
              '</div>' +
              '<button type="button" class="demo-add-btn" data-add-item="' +
              escapeHtml(item.id) +
              '"' +
              (item.available ? '' : ' disabled') +
              ' aria-label="Añadir ' +
              escapeHtml(item.name) +
              '">' +
              (item.available ? '+ Añadir' : 'Sin stock') +
              '</button>' +
              '</div>'
            );
          })
          .join('');
      }
    }

    function renderDraft() {
      var tableId = state.selectedTableId;
      var table = getTable(tableId);
      var draft = state.drafts[tableId] || [];
      var draftQty = draft.reduce(function (s, d) {
        return s + d.qty;
      }, 0);

      if (els.selectedTableBadge && table) {
        els.selectedTableBadge.textContent = table.label + ' · ' + table.zone;
      }
      if (els.draftCount) {
        els.draftCount.textContent = String(draftQty);
      }
      if (els.tableSummaryTotal) {
        var consumed = getTableConsumedTotal(tableId);
        var pendingSend = getDraftTotal(tableId);
        els.tableSummaryTotal.textContent = formatSoles(consumed + pendingSend);
      }
      if (els.sendComandaBtn) {
        els.sendComandaBtn.disabled = draft.length === 0;
      }

      if (!els.draftList) return;
      if (draft.length === 0) {
        var activeComandas = getTableComandas(tableId);
        els.draftList.innerHTML =
          '<p class="demo-empty-note">' +
          (activeComandas.length > 0
            ? 'Esta mesa ya tiene ' +
              activeComandas.length +
              ' comanda(s) en curso. Puedes añadir más platos desde la carta.'
            : 'Selecciona platos de la carta para armar la comanda de ' + escapeHtml(table.label) + '.') +
          '</p>';
        return;
      }

      els.draftList.innerHTML = draft
        .map(function (entry, idx) {
          var item = getMenuItem(entry.menuId);
          if (!item) return '';
          return (
            '<div class="demo-draft-row">' +
            '<div class="demo-draft-head">' +
            '<span class="demo-draft-name">' +
            escapeHtml(item.name) +
            '</span>' +
            '<span class="demo-draft-price">' +
            formatSoles(item.price * entry.qty) +
            '</span>' +
            '</div>' +
            '<div class="demo-draft-controls">' +
            '<div class="demo-qty-group">' +
            '<button type="button" class="demo-qty-btn" data-qty-delta="-1" data-draft-idx="' +
            idx +
            '" aria-label="Quitar uno de ' +
            escapeHtml(item.name) +
            '">−</button>' +
            '<span class="demo-qty-val">' +
            entry.qty +
            '</span>' +
            '<button type="button" class="demo-qty-btn" data-qty-delta="1" data-draft-idx="' +
            idx +
            '" aria-label="Añadir uno más de ' +
            escapeHtml(item.name) +
            '">+</button>' +
            '</div>' +
            '<input type="text" class="demo-note-input" data-note-idx="' +
            idx +
            '" value="' +
            escapeHtml(entry.note) +
            '" placeholder="Nota cocina (ej. sin ají)" aria-label="Nota para cocina de ' +
            escapeHtml(item.name) +
            '" />' +
            '</div>' +
            '</div>'
          );
        })
        .join('');
    }

    function renderKitchen() {
      var pendingCount = 0;
      state.comandas.forEach(function (c) {
        c.items.forEach(function (it) {
          if (it.status === 'pending') pendingCount += it.qty;
        });
      });

      if (els.kdsPendingCount) {
        els.kdsPendingCount.textContent = pendingCount + ' por preparar';
      }

      if (els.kdsQueue) {
        if (state.comandas.length === 0) {
          els.kdsQueue.innerHTML =
            '<p class="demo-empty-note">Sin comandas pendientes. Envía un pedido desde Atención para verlo aparecer aquí.</p>';
        } else {
          // Mostrar primero comandas con platos pendientes
          var ordered = state.comandas.slice().sort(function (a, b) {
            var aPending = a.items.some(function (i) {
              return i.status === 'pending';
            });
            var bPending = b.items.some(function (i) {
              return i.status === 'pending';
            });
            if (aPending !== bPending) return aPending ? -1 : 1;
            return b.id - a.id;
          });

          els.kdsQueue.innerHTML = ordered
            .map(function (c) {
              var table = getTable(c.tableId);
              var allReady = c.items.every(function (i) {
                return i.status === 'ready';
              });
              return (
                '<article class="demo-kds-card' +
                (allReady ? ' is-all-ready' : '') +
                '">' +
                '<header class="demo-kds-head">' +
                '<div>' +
                '<span class="demo-kds-code">Comanda #' +
                c.id +
                '</span>' +
                '<strong class="demo-kds-table">' +
                escapeHtml(table ? table.label : c.tableId) +
                '</strong>' +
                '</div>' +
                '<span class="demo-kds-time">' +
                escapeHtml(c.sentAt) +
                '</span>' +
                '</header>' +
                '<ul class="demo-kds-items">' +
                c.items
                  .map(function (it) {
                    var menu = getMenuItem(it.menuId);
                    var isReady = it.status === 'ready';
                    return (
                      '<li class="demo-kds-item' +
                      (isReady ? ' is-ready' : '') +
                      '">' +
                      '<button type="button" class="demo-kds-toggle" data-toggle-dish="' +
                      escapeHtml(it.uid) +
                      '" data-comanda-id="' +
                      c.id +
                      '" aria-pressed="' +
                      (isReady ? 'true' : 'false') +
                      '">' +
                      '<span class="demo-kds-check" aria-hidden="true">' +
                      (isReady ? '✓' : '') +
                      '</span>' +
                      '<span class="demo-kds-dish">' +
                      '<strong>' +
                      it.qty +
                      '×</strong> ' +
                      escapeHtml(menu ? menu.name : it.menuId) +
                      (it.note ? ' <em class="demo-kds-note">(' + escapeHtml(it.note) + ')</em>' : '') +
                      '</span>' +
                      '<span class="demo-kds-pill">' +
                      (isReady ? 'Listo' : 'Preparando') +
                      '</span>' +
                      '</button>' +
                      '</li>'
                    );
                  })
                  .join('') +
                '</ul>' +
                '<footer class="demo-kds-foot">' +
                (allReady
                  ? '<span class="demo-ready-label">Lista para pase a salón</span>'
                  : '<button type="button" class="demo-kds-all-btn" data-mark-all-ready="' +
                    c.id +
                    '">Marcar todo listo</button>') +
                '</footer>' +
                '</article>'
              );
            })
            .join('');
        }
      }

      if (els.kdsAvailability) {
        els.kdsAvailability.innerHTML = state.menu
          .slice(0, 5)
          .map(function (item) {
            return (
              '<button type="button" class="demo-stock-chip' +
              (item.available ? '' : ' is-out') +
              '" data-toggle-stock="' +
              escapeHtml(item.id) +
              '" aria-pressed="' +
              (item.available ? 'true' : 'false') +
              '">' +
              '<span>' +
              escapeHtml(item.name.split(' ')[0] + ' ' + (item.name.split(' ')[1] || '')) +
              '</span>' +
              '<strong>' +
              (item.available ? 'Disponible' : 'Agotado') +
              '</strong>' +
              '</button>'
            );
          })
          .join('');
      }
    }

    function renderCashier() {
      var activeTables = state.tables.filter(function (t) {
        return getTableConsumedTotal(t.id) > 0;
      });
      var targetId = getCashierTargetTableId();

      if (els.cashierTableSelect) {
        if (activeTables.length === 0) {
          els.cashierTableSelect.innerHTML =
            '<span class="demo-empty-note">No hay mesas con consumo pendiente de cobro.</span>';
        } else {
          els.cashierTableSelect.innerHTML = activeTables
            .map(function (t) {
              var selected = t.id === targetId;
              var status = getTableStatus(t.id);
              return (
                '<button type="button" class="demo-cashier-pill' +
                (selected ? ' is-selected' : '') +
                '" data-cashier-table="' +
                escapeHtml(t.id) +
                '" aria-pressed="' +
                (selected ? 'true' : 'false') +
                '">' +
                '<span>' +
                escapeHtml(t.label) +
                '</span>' +
                '<strong>' +
                formatSoles(getTableConsumedTotal(t.id)) +
                '</strong>' +
                (status === 'preparing' ? ' <small>(en cocina)</small>' : '') +
                '</button>'
              );
            })
            .join('');
        }
      }

      var total = getTableConsumedTotal(targetId);
      if (els.cashierTotal) {
        els.cashierTotal.textContent = formatSoles(total);
      }

      if (els.cashierBreakdown) {
        var comandas = getTableComandas(targetId);
        if (comandas.length === 0) {
          els.cashierBreakdown.innerHTML =
            '<p class="demo-empty-note">Selecciona una mesa con comanda enviada para cobrar o revisa el último ticket emitido abajo.</p>';
        } else {
          var lines = [];
          comandas.forEach(function (c) {
            c.items.forEach(function (it) {
              var menu = getMenuItem(it.menuId);
              if (!menu) return;
              lines.push(
                '<div class="demo-bill-line">' +
                  '<span>' +
                  it.qty +
                  '× ' +
                  escapeHtml(menu.name) +
                  '</span>' +
                  '<span>' +
                  formatSoles(menu.price * it.qty) +
                  '</span>' +
                  '</div>'
              );
            });
          });
          els.cashierBreakdown.innerHTML = lines.join('');
        }
      }

      var paymentLines = total > 0 ? ensurePaymentLines(targetId) : [];
      if (els.cashierPayments) {
        if (paymentLines.length === 0) {
          els.cashierPayments.innerHTML = '';
        } else {
          els.cashierPayments.innerHTML = paymentLines
            .map(function (line, idx) {
              var optionsHtml = PAYMENT_METHODS.map(function (m) {
                return (
                  '<option value="' +
                  escapeHtml(m) +
                  '"' +
                  (line.method === m ? ' selected' : '') +
                  '>' +
                  escapeHtml(m) +
                  '</option>'
                );
              }).join('');
              return (
                '<div class="demo-pay-row">' +
                '<select class="demo-pay-select" data-pay-method="' +
                idx +
                '" aria-label="Método de pago ' +
                (idx + 1) +
                '">' +
                optionsHtml +
                '</select>' +
                '<label class="demo-pay-amount-wrap">' +
                '<span aria-hidden="true">S/</span>' +
                '<input type="number" min="0" step="0.50" class="demo-pay-input" data-pay-amount="' +
                idx +
                '" value="' +
                Number(line.amount).toFixed(2) +
                '" aria-label="Monto en soles para método ' +
                (idx + 1) +
                '" />' +
                '</label>' +
                (paymentLines.length > 1
                  ? '<button type="button" class="demo-pay-remove" data-remove-pay="' +
                    idx +
                    '" aria-label="Quitar método de pago">×</button>'
                  : '') +
                '</div>'
              );
            })
            .join('');
        }
      }

      var paid = paymentLines.reduce(function (s, l) {
        return s + (Number(l.amount) || 0);
      }, 0);

      if (els.cashierPaid) els.cashierPaid.textContent = formatSoles(paid);
      if (els.cashierBalance) {
        if (total === 0) {
          els.cashierBalance.textContent = 'S/ 0.00';
        } else if (paid >= total) {
          els.cashierBalance.textContent = 'Vuelto: ' + formatSoles(paid - total);
        } else {
          els.cashierBalance.textContent = 'Falta: ' + formatSoles(total - paid);
        }
      }
      if (els.addPaymentBtn) els.addPaymentBtn.disabled = total <= 0 || paymentLines.length >= 3;
      if (els.settleBtn) els.settleBtn.disabled = total <= 0 || paid + 0.001 < total;

      renderTicket();
      renderMovements();
    }

    function renderTicket() {
      if (!els.ticketBox) return;
      var ticket = state.lastTicket;
      if (!ticket) {
        els.ticketBox.innerHTML =
          '<p class="demo-ticket-placeholder">Al registrar un cobro simulado verás aquí el ticket interno listo para impresora térmica (navegador o RawBT).</p>';
        return;
      }

      els.ticketBox.innerHTML =
        '<div class="demo-ticket-paper" role="region" aria-label="Vista previa de ticket interno">' +
        '<div class="demo-ticket-header">' +
        '<strong>MESORA · TICKET INTERNO</strong>' +
        '<span>' +
        escapeHtml(ticket.ticketNo) +
        ' · ' +
        escapeHtml(ticket.tableLabel) +
        ' · ' +
        escapeHtml(ticket.time) +
        '</span>' +
        '</div>' +
        '<div class="demo-ticket-rows">' +
        ticket.itemsSnapshot
          .map(function (it) {
            return (
              '<div><span>' +
              it.qty +
              '× ' +
              escapeHtml(it.name) +
              '</span><span>' +
              formatSoles(it.subtotal) +
              '</span></div>'
            );
          })
          .join('') +
        '</div>' +
        '<div class="demo-ticket-total">' +
        '<span>TOTAL COBRADO</span>' +
        '<strong>' +
        formatSoles(ticket.total) +
        '</strong>' +
        '</div>' +
        '<div class="demo-ticket-methods">' +
        ticket.methods
          .map(function (m) {
            return escapeHtml(m.method) + ': ' + formatSoles(m.amount);
          })
          .join(' · ') +
        '</div>' +
        '<p class="demo-ticket-disclaimer">Documento interno de control. La boleta o factura electrónica depende de la configuración fiscal del restaurante.</p>' +
        '</div>';
    }

    function renderMovements() {
      var shiftTotal = state.shiftMovements.reduce(function (s, m) {
        return s + m.total;
      }, 0);
      if (els.shiftTotalEl) {
        els.shiftTotalEl.textContent = formatSoles(shiftTotal);
      }
      if (!els.movementsList) return;
      els.movementsList.innerHTML = state.shiftMovements
        .slice(0, 4)
        .map(function (m) {
          return (
            '<li class="demo-movement-row">' +
            '<div>' +
            '<strong>' +
            escapeHtml(m.ticketNo) +
            ' · ' +
            escapeHtml(m.tableLabel) +
            '</strong>' +
            '<span>' +
            escapeHtml(m.time) +
            ' · ' +
            m.methods
              .map(function (x) {
                return escapeHtml(x.method);
              })
              .join(' + ') +
            '</span>' +
            '</div>' +
            '<div class="demo-movement-right">' +
            '<span>' +
            formatSoles(m.total) +
            '</span>' +
            '<button type="button" class="demo-reprint-btn" data-reprint="' +
            escapeHtml(m.ticketNo) +
            '">Reimprimir</button>' +
            '</div>' +
            '</li>'
          );
        })
        .join('');
    }

    function render() {
      renderTables();
      renderCategoriesAndMenu();
      renderDraft();
      renderKitchen();
      renderCashier();
    }

    // Delegación de eventos dentro del contenedor de la demo
    rootEl.addEventListener('click', function (e) {
      var target = e.target.closest('button');
      if (!target) return;

      if (!target.hasAttribute('data-demo-guided') && isGuidedRunning) {
        stopGuidedTour();
      }

      if (target.hasAttribute('data-station-tab')) {
        setStation(target.getAttribute('data-station-tab'));
        return;
      }

      if (target.hasAttribute('data-select-table')) {
        state.selectedTableId = target.getAttribute('data-select-table');
        render();
        return;
      }

      if (target.hasAttribute('data-select-cat')) {
        state.activeCategory = target.getAttribute('data-select-cat');
        renderCategoriesAndMenu();
        return;
      }

      if (target.hasAttribute('data-add-item')) {
        addToDraft(target.getAttribute('data-add-item'));
        return;
      }

      if (target.hasAttribute('data-qty-delta')) {
        var idx = Number(target.getAttribute('data-draft-idx'));
        var delta = Number(target.getAttribute('data-qty-delta'));
        updateDraftQty(idx, delta);
        return;
      }

      if (target.hasAttribute('data-demo-send')) {
        sendComanda();
        return;
      }

      if (target.hasAttribute('data-toggle-dish')) {
        var uid = target.getAttribute('data-toggle-dish');
        var cId = Number(target.getAttribute('data-comanda-id'));
        toggleDishReady(cId, uid);
        return;
      }

      if (target.hasAttribute('data-mark-all-ready')) {
        markComandaAllReady(Number(target.getAttribute('data-mark-all-ready')));
        return;
      }

      if (target.hasAttribute('data-toggle-stock')) {
        toggleMenuAvailability(target.getAttribute('data-toggle-stock'));
        return;
      }

      if (target.hasAttribute('data-cashier-table')) {
        state.selectedTableId = target.getAttribute('data-cashier-table');
        render();
        return;
      }

      if (target.hasAttribute('data-demo-add-payment')) {
        addPaymentLine();
        return;
      }

      if (target.hasAttribute('data-remove-pay')) {
        removePaymentLine(getCashierTargetTableId(), Number(target.getAttribute('data-remove-pay')));
        return;
      }

      if (target.hasAttribute('data-demo-settle')) {
        settleTablePayment();
        return;
      }

      if (target.hasAttribute('data-reprint')) {
        reprintMovement(target.getAttribute('data-reprint'));
        return;
      }

      if (target.hasAttribute('data-demo-reset')) {
        resetDemo();
        return;
      }

      if (target.hasAttribute('data-demo-guided')) {
        runGuidedTour();
      }
    });

    rootEl.addEventListener('input', function (e) {
      var target = e.target;
      if (target.hasAttribute('data-note-idx')) {
        updateDraftNote(Number(target.getAttribute('data-note-idx')), target.value);
        return;
      }
      if (target.hasAttribute('data-pay-amount')) {
        var idx = Number(target.getAttribute('data-pay-amount'));
        var tableId = getCashierTargetTableId();
        var lines = ensurePaymentLines(tableId);
        if (lines[idx]) {
          lines[idx].amount = Math.max(0, Number(target.value) || 0);
          var total = getTableConsumedTotal(tableId);
          var paid = lines.reduce(function (s, l) {
            return s + (Number(l.amount) || 0);
          }, 0);
          if (els.cashierPaid) els.cashierPaid.textContent = formatSoles(paid);
          if (els.cashierBalance) {
            els.cashierBalance.textContent =
              paid >= total
                ? 'Vuelto: ' + formatSoles(paid - total)
                : 'Falta: ' + formatSoles(total - paid);
          }
          if (els.settleBtn) {
            els.settleBtn.disabled = total <= 0 || paid + 0.001 < total;
          }
        }
      }
    });

    rootEl.addEventListener('change', function (e) {
      var target = e.target;
      if (target.hasAttribute('data-pay-method')) {
        var idx = Number(target.getAttribute('data-pay-method'));
        var tableId = getCashierTargetTableId();
        var lines = ensurePaymentLines(tableId);
        if (lines[idx]) {
          lines[idx].method = target.value;
        }
      }
    });

    render();

    return {
      reset: resetDemo,
      runGuidedTour: runGuidedTour,
      getState: function () {
        return JSON.parse(JSON.stringify(state));
      }
    };
  }

  global.MesoraDemo = {
    init: initMesoraDemo
  };
})(window);
