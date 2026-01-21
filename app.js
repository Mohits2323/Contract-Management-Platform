let fields = [];
let blueprints = JSON.parse(localStorage.getItem('blueprints')) || [];
let contracts = JSON.parse(localStorage.getItem('contracts')) || [];

function show(id) {
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  document.getElementById(id).style.display = 'block';
  refresh();
}

// default view
show('dashboard');


function addField() {
  const label = fieldLabel.value.trim();
  const type = fieldType.value;

  if (!label) return;

  fields.push({ label, type });
  fieldLabel.value = '';
  renderFields();
}

function renderFields() {
  fieldList.innerHTML = fields
    .map(f => `<li>${f.label} <small>(${f.type})</small></li>`)
    .join('');
}

function saveBlueprint() {
  if (!bpName.value.trim() || fields.length === 0) return;

  blueprints.push({
    id: Date.now(),
    name: bpName.value.trim(),
    fields: [...fields]
  });

  localStorage.setItem('blueprints', JSON.stringify(blueprints));

  fields = [];
  bpName.value = '';
  renderFields();
  refresh();
}

/* ---------- CONTRACT LOGIC ---------- */

function createContract() {
  const bp = blueprints.find(b => b.id == blueprintSelect.value);
  if (!bp) return;

  contracts.push({
    id: Date.now(),
    name: bp.name + ' Contract',
    blueprint: bp.name,
    status: 'CREATED'
  });

  localStorage.setItem('contracts', JSON.stringify(contracts));
  refresh();
  show('dashboard');
}

function updateStatus(id) {
  const order = ['CREATED', 'APPROVED', 'SENT', 'SIGNED', 'LOCKED'];
  const c = contracts.find(c => c.id == id);
  if (!c || c.status === 'REVOKED') return;

  const idx = order.indexOf(c.status);
  if (idx < order.length - 1) {
    c.status = order[idx + 1];
    localStorage.setItem('contracts', JSON.stringify(contracts));
    refresh();
  }
}

function revoke(id) {
  const c = contracts.find(c => c.id == id);
  if (!c || c.status === 'LOCKED') return;

  c.status = 'REVOKED';
  localStorage.setItem('contracts', JSON.stringify(contracts));
  refresh();
}

/* ---------- UI REFRESH ---------- */

function refresh() {
  // Blueprints list
  blueprintList.innerHTML = blueprints
    .map(b => `<li>${b.name}</li>`)
    .join('');

  // Blueprint dropdown
  blueprintSelect.innerHTML =
    `<option value="">Select Blueprint</option>` +
    blueprints.map(b => `<option value="${b.id}">${b.name}</option>`).join('');

  // Contracts table
  contractTable.innerHTML = contracts.map(c => `
    <tr>
      <td>${c.name}</td>
      <td>${c.blueprint}</td>
      <td>
        <span class="badge ${c.status}">
          ${c.status}
        </span>
      </td>
      <td>
        ${
          c.status !== 'LOCKED' && c.status !== 'REVOKED'
            ? `
              <button class="action-btn" onclick="updateStatus(${c.id})">
                Next
              </button>
              <button class="revoke-btn" onclick="revoke(${c.id})">
                Revoke
              </button>
            `
            : ''
        }
      </td>
    </tr>
  `).join('');
}
