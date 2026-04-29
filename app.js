// State
let state = {
  view: 'landing',
  user: null, // { role: 'admin'|'staff', branch: 'all'|'bengali'|'namna', username: '' }
  activeBranch: 'bengali', // 'bengali' or 'namna'
  members: [],
  expenses: []
};

// Seed Data & Init
function initDB() {
  const members = localStorage.getItem('KL_members');
  if (!members) {
    const seedMembers = [
      { id: 'KL26B001', branch: 'bengali', name: 'Ravi Kumar', fatherName: 'Suresh Kumar', dob: '2003-05-12', mobile: '9876543210', gender: 'Male', address: 'MG Road', seatNo: 1, shift: 'morning', startDate: new Date(Date.now() - 10*86400000).toISOString(), feeAmount: 600, status: 'active', payments: [{ date: new Date(Date.now() - 10*86400000).toISOString(), amount: 600, method: 'Cash' }] },
      { id: 'KL26B002', branch: 'bengali', name: 'Priya Sharma', fatherName: 'Anil Sharma', dob: '2002-08-20', mobile: '9876543211', gender: 'Female', address: 'Civil Lines', seatNo: 2, shift: 'fullday', startDate: new Date(Date.now() - 25*86400000).toISOString(), feeAmount: 1000, status: 'active', payments: [{ date: new Date(Date.now() - 25*86400000).toISOString(), amount: 1000, method: 'UPI' }] },
      { id: 'KL26B003', branch: 'bengali', name: 'Amit Verma', fatherName: 'Rajesh Verma', dob: '2001-11-05', mobile: '9876543212', gender: 'Male', address: 'Katora Talab', seatNo: 3, shift: 'evening', startDate: new Date(Date.now() - 32*86400000).toISOString(), feeAmount: 600, status: 'active', payments: [{ date: new Date(Date.now() - 32*86400000).toISOString(), amount: 600, method: 'Cash' }] }, // overdue
      { id: 'KL26N001', branch: 'namna', name: 'Neha Singh', fatherName: 'Vikram Singh', dob: '2004-02-15', mobile: '9876543213', gender: 'Female', address: 'Namnakala', seatNo: 15, shift: 'morning', startDate: new Date(Date.now() - 29*86400000).toISOString(), feeAmount: 600, status: 'active', payments: [{ date: new Date(Date.now() - 29*86400000).toISOString(), amount: 600, method: 'UPI' }] }, // due soon
      { id: 'KL26N002', branch: 'namna', name: 'Rahul Dev', fatherName: 'Mohan Dev', dob: '2000-09-30', mobile: '9876543214', gender: 'Male', address: 'Gandhi Chowk', seatNo: 20, shift: 'fullday', startDate: new Date(Date.now() - 5*86400000).toISOString(), feeAmount: 1000, status: 'active', payments: [{ date: new Date(Date.now() - 5*86400000).toISOString(), amount: 1000, method: 'Cash' }] }
    ];
    localStorage.setItem('KL_members', JSON.stringify(seedMembers));
    localStorage.setItem('KL_counters', JSON.stringify({ bengali: 3, namna: 2 }));
    state.members = seedMembers;
  } else {
    state.members = JSON.parse(members);
  }

  const expenses = localStorage.getItem('KL_expenses');
  if (!expenses) {
    const seedExp = [
      { id: Date.now()+1, branch: 'bengali', date: new Date().toISOString().split('T')[0], category: 'Electricity', amount: 1500, note: 'April bill' },
      { id: Date.now()+2, branch: 'namna', date: new Date().toISOString().split('T')[0], category: 'Water', amount: 300, note: 'RO maintenance' }
    ];
    localStorage.setItem('KL_expenses', JSON.stringify(seedExp));
    state.expenses = seedExp;
  } else {
    state.expenses = JSON.parse(expenses);
  }

  const session = localStorage.getItem('KL_session');
  if (session) {
    state.user = JSON.parse(session);
    state.activeBranch = state.user.branch === 'all' ? 'bengali' : state.user.branch;
    renderAppShell();
    navigate('dashboard');
  } else {
    showPage('page-landing');
  }
}

function saveData() {
  localStorage.setItem('KL_members', JSON.stringify(state.members));
  localStorage.setItem('KL_expenses', JSON.stringify(state.expenses));
}

// Navigation & Shell
function showPage(pageId) {
  document.getElementById('page-landing').classList.add('hidden');
  document.getElementById('page-login').classList.add('hidden');
  document.getElementById('app-shell').classList.add('hidden');
  document.getElementById(pageId).classList.remove('hidden');
}

function doLogin() {
  const u = document.getElementById('inp-user').value.trim();
  const p = document.getElementById('inp-pass').value.trim();
  const err = document.getElementById('login-error');
  
  if (u==='admin' && p==='admin@krishna') {
    state.user = { role: 'admin', branch: 'all', username: 'Administrator' };
  } else if (u==='bengali' && p==='staff@bc') {
    state.user = { role: 'staff', branch: 'bengali', username: 'Bengali Chowk Staff' };
  } else if (u==='namna' && p==='staff@nk') {
    state.user = { role: 'staff', branch: 'namna', username: 'Namnakala Staff' };
  } else {
    err.classList.remove('hidden');
    return;
  }
  
  localStorage.setItem('KL_session', JSON.stringify(state.user));
  state.activeBranch = state.user.branch === 'all' ? 'bengali' : state.user.branch;
  err.classList.add('hidden');
  document.getElementById('inp-user').value = '';
  document.getElementById('inp-pass').value = '';
  renderAppShell();
  navigate('dashboard');
}

function doLogout() {
  localStorage.removeItem('KL_session');
  state.user = null;
  showPage('page-landing');
}

function renderAppShell() {
  showPage('app-shell');
  document.getElementById('topbar-user').innerText = state.user.username;
  document.getElementById('sl-role-label').innerText = state.user.role === 'admin' ? 'Global Admin' : 'Branch Staff';
  
  const sbBranch = document.getElementById('sb-branch-pill');
  if (state.user.role === 'admin') {
    sbBranch.innerHTML = `
      <div class="context-switch" style="margin-top:10px;">
        <button class="context-btn ${state.activeBranch==='bengali'?'active':''}" onclick="switchBranch('bengali')">Bengali Chowk</button>
        <button class="context-btn ${state.activeBranch==='namna'?'active':''}" onclick="switchBranch('namna')">Namnakala</button>
      </div>`;
  } else {
    sbBranch.innerText = state.user.branch === 'bengali' ? 'Bengali Chowk' : 'Namnakala';
    sbBranch.style.marginTop = '10px';
  }

  const navItems = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard' },
    { id: 'booking', icon: '👥', label: 'Members List' },
    { id: 'admission', icon: '📝', label: 'New Admission' },
    { id: 'dues', icon: '⏳', label: 'Due in 30 Days' },
    { id: 'overdue', icon: '⚠️', label: 'Overdue (31+)' },
    { id: 'seatmap', icon: '🪑', label: 'Seat Map' },
    { id: 'expenses', icon: '💰', label: 'Expenses' }
  ];

  const snav = document.getElementById('sidebar-nav');
  snav.innerHTML = navItems.map(n => `
    <button class="nav-item ${state.view===n.id?'active':''}" onclick="navigate('${n.id}')">
      <span class="nav-icon">${n.icon}</span> ${n.label}
    </button>
  `).join('');

  const bnav = document.getElementById('bottom-nav');
  const bnavItems = [
    { id: 'dashboard', icon: '📊', label: 'Home' },
    { id: 'booking', icon: '👥', label: 'Members' },
    { id: 'seatmap', icon: '🪑', label: 'Seats' },
    { id: 'dues', icon: '⏳', label: 'Dues' },
    { id: 'menu', icon: '☰', label: 'Menu', action: 'openSidebar()' }
  ];
  bnav.innerHTML = bnavItems.map(n => `
    <button class="bnav-item ${state.view===n.id?'active':''}" onclick="${n.action || `navigate('${n.id}')`}">
      <span class="bnav-icon">${n.icon}</span> <span>${n.label}</span>
    </button>
  `).join('');
}

function switchBranch(branch) {
  state.activeBranch = branch;
  renderAppShell();
  navigate(state.view); // re-render current view
}

function navigate(viewId) {
  state.view = viewId;
  const titles = {
    dashboard: 'Dashboard', booking: 'Member Database', admission: 'New Admission',
    dues: 'Due Soon (30th Day)', overdue: 'Overdue Students', seatmap: 'Seat Allocation Map', expenses: 'Branch Expenses'
  };
  document.getElementById('topbar-title').innerText = titles[viewId] || 'Dashboard';
  
  // Update nav active states
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.bnav-item').forEach(el => el.classList.remove('active'));
  
  const sItem = document.querySelector(`.nav-item[onclick="navigate('${viewId}')"]`);
  if (sItem) sItem.classList.add('active');
  const bItem = document.querySelector(`.bnav-item[onclick="navigate('${viewId}')"]`);
  if (bItem) bItem.classList.add('active');

  closeSidebar();
  renderView(viewId);
}

function openSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebar-overlay').style.display = 'block';
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').style.display = 'none';
}

// ---------------- VIEWS ----------------

function renderView(viewId) {
  const c = document.getElementById('app-content');
  const branchMembers = state.members.filter(m => m.branch === state.activeBranch);
  
  if (viewId === 'dashboard') {
    if (state.user.role === 'admin' && state.user.branch === 'all') {
      // Show Global Admin Stats at top, then branch stats
      let totRevGen = 0, totRevDue = 0;
      let revBC = 0, revNK = 0;
      
      state.members.forEach(m => {
        const paid = m.payments.reduce((s, p) => s + p.amount, 0);
        totRevGen += paid;
        if (m.branch === 'bengali') revBC += paid;
        if (m.branch === 'namna') revNK += paid;
        
        const days = Math.floor((Date.now() - new Date(m.startDate).getTime()) / 86400000);
        if (days > 30 && m.status === 'active') totRevDue += m.feeAmount;
      });

      const activeBC = state.members.filter(m => m.branch==='bengali' && m.status==='active').length;
      const activeNK = state.members.filter(m => m.branch==='namna' && m.status==='active').length;

      c.innerHTML = `
        <div class="panel-card" style="background: linear-gradient(135deg, var(--surface-2), var(--primary-dark)); border-color: var(--primary);">
          <h3 style="margin-bottom:20px; color:#aaddff;">🌐 Global Analytics Overview</h3>
          <div class="dash-grid">
            <div class="stat-card">
              <div class="stat-icon blue">💰</div>
              <div class="stat-info">
                <div class="stat-label">Total Revenue Generated</div>
                <div class="stat-value">₹${totRevGen.toLocaleString()}</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon red">⚠️</div>
              <div class="stat-info">
                <div class="stat-label">Total Revenue Due</div>
                <div class="stat-value">₹${totRevDue.toLocaleString()}</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon green">📈</div>
              <div class="stat-info">
                <div class="stat-label">Bengali Chowk Rev.</div>
                <div class="stat-value">₹${revBC.toLocaleString()}</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon yellow">📈</div>
              <div class="stat-info">
                <div class="stat-label">Namnakala Rev.</div>
                <div class="stat-value">₹${revNK.toLocaleString()}</div>
              </div>
            </div>
          </div>
          <div style="margin-top:20px; padding: 20px; background: rgba(0,0,0,0.2); border-radius: 12px;">
            <div class="stat-label">Active Students Comparison</div>
            <div style="display:flex; height:20px; width:100%; margin-top:10px; border-radius:10px; overflow:hidden;">
              <div style="width:${(activeBC/(activeBC+activeNK||1))*100}%; background:var(--info); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold;">BC: ${activeBC}</div>
              <div style="width:${(activeNK/(activeBC+activeNK||1))*100}%; background:var(--accent); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold;">NK: ${activeNK}</div>
            </div>
          </div>
        </div>
        ${renderBranchDashboard(branchMembers)}
      `;
    } else {
      c.innerHTML = renderBranchDashboard(branchMembers);
    }
  }
  else if (viewId === 'booking') {
    const tableHTML = branchMembers.map(m => `
      <tr>
        <td><strong>${m.id}</strong></td>
        <td>${m.name}</td>
        <td>${m.mobile}</td>
        <td>Seat ${m.seatNo} <br><span style="font-size:11px;color:var(--text-muted);text-transform:uppercase;">${m.shift}</span></td>
        <td><span class="status-badge status-${m.status}">${m.status.toUpperCase()}</span></td>
        <td><button class="btn btn-sm btn-ghost" onclick="viewProfile('${m.id}')">View</button></td>
      </tr>
    `).join('');

    const cardsHTML = branchMembers.map(m => `
      <div class="m-card">
        <div class="m-card-header">
          <div>
            <div class="m-card-title">${m.name}</div>
            <div class="m-card-sub">${m.id} | ${m.mobile}</div>
          </div>
          <span class="status-badge status-${m.status}">${m.status.toUpperCase()}</span>
        </div>
        <div class="m-card-body">
          <div class="m-card-row"><span class="m-card-label">Seat</span><span class="m-card-val">${m.seatNo} (${m.shift})</span></div>
          <div class="m-card-row"><span class="m-card-label">Start Date</span><span class="m-card-val">${m.startDate.split('T')[0]}</span></div>
        </div>
        <div class="m-card-actions">
          <button class="btn btn-sm btn-ghost" onclick="viewProfile('${m.id}')">Details</button>
        </div>
      </div>
    `).join('');

    c.innerHTML = `
      <div class="panel-card">
        <div class="panel-header">
          <h3 class="panel-title">Member Database</h3>
          <div class="search-box">
            <span class="search-icon">🔍</span>
            <input type="text" class="search-input" placeholder="Search name or ID..." onkeyup="filterTable(this.value)">
          </div>
        </div>
        <div class="table-responsive data-table-wrapper" id="desktop-table">
          <table class="data-table">
            <thead><tr><th>ID</th><th>Name</th><th>Mobile</th><th>Seat & Shift</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${tableHTML}</tbody>
          </table>
        </div>
        <div class="mobile-card-list" id="mobile-cards">${cardsHTML}</div>
      </div>
    `;
  }
  else if (viewId === 'admission') {
    c.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-title" style="margin-bottom:20px;">New Admission / Reactivation</h3>
        <p style="color:var(--text-muted); margin-bottom: 20px;">For reactivation, search by ID or Mobile number first.</p>
        <div style="display:flex; gap:10px; margin-bottom:30px;">
          <input type="text" id="react-search" class="form-input" placeholder="Enter ID or Mobile..." style="max-width:300px;">
          <button class="btn btn-ghost" onclick="searchReactivation()">Find</button>
        </div>
        
        <form id="adm-form" onsubmit="handleAdmission(event)">
          <input type="hidden" id="adm-id" value="">
          <div class="form-grid">
            <div class="form-group"><label class="form-label">Full Name *</label><input required type="text" id="adm-name" class="form-input"></div>
            <div class="form-group"><label class="form-label">Father's Name</label><input type="text" id="adm-fname" class="form-input"></div>
            <div class="form-group"><label class="form-label">Date of Birth</label><input type="date" id="adm-dob" class="form-input"></div>
            <div class="form-group"><label class="form-label">Mobile Number *</label><input required type="text" id="adm-mob" class="form-input"></div>
            <div class="form-group"><label class="form-label">Gender</label>
              <select id="adm-gen" class="form-select"><option>Male</option><option>Female</option><option>Other</option></select>
            </div>
            <div class="form-group"><label class="form-label">Address</label><input type="text" id="adm-addr" class="form-input"></div>
            
            <div class="form-group"><label class="form-label">Shift *</label>
              <select required id="adm-shift" class="form-select" onchange="updateFeePlan()">
                <option value="morning">Morning (7AM - 3PM)</option>
                <option value="evening">Evening (3PM - 10PM)</option>
                <option value="fullday">Full Day (7AM - 10PM)</option>
              </select>
            </div>
            <div class="form-group"><label class="form-label">Seat No * (1-150)</label><input required type="number" min="1" max="150" id="adm-seat" class="form-input"></div>
            <div class="form-group"><label class="form-label">Fee Amount (₹)</label><input type="number" id="adm-fee" class="form-input" value="600" readonly></div>
            <div class="form-group"><label class="form-label">Initial Payment</label>
              <select id="adm-pay" class="form-select"><option value="Cash">Cash</option><option value="UPI">UPI</option></select>
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-lg" style="margin-top:20px;">Submit Admission</button>
        </form>
      </div>
    `;
  }
  else if (viewId === 'dues' || viewId === 'overdue') {
    const now = Date.now();
    let list = [];
    
    branchMembers.forEach(m => {
      if (m.status !== 'active') return;
      const days = Math.floor((now - new Date(m.startDate).getTime()) / 86400000);
      if (viewId === 'dues' && days >= 29 && days <= 30) list.push({m, days});
      if (viewId === 'overdue' && days >= 31) list.push({m, days});
    });

    const rows = list.map(({m, days}) => `
      <tr>
        <td><strong>${m.id}</strong><br><span style="font-size:12px;color:var(--text-muted)">${m.name}</span></td>
        <td>${m.mobile}</td>
        <td>Seat ${m.seatNo}</td>
        <td><span style="color:${viewId==='overdue'?'var(--accent)':'var(--warning)'}">${days} days</span></td>
        <td>₹${m.feeAmount}</td>
        <td>
          <button class="btn btn-sm btn-success" style="background:var(--success);color:white;border:none;" onclick="markPaid('${m.id}')">Mark Paid</button>
          ${viewId==='overdue' ? `<button class="btn btn-sm btn-ghost" style="color:var(--accent);margin-left:5px;" onclick="deactivateMember('${m.id}')">Deactivate</button>` : ''}
        </td>
      </tr>
    `).join('');

    const cards = list.map(({m, days}) => `
      <div class="m-card">
        <div class="m-card-header"><div><div class="m-card-title">${m.name}</div><div class="m-card-sub">${m.id}</div></div>
        <span style="color:${viewId==='overdue'?'var(--accent)':'var(--warning)'}; font-weight:bold;">${days} Days</span></div>
        <div class="m-card-body">
          <div class="m-card-row"><span class="m-card-label">Seat</span><span class="m-card-val">${m.seatNo}</span></div>
          <div class="m-card-row"><span class="m-card-label">Due</span><span class="m-card-val">₹${m.feeAmount}</span></div>
        </div>
        <div class="m-card-actions">
          <button class="btn btn-sm" style="background:var(--success);color:white;" onclick="markPaid('${m.id}')">Pay</button>
          ${viewId==='overdue' ? `<button class="btn btn-sm btn-ghost" style="color:var(--accent);" onclick="deactivateMember('${m.id}')">Deactivate</button>` : ''}
        </div>
      </div>
    `).join('');

    c.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-title" style="margin-bottom:20px;">${viewId === 'dues' ? 'Due in 1-2 Days (30th Day Reminder)' : 'Overdue Students (31+ Days)'}</h3>
        ${list.length === 0 ? '<p style="color:var(--text-muted)">No students found in this category.</p>' : `
        <div class="table-responsive data-table-wrapper"><table class="data-table"><thead><tr><th>Student</th><th>Mobile</th><th>Seat</th><th>Time Elapsed</th><th>Amount</th><th>Action</th></tr></thead><tbody>${rows}</tbody></table></div>
        <div class="mobile-card-list">${cards}</div>
        `}
      </div>
    `;
  }
  else if (viewId === 'seatmap') {
    let seatsHTML = '';
    for(let i=1; i<=150; i++) {
      const occupants = branchMembers.filter(m => m.seatNo == i && m.status === 'active');
      let statusClass = 'seat-vacant';
      let occId = null;
      
      if (occupants.length > 0) {
        if (occupants.some(o => o.shift === 'fullday')) { statusClass = 'seat-fullday'; occId = occupants.find(o=>o.shift==='fullday').id; }
        else if (occupants.length === 2) { statusClass = 'seat-fullday'; occId = 'multi'; } // both morning and evening filled
        else if (occupants[0].shift === 'morning') { statusClass = 'seat-morning'; occId = occupants[0].id; }
        else if (occupants[0].shift === 'evening') { statusClass = 'seat-evening'; occId = occupants[0].id; }
      }
      
      seatsHTML += `<div class="seat-item ${statusClass}" onclick="handleSeatClick(${i}, '${occId}')">${i}</div>`;
    }

    c.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-title">Visual Seat Map (150 Seats)</h3>
        <p style="color:var(--text-muted); font-size:14px; margin-bottom:20px;">Click any seat to view details or re-allocate.</p>
        <div class="seat-legend">
          <div class="legend-item"><div class="legend-color" style="background:var(--seat-vacant)"></div> Vacant</div>
          <div class="legend-item"><div class="legend-color" style="background:var(--seat-fullday)"></div> Full Day (Booked)</div>
          <div class="legend-item"><div class="legend-color" style="background:var(--seat-morning)"></div> Morning Only</div>
          <div class="legend-item"><div class="legend-color" style="background:var(--seat-evening)"></div> Evening Only</div>
        </div>
        <div class="seat-map-wrapper" style="margin-top:20px;">
          <div class="seat-grid">${seatsHTML}</div>
        </div>
      </div>
    `;
  }
  else if (viewId === 'expenses') {
    const brExp = state.expenses.filter(e => e.branch === state.activeBranch);
    const tot = brExp.reduce((s, e) => s + Number(e.amount), 0);
    
    c.innerHTML = `
      <div class="dash-grid"><div class="stat-card"><div class="stat-icon red">💸</div><div class="stat-info"><div class="stat-label">Total Expenses</div><div class="stat-value">₹${tot.toLocaleString()}</div></div></div></div>
      <div class="panel-card">
        <h3 class="panel-title" style="margin-bottom:20px;">Log New Expense</h3>
        <form onsubmit="handleExpense(event)" style="display:flex; gap:15px; flex-wrap:wrap; align-items:flex-end;">
          <div style="flex:1; min-width:150px;"><label class="form-label">Category</label><select id="exp-cat" class="form-select"><option>Rent</option><option>Electricity</option><option>Salary</option><option>Maintenance</option><option>Misc</option></select></div>
          <div style="flex:1; min-width:150px;"><label class="form-label">Amount (₹)</label><input type="number" id="exp-amt" required class="form-input"></div>
          <div style="flex:2; min-width:200px;"><label class="form-label">Note</label><input type="text" id="exp-note" class="form-input"></div>
          <button type="submit" class="btn btn-primary" style="height:45px;">Add</button>
        </form>
      </div>
      <div class="panel-card">
        <h3 class="panel-title" style="margin-bottom:20px;">Expense Log</h3>
        <div class="table-responsive"><table class="data-table"><thead><tr><th>Date</th><th>Category</th><th>Note</th><th>Amount</th></tr></thead>
        <tbody>${brExp.map(e => `<tr><td>${e.date}</td><td>${e.category}</td><td>${e.note}</td><td>₹${e.amount}</td></tr>`).join('')}</tbody></table></div>
      </div>
    `;
  }
}

function renderBranchDashboard(members) {
  const active = members.filter(m => m.status === 'active').length;
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAdm = members.filter(m => m.startDate.startsWith(todayStr)).length;
  
  const now = Date.now();
  const dues = members.filter(m => m.status === 'active' && Math.floor((now - new Date(m.startDate).getTime()) / 86400000) >= 31).length;

  return `
    <div class="dash-grid">
      <div class="stat-card"><div class="stat-icon blue">🪑</div><div class="stat-info"><div class="stat-label">Active Seats</div><div class="stat-value">${active}/150</div></div></div>
      <div class="stat-card"><div class="stat-icon green">📝</div><div class="stat-info"><div class="stat-label">Today's Admissions</div><div class="stat-value">${todayAdm}</div></div></div>
      <div class="stat-card"><div class="stat-icon red">⚠️</div><div class="stat-info"><div class="stat-label">Pending Dues (31+)</div><div class="stat-value">${dues}</div></div></div>
    </div>
    <div class="panel-card">
      <h3 class="panel-title">Quick Actions</h3>
      <div style="display:flex; gap:15px; margin-top:20px; flex-wrap:wrap;">
        <button class="btn btn-primary" onclick="navigate('admission')">➕ New Admission</button>
        <button class="btn btn-ghost" onclick="navigate('seatmap')">🪑 View Seat Map</button>
        <button class="btn btn-ghost" onclick="navigate('dues')">⏳ Check Dues</button>
      </div>
    </div>
  `;
}

// ---------------- ACTIONS & LOGIC ----------------

function filterTable(val) {
  val = val.toLowerCase();
  // Filter desktop table
  document.querySelectorAll('#desktop-table tbody tr').forEach(tr => {
    const text = tr.innerText.toLowerCase();
    tr.style.display = text.includes(val) ? '' : 'none';
  });
  // Filter mobile cards
  document.querySelectorAll('#mobile-cards .m-card').forEach(card => {
    const text = card.innerText.toLowerCase();
    card.style.display = text.includes(val) ? '' : 'none';
  });
}

function updateFeePlan() {
  const shift = document.getElementById('adm-shift').value;
  document.getElementById('adm-fee').value = shift === 'fullday' ? 1000 : 600;
}

function searchReactivation() {
  const q = document.getElementById('react-search').value.trim().toLowerCase();
  if(!q) return;
  const m = state.members.find(x => x.branch === state.activeBranch && (x.id.toLowerCase() === q || x.mobile === q));
  if(m) {
    document.getElementById('adm-id').value = m.id;
    document.getElementById('adm-name').value = m.name;
    document.getElementById('adm-fname').value = m.fatherName;
    document.getElementById('adm-dob').value = m.dob;
    document.getElementById('adm-mob').value = m.mobile;
    document.getElementById('adm-gen').value = m.gender;
    document.getElementById('adm-addr').value = m.address;
    document.getElementById('adm-shift').value = m.shift;
    document.getElementById('adm-seat').value = m.seatNo;
    updateFeePlan();
    alert(`Found member: ${m.name}. Form pre-filled for reactivation.`);
  } else {
    alert("Member not found in this branch.");
  }
}

function handleAdmission(e) {
  e.preventDefault();
  const idField = document.getElementById('adm-id').value;
  const isReactivation = !!idField;
  
  const m = {
    branch: state.activeBranch,
    name: document.getElementById('adm-name').value,
    fatherName: document.getElementById('adm-fname').value,
    dob: document.getElementById('adm-dob').value,
    mobile: document.getElementById('adm-mob').value,
    gender: document.getElementById('adm-gen').value,
    address: document.getElementById('adm-addr').value,
    shift: document.getElementById('adm-shift').value,
    seatNo: parseInt(document.getElementById('adm-seat').value),
    feeAmount: parseInt(document.getElementById('adm-fee').value),
    status: 'active',
    startDate: new Date().toISOString()
  };

  // Seat collision check
  const existing = state.members.find(x => x.branch === state.activeBranch && x.status === 'active' && x.seatNo === m.seatNo && x.id !== idField);
  if (existing) {
    if (existing.shift === 'fullday' || m.shift === 'fullday' || existing.shift === m.shift) {
      alert(`Seat ${m.seatNo} is already occupied during this shift!`);
      return;
    }
  }

  if (isReactivation) {
    const idx = state.members.findIndex(x => x.id === idField);
    m.id = idField;
    m.payments = state.members[idx].payments;
    m.payments.push({ date: new Date().toISOString(), amount: m.feeAmount, method: document.getElementById('adm-pay').value });
    state.members[idx] = m;
    alert(`Successfully reactivated ${m.name}`);
  } else {
    // Generate ID
    const counters = JSON.parse(localStorage.getItem('KL_counters'));
    const prefix = state.activeBranch === 'bengali' ? 'B' : 'N';
    const num = counters[state.activeBranch].toString().padStart(3, '0');
    m.id = `KL26${prefix}${num}`;
    counters[state.activeBranch]++;
    localStorage.setItem('KL_counters', JSON.stringify(counters));
    m.payments = [{ date: new Date().toISOString(), amount: m.feeAmount, method: document.getElementById('adm-pay').value }];
    state.members.push(m);
    alert(`Successfully admitted ${m.name}. ID: ${m.id}`);
  }

  saveData();
  navigate('booking');
}

function handleExpense(e) {
  e.preventDefault();
  const exp = {
    id: Date.now(),
    branch: state.activeBranch,
    date: new Date().toISOString().split('T')[0],
    category: document.getElementById('exp-cat').value,
    amount: document.getElementById('exp-amt').value,
    note: document.getElementById('exp-note').value
  };
  state.expenses.push(exp);
  saveData();
  navigate('expenses');
}

function markPaid(id) {
  if(!confirm("Mark fee as paid for next 30 days?")) return;
  const m = state.members.find(x => x.id === id);
  if(m) {
    m.startDate = new Date().toISOString();
    m.status = 'active';
    m.payments.push({ date: new Date().toISOString(), amount: m.feeAmount, method: 'Cash' });
    saveData();
    navigate(state.view);
  }
}

function deactivateMember(id) {
  if(!confirm("Deactivate this student? Seat will be freed.")) return;
  const m = state.members.find(x => x.id === id);
  if(m) {
    m.status = 'inactive';
    saveData();
    navigate(state.view);
  }
}

// ---------------- MODALS & PROFILES ----------------

function handleSeatClick(seatNo, occId) {
  if (occId === 'null') {
    // Navigate to admission pre-filled with seat
    navigate('admission');
    setTimeout(() => { document.getElementById('adm-seat').value = seatNo; }, 100);
  } else if (occId === 'multi') {
    // Two people on seat (morning/evening)
    const occs = state.members.filter(m => m.branch === state.activeBranch && m.seatNo == seatNo && m.status === 'active');
    let html = `<h2 class="modal-title">Seat ${seatNo} Occupants</h2>`;
    occs.forEach(m => {
      html += `<div style="background:var(--surface-2); padding:15px; border-radius:8px; margin-bottom:10px;">
        <div style="font-weight:bold;">${m.name} (${m.shift})</div>
        <div style="font-size:12px; color:var(--text-muted)">ID: ${m.id} | Mob: ${m.mobile}</div>
        <button class="btn btn-sm btn-ghost" style="margin-top:10px;" onclick="viewProfile('${m.id}')">View Profile</button>
      </div>`;
    });
    openModal(html);
  } else {
    viewProfile(occId);
  }
}

function viewProfile(id) {
  const m = state.members.find(x => x.id === id);
  if(!m) return;
  
  const days = Math.floor((Date.now() - new Date(m.startDate).getTime()) / 86400000);
  let statusHTML = `<span class="status-badge status-${m.status}">${m.status.toUpperCase()}</span>`;
  if(m.status==='active') statusHTML += ` <span style="font-size:12px; color:var(--text-muted); margin-left:10px;">Day ${days} / 30</span>`;

  const html = `
    <h2 class="modal-title">Student Profile</h2>
    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:15px; margin-bottom:20px; font-size:14px;">
      <div><div style="color:var(--text-muted);font-size:11px;text-transform:uppercase;">Name</div><div style="font-weight:600">${m.name}</div></div>
      <div><div style="color:var(--text-muted);font-size:11px;text-transform:uppercase;">ID</div><div style="font-weight:600">${m.id}</div></div>
      <div><div style="color:var(--text-muted);font-size:11px;text-transform:uppercase;">Mobile</div><div>${m.mobile}</div></div>
      <div><div style="color:var(--text-muted);font-size:11px;text-transform:uppercase;">Status</div><div>${statusHTML}</div></div>
      <div><div style="color:var(--text-muted);font-size:11px;text-transform:uppercase;">Seat / Shift</div><div style="font-weight:600; color:var(--info);">Seat ${m.seatNo} (${m.shift})</div></div>
      <div><div style="color:var(--text-muted);font-size:11px;text-transform:uppercase;">Branch</div><div style="text-transform:capitalize;">${m.branch}</div></div>
    </div>
    
    <div style="margin-bottom:20px;">
      <h4 style="margin-bottom:10px; font-size:14px; color:var(--text-muted); border-bottom:1px solid var(--border); padding-bottom:5px;">Change Allocation</h4>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <input type="number" id="mod-seat" class="form-input" style="width:80px;" value="${m.seatNo}" title="New Seat No">
        <select id="mod-shift" class="form-select" style="width:120px;">
          <option value="morning" ${m.shift==='morning'?'selected':''}>Morning</option>
          <option value="evening" ${m.shift==='evening'?'selected':''}>Evening</option>
          <option value="fullday" ${m.shift==='fullday'?'selected':''}>Full Day</option>
        </select>
        <button class="btn btn-primary btn-sm" onclick="updateAllocation('${m.id}')">Update</button>
      </div>
    </div>
    
    <div style="display:flex; gap:10px; border-top:1px solid var(--border); padding-top:20px;">
      ${m.status === 'active' ? `<button class="btn btn-ghost" style="color:var(--accent);" onclick="deactivateMember('${m.id}'); closeModal();">Deactivate</button>` : `<button class="btn btn-ghost" style="color:var(--success);" onclick="navigate('admission'); setTimeout(()=>document.getElementById('react-search').value='${m.id}',100); searchReactivation(); closeModal();">Reactivate</button>`}
      <button class="btn btn-ghost" onclick="closeModal()">Close</button>
    </div>
  `;
  openModal(html);
}

function updateAllocation(id) {
  const newSeat = parseInt(document.getElementById('mod-seat').value);
  const newShift = document.getElementById('mod-shift').value;
  
  const m = state.members.find(x => x.id === id);
  
  // check collision
  const existing = state.members.find(x => x.branch === state.activeBranch && x.status === 'active' && x.seatNo === newSeat && x.id !== id);
  if (existing) {
    if (existing.shift === 'fullday' || newShift === 'fullday' || existing.shift === newShift) {
      alert(`Seat ${newSeat} is already occupied during this shift!`);
      return;
    }
  }
  
  m.seatNo = newSeat;
  m.shift = newShift;
  m.feeAmount = newShift === 'fullday' ? 1000 : 600;
  saveData();
  closeModal();
  navigate(state.view);
  alert("Allocation updated.");
}

function openModal(content) {
  document.getElementById('modal-box').innerHTML = `<button class="modal-close" onclick="closeModal()">&times;</button>` + content;
  document.getElementById('modal-root').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-root').classList.add('hidden');
}

// Bootstrap
window.onload = initDB;
