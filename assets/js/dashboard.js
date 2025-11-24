// assets/js/dashboard.js - minimal dashboard data & UI wiring
(function(){
  const LS_KEY = 'tm_state_v1';
  const USER_KEY = 'tm_user';

  function qs(sel){ return document.querySelector(sel); }

  function defaultState(){ return { tasks: [], expenses: 0, notes: 0 }; }

  function loadState(){ try{ const raw = localStorage.getItem(LS_KEY); return raw ? JSON.parse(raw) : defaultState(); }catch(e){ return defaultState(); } }
  function saveState(s){ localStorage.setItem(LS_KEY, JSON.stringify(s)); }

  function formatMoney(n){ return '$' + Number(n).toFixed(2); }

  function render(){
    const state = loadState();
    const activeCount = state.tasks.filter(t=>!t.completed).length;
    const completedCount = state.tasks.filter(t=>t.completed).length;
    const total = activeCount + completedCount;
    const rate = total === 0 ? 0 : Math.round((completedCount/total)*100);

    qs('#active-tasks').textContent = activeCount;
    qs('#completed-count').textContent = `${completedCount} completed`;
    qs('#total-expenses').textContent = formatMoney(state.expenses);
    qs('#total-notes').textContent = state.notes;
    qs('#completion-rate').textContent = rate + '%';

    const recent = qs('#recent-list');
    recent.innerHTML = '';
    if(state.tasks.length === 0){ recent.classList.add('empty'); recent.textContent = 'No tasks yet'; }
    else{
      recent.classList.remove('empty');
      state.tasks.slice().reverse().forEach(t=>{
        const div = document.createElement('div'); div.className = 'task-item';
        const left = document.createElement('div'); left.innerHTML = `<div class="title">${escapeHtml(t.title)}</div><div class="meta">${new Date(t.createdAt).toLocaleString()}</div>`;
        const right = document.createElement('div');
        const chk = document.createElement('input'); chk.type='checkbox'; chk.checked = !!t.completed; chk.addEventListener('change', ()=>{ t.completed = chk.checked; saveState(state); render(); });
        const del = document.createElement('button'); del.textContent='✕'; del.style.marginLeft='10px'; del.addEventListener('click', ()=>{ state.tasks = state.tasks.filter(x=>x.id!==t.id); saveState(state); render(); });
        right.appendChild(chk); right.appendChild(del);
        div.appendChild(left); div.appendChild(right);
        recent.appendChild(div);
      });
    }
  }

  function loadUser(){
    try{ const raw = localStorage.getItem(USER_KEY); return raw ? JSON.parse(raw) : null; }catch(e){ return null; }
  }

  function setUserUI(user){
    const nameEl = qs('#user-name');
    const emailEl = qs('#user-email');
    const avatarEl = qs('#user-avatar');
    const greetEl = qs('#greeting-name');
    if(!user){ if(nameEl) nameEl.textContent = 'Guest'; if(emailEl) emailEl.textContent = ''; if(avatarEl) avatarEl.textContent = 'G'; if(greetEl) greetEl.textContent = 'Guest'; return; }
    const name = user.name || (user.email||'').split('@')[0] || 'User';
    if(nameEl) nameEl.textContent = name;
    if(emailEl) emailEl.textContent = (user.email||'');
    if(avatarEl) avatarEl.textContent = (name.charAt(0)||'U').toUpperCase();
    if(greetEl) greetEl.textContent = name;
  }

  function escapeHtml(s){ return String(s).replace(/[&<>"]/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c])); }

  // Quick actions
  qs('#create-task').addEventListener('click', ()=>{
    const title = prompt('Task title');
    if(!title) return;
    const state = loadState();
    state.tasks.push({ id: Date.now(), title: title.trim(), completed: false, createdAt: Date.now() });
    saveState(state); render();
  });

  qs('#track-expense').addEventListener('click', ()=>{
    const val = prompt('Expense amount (e.g., 12.50)');
    if(!val) return;
    const n = parseFloat(val.replace(/[,$]/g,'')); if(isNaN(n)){ alert('Invalid number'); return; }
    const state = loadState(); state.expenses = Number((state.expenses + n).toFixed(2)); saveState(state); render();
  });

  qs('#add-note').addEventListener('click', ()=>{
    const note = prompt('Write a quick note'); if(!note) return; const state = loadState(); state.notes = (state.notes||0)+1; saveState(state); render();
  });

  // Expose for testing
  window._tm = { loadState, saveState, render, loadUser };

  // initial render + user wiring
  document.addEventListener('DOMContentLoaded', function(){
    const user = loadUser();
    // require login: if no user stored, redirect to login page
    if(!user){
      // preserve current location if needed (simple behavior: go to login)
      window.location.href = 'pages/login/index.html';
      return;
    }
    setUserUI(user);
    render();
    const logout = qs('#logout-link');
    if(logout) logout.addEventListener('click', function(ev){ ev.preventDefault(); try{ localStorage.removeItem(USER_KEY); }catch(e){}; window.location.href = 'pages/login/index.html'; });
  });
})();
