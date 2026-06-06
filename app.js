// app.js — Job board application logic

(function () {
  'use strict';

  // ── State ──────────────────────────────────────────────────────────────────
  let sortCol = 'fit';
  let sortAsc = false;
  let currentPage = 1;
  const PER_PAGE = 20;

  // ── DOM refs ───────────────────────────────────────────────────────────────
  const searchInput  = document.getElementById('srch');
  const clearBtn     = document.getElementById('clearSearch');
  const fitFilter    = document.getElementById('fitF');
  const wrkFilter    = document.getElementById('wrkF');
  const domFilter    = document.getElementById('domF');
  const resetBtn     = document.getElementById('resetFilters');
  const tbody        = document.getElementById('tBody');
  const pgCtrl       = document.getElementById('pgCtrl');
  const resultsCount = document.getElementById('resultsCount');
  const sTotalLive   = document.getElementById('sTotalLive');
  const sHighLive    = document.getElementById('sHighLive');
  const sRemoteLive  = document.getElementById('sRemoteLive');
  const liveDate     = document.getElementById('liveDate');

  // ── Badge config ───────────────────────────────────────────────────────────
  const DOMAIN_CLASS = {
    Health:    'badge--health',
    eCommerce: 'badge--ecom',
    SaaS:      'badge--saas',
    Fintech:   'badge--fintech',
    Tech:      'badge--tech',
    Media:     'badge--media',
  };
  const WORK_CLASS = {
    Remote: 'badge--remote',
    Hybrid: 'badge--hybrid',
    Onsite: 'badge--onsite',
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  function dots(n) {
    let html = '<span class="dots-row" aria-label="' + n + ' out of 5">';
    for (let i = 0; i < 5; i++) {
      html += '<span class="dot ' + (i < n ? 'dot--filled' : 'dot--empty') + '"></span>';
    }
    return html + '</span>';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ── Filter ─────────────────────────────────────────────────────────────────
  function getFiltered() {
    const q   = searchInput.value.toLowerCase().trim();
    const fit = fitFilter.value;
    const wrk = wrkFilter.value;
    const dom = domFilter.value;

    return JOBS.filter(function (j) {
      if (q) {
        const haystack = (j.company + ' ' + j.role + ' ' + j.domain + ' ' + j.work).toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (fit && j.fit !== parseInt(fit, 10)) return false;
      if (wrk && j.work !== wrk)              return false;
      if (dom && j.domain !== dom)            return false;
      return true;
    });
  }

  // ── Sort ───────────────────────────────────────────────────────────────────
  function getSorted(arr) {
    return arr.slice().sort(function (a, b) {
      let av = a[sortCol];
      let bv = b[sortCol];
      if (typeof av === 'string') { av = av.toLowerCase(); bv = bv.toLowerCase(); }
      if (av < bv) return sortAsc ? -1 :  1;
      if (av > bv) return sortAsc ?  1 : -1;
      return 0;
    });
  }

  // ── Render table rows ──────────────────────────────────────────────────────
  function renderRows(slice) {
    if (slice.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="no-results">No jobs match your filters. Try broadening your search.</td></tr>';
      return;
    }

    tbody.innerHTML = slice.map(function (j) {
      const domClass = DOMAIN_CLASS[j.domain] || 'badge--saas';
      const wrkClass = WORK_CLASS[j.work]     || 'badge--hybrid';
      const newBadge = j.isNew
        ? '<span class="badge badge--new" aria-label="New listing">NEW</span> '
        : '';

      return [
        '<tr>',
          '<td class="td-fit">',
            dots(j.fit),
            '<span class="fit-label">' + j.fit + '/5</span>',
          '</td>',
          '<td class="td-company">',
            newBadge,
            '<span class="company-name">' + escapeHtml(j.company) + '</span>',
          '</td>',
          '<td class="td-role">',
            '<a href="' + escapeHtml(j.url) + '" target="_blank" rel="noopener noreferrer">',
              escapeHtml(j.role),
            '</a>',
          '</td>',
          '<td><span class="badge ' + domClass + '">' + escapeHtml(j.domain) + '</span></td>',
          '<td><span class="badge ' + wrkClass + '">' + escapeHtml(j.work) + '</span></td>',
          '<td class="td-salary">' + escapeHtml(j.salLabel) + '</td>',
          '<td class="td-posted">' + escapeHtml(j.posted) + '</td>',
          '<td class="td-apply">',
            '<a href="' + escapeHtml(j.url) + '" target="_blank" rel="noopener noreferrer" class="apply-btn" aria-label="Apply to ' + escapeHtml(j.role) + ' at ' + escapeHtml(j.company) + '">',
              'Apply',
              '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2 10L10 2M10 2H4M10 2V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
            '</a>',
          '</td>',
        '</tr>',
      ].join('');
    }).join('');
  }

  // ── Render pagination ──────────────────────────────────────────────────────
  function renderPagination(total) {
    const totalPages = Math.ceil(total / PER_PAGE);
    if (totalPages <= 1) { pgCtrl.innerHTML = ''; return; }

    const start = (currentPage - 1) * PER_PAGE + 1;
    const end   = Math.min(currentPage * PER_PAGE, total);

    let html = '<span class="pg-info">' + start + '–' + end + ' of ' + total + '</span>';
    html += '<button class="pg-btn" onclick="goPage(' + (currentPage - 1) + ')" ' + (currentPage === 1 ? 'disabled' : '') + ' aria-label="Previous page">‹</button>';

    const maxVisible = 7;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage   = Math.min(totalPages, startPage + maxVisible - 1);
    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    if (startPage > 1) {
      html += '<button class="pg-btn" onclick="goPage(1)" aria-label="Page 1">1</button>';
      if (startPage > 2) html += '<span class="pg-ellipsis">…</span>';
    }

    for (let i = startPage; i <= endPage; i++) {
      html += '<button class="pg-btn' + (i === currentPage ? ' pg-btn--active' : '') + '" onclick="goPage(' + i + ')" aria-label="Page ' + i + '" ' + (i === currentPage ? 'aria-current="page"' : '') + '>' + i + '</button>';
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) html += '<span class="pg-ellipsis">…</span>';
      html += '<button class="pg-btn" onclick="goPage(' + totalPages + ')" aria-label="Page ' + totalPages + '">' + totalPages + '</button>';
    }

    html += '<button class="pg-btn" onclick="goPage(' + (currentPage + 1) + ')" ' + (currentPage === totalPages ? 'disabled' : '') + ' aria-label="Next page">›</button>';
    pgCtrl.innerHTML = html;
  }

  // ── Update sort header indicators ─────────────────────────────────────────
  function updateSortHeaders() {
    document.querySelectorAll('th.sortable').forEach(function (th) {
      th.classList.remove('active-sort', 'asc', 'desc');
      th.removeAttribute('aria-sort');
      if (th.dataset.col === sortCol) {
        th.classList.add('active-sort', sortAsc ? 'asc' : 'desc');
        th.setAttribute('aria-sort', sortAsc ? 'ascending' : 'descending');
      }
    });
  }

  // ── Main render ────────────────────────────────────────────────────────────
  function render() {
    const filtered = getFiltered();
    const sorted   = getSorted(filtered);
    const total    = sorted.length;
    const totalPages = Math.ceil(total / PER_PAGE);

    if (currentPage > totalPages) currentPage = Math.max(1, totalPages);

    const slice = sorted.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

    // Update stat cards
    sTotalLive.textContent = total;
    sHighLive.textContent  = filtered.filter(function (j) { return j.fit === 5; }).length;
    sRemoteLive.textContent = filtered.filter(function (j) { return j.work === 'Remote'; }).length;

    // Results label
    resultsCount.textContent = 'Showing ' + total + ' job' + (total !== 1 ? 's' : '');

    renderRows(slice);
    renderPagination(total);
    updateSortHeaders();
  }

  // ── Public goPage (called from pagination HTML) ────────────────────────────
  window.goPage = function (n) {
    currentPage = n;
    render();
    document.querySelector('.table-wrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ── Sort on header click ───────────────────────────────────────────────────
  document.querySelectorAll('th.sortable').forEach(function (th) {
    th.addEventListener('click', function () {
      const col = th.dataset.col;
      if (sortCol === col) {
        sortAsc = !sortAsc;
      } else {
        sortCol = col;
        sortAsc = col !== 'fit' && col !== 'salLow'; // salary/fit default descending
      }
      currentPage = 1;
      render();
    });
    th.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); th.click(); }
    });
  });

  // ── Filter listeners ───────────────────────────────────────────────────────
  [fitFilter, wrkFilter, domFilter].forEach(function (el) {
    el.addEventListener('change', function () { currentPage = 1; render(); });
  });

  searchInput.addEventListener('input', function () {
    currentPage = 1;
    clearBtn.style.display = this.value ? 'block' : 'none';
    render();
  });

  clearBtn.addEventListener('click', function () {
    searchInput.value = '';
    clearBtn.style.display = 'none';
    currentPage = 1;
    render();
  });

  resetBtn.addEventListener('click', function () {
    searchInput.value = '';
    fitFilter.value   = '';
    wrkFilter.value   = '';
    domFilter.value   = '';
    clearBtn.style.display = 'none';
    sortCol = 'fit';
    sortAsc = false;
    currentPage = 1;
    render();
  });

  // ── Live date ──────────────────────────────────────────────────────────────
  if (liveDate) {
    liveDate.textContent = new Date().toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric'
    });
  }

  // ── Init ───────────────────────────────────────────────────────────────────
  render();

})();
