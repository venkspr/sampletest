// app.js — Job board application logic

(function () {
  'use strict';

  var sortCol = 'fit';
  var sortAsc = false;
  var currentPage = 1;
  var PER_PAGE = 20;

  var searchInput  = document.getElementById('srch');
  var clearBtn     = document.getElementById('clearSearch');
  var fitFilter    = document.getElementById('fitF');
  var wrkFilter    = document.getElementById('wrkF');
  var domFilter    = document.getElementById('domF');
  var resetBtn     = document.getElementById('resetFilters');
  var tbody        = document.getElementById('tBody');
  var pgCtrl       = document.getElementById('pgCtrl');
  var resultsCount = document.getElementById('resultsCount');
  var sTotalLive   = document.getElementById('sTotalLive');
  var sHighLive    = document.getElementById('sHighLive');
  var sRemoteLive  = document.getElementById('sRemoteLive');
  var liveDate     = document.getElementById('liveDate');

  var DOMAIN_CLASS = { Health:'badge--health', eCommerce:'badge--ecom', SaaS:'badge--saas', Fintech:'badge--fintech', Tech:'badge--tech', Media:'badge--media' };
  var WORK_CLASS   = { Remote:'badge--remote', Hybrid:'badge--hybrid', Onsite:'badge--onsite' };

  function dots(n) {
    var html = '<span class="dots-row" aria-label="' + n + ' out of 5">';
    for (var i = 0; i < 5; i++) html += '<span class="dot ' + (i < n ? 'dot--filled' : 'dot--empty') + '"></span>';
    return html + '</span>';
  }

  function esc(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function getFiltered() {
    var q   = searchInput.value.toLowerCase().trim();
    var fit = fitFilter.value;
    var wrk = wrkFilter.value;
    var dom = domFilter.value;
    return JOBS.filter(function(j) {
      if (q) {
        var hay = (j.company+' '+j.role+' '+j.domain+' '+j.work+' '+(j.description||'')+' '+(j.reqId||'')).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (fit && j.fit !== parseInt(fit,10)) return false;
      if (wrk && j.work !== wrk) return false;
      if (dom && j.domain !== dom) return false;
      return true;
    });
  }

  function getSorted(arr) {
    return arr.slice().sort(function(a,b) {
      var av = a[sortCol], bv = b[sortCol];
      if (typeof av === 'string') { av = av.toLowerCase(); bv = bv.toLowerCase(); }
      if (av < bv) return sortAsc ? -1 : 1;
      if (av > bv) return sortAsc ?  1 : -1;
      return 0;
    });
  }

  function renderRows(slice) {
    if (!slice.length) {
      tbody.innerHTML = '<tr><td colspan="10" class="no-results">No jobs match your filters. Try broadening your search.</td></tr>';
      return;
    }
    tbody.innerHTML = slice.map(function(j) {
      var dc = DOMAIN_CLASS[j.domain]||'badge--saas';
      var wc = WORK_CLASS[j.work]||'badge--hybrid';
      var nb = j.isNew ? '<span class="badge badge--new">NEW</span> ' : '';
      var desc = j.description ? esc(j.description) : '—';
      var reqId = j.reqId && j.reqId !== '—' ? '<a href="'+esc(j.url)+'" target="_blank" rel="noopener" class="req-link">'+esc(j.reqId)+'</a>' : '<span class="muted">—</span>';
      return [
        '<tr>',
          '<td class="td-fit">'+dots(j.fit)+'<span class="fit-label">'+j.fit+'/5</span></td>',
          '<td class="td-company">'+nb+'<span class="company-name">'+esc(j.company)+'</span></td>',
          '<td class="td-role"><a href="'+esc(j.url)+'" target="_blank" rel="noopener noreferrer">'+esc(j.role)+'</a></td>',
          '<td class="td-reqid">'+reqId+'</td>',
          '<td class="td-desc"><span class="desc-text">'+desc+'</span></td>',
          '<td><span class="badge '+dc+'">'+esc(j.domain)+'</span></td>',
          '<td><span class="badge '+wc+'">'+esc(j.work)+'</span></td>',
          '<td class="td-salary">'+esc(j.salLabel)+'</td>',
          '<td class="td-posted">'+esc(j.posted)+'</td>',
          '<td class="td-apply"><a href="'+esc(j.url)+'" target="_blank" rel="noopener noreferrer" class="apply-btn" aria-label="Apply to '+esc(j.role)+' at '+esc(j.company)+'">Apply <svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2 10L10 2M10 2H4M10 2V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></a></td>',
        '</tr>'
      ].join('');
    }).join('');
  }

  function renderPagination(total) {
    var totalPages = Math.ceil(total / PER_PAGE);
    if (totalPages <= 1) { pgCtrl.innerHTML = ''; return; }
    var start = (currentPage-1)*PER_PAGE+1, end = Math.min(currentPage*PER_PAGE, total);
    var html = '<span class="pg-info">'+start+'–'+end+' of '+total+'</span>';
    html += '<button class="pg-btn" onclick="goPage('+(currentPage-1)+')" '+(currentPage===1?'disabled':'')+'>‹</button>';
    var max=7, sp=Math.max(1,currentPage-Math.floor(max/2)), ep=Math.min(totalPages,sp+max-1);
    if (ep-sp<max-1) sp=Math.max(1,ep-max+1);
    if (sp>1) { html+='<button class="pg-btn" onclick="goPage(1)">1</button>'; if(sp>2) html+='<span class="pg-ellipsis">…</span>'; }
    for (var i=sp;i<=ep;i++) html+='<button class="pg-btn'+(i===currentPage?' pg-btn--active':'')+'" onclick="goPage('+i+')" '+(i===currentPage?'aria-current="page"':'')+'>'+i+'</button>';
    if (ep<totalPages) { if(ep<totalPages-1) html+='<span class="pg-ellipsis">…</span>'; html+='<button class="pg-btn" onclick="goPage('+totalPages+')">'+totalPages+'</button>'; }
    html += '<button class="pg-btn" onclick="goPage('+(currentPage+1)+')" '+(currentPage===totalPages?'disabled':'')+'>›</button>';
    pgCtrl.innerHTML = html;
  }

  function updateSortHeaders() {
    document.querySelectorAll('th.sortable').forEach(function(th) {
      th.classList.remove('active-sort','asc','desc');
      th.removeAttribute('aria-sort');
      if (th.dataset.col === sortCol) {
        th.classList.add('active-sort', sortAsc?'asc':'desc');
        th.setAttribute('aria-sort', sortAsc?'ascending':'descending');
      }
    });
  }

  function render() {
    var filtered = getFiltered(), sorted = getSorted(filtered), total = sorted.length;
    var totalPages = Math.ceil(total/PER_PAGE);
    if (currentPage > totalPages) currentPage = Math.max(1,totalPages);
    var slice = sorted.slice((currentPage-1)*PER_PAGE, currentPage*PER_PAGE);
    sTotalLive.textContent  = total;
    sHighLive.textContent   = filtered.filter(function(j){return j.fit===5;}).length;
    sRemoteLive.textContent = filtered.filter(function(j){return j.work==='Remote';}).length;
    resultsCount.textContent = 'Showing '+total+' job'+(total!==1?'s':'');
    renderRows(slice);
    renderPagination(total);
    updateSortHeaders();
  }

  window.goPage = function(n) {
    currentPage = n; render();
    document.querySelector('.table-wrap').scrollIntoView({behavior:'smooth',block:'start'});
  };

  document.querySelectorAll('th.sortable').forEach(function(th) {
    th.addEventListener('click', function() {
      var col = th.dataset.col;
      if (sortCol===col) sortAsc=!sortAsc; else { sortCol=col; sortAsc=(col!=='fit'&&col!=='salLow'); }
      currentPage=1; render();
    });
    th.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){e.preventDefault();th.click();} });
  });

  [fitFilter,wrkFilter,domFilter].forEach(function(el){ el.addEventListener('change',function(){currentPage=1;render();}); });

  searchInput.addEventListener('input', function() {
    currentPage=1;
    clearBtn.style.display = this.value ? 'block' : 'none';
    render();
  });

  clearBtn.addEventListener('click', function() {
    searchInput.value=''; clearBtn.style.display='none'; currentPage=1; render();
  });

  resetBtn.addEventListener('click', function() {
    searchInput.value=''; fitFilter.value=''; wrkFilter.value=''; domFilter.value='';
    clearBtn.style.display='none'; sortCol='fit'; sortAsc=false; currentPage=1; render();
  });

  if (liveDate) liveDate.textContent = new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});

  render();
})();
