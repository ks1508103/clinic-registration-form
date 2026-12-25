import React, { useEffect, useMemo, useState } from 'react';

const GET_PATIENTS_URL = 'https://karan-clinic-automation.app.n8n.cloud/webhook/get-patients';
const UPDATE_PATIENT_URL = 'https://karan-clinic-automation.app.n8n.cloud/webhook/update-patient';

const STAFF_PASSCODE = import.meta.env.VITE_CLINIC_STAFF_CODE || 'clinic123';
const CLINIC_API_KEY = import.meta.env.VITE_CLINIC_API_KEY || '';
const PAGE_SIZE = 8;

const emptyEditForm = {
  patientId: '',
  name: '',
  phone: '',
  email: '',
  age: '',
  gender: 'Male',
  reason: '',
  status: 'Active',
};

export default function PatientManagement() {
  const [role, setRole] = useState(() => sessionStorage.getItem('cliniccare_role') || '');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [editForm, setEditForm] = useState(emptyEditForm);
  const [saving, setSaving] = useState(false);

  const canEdit = role === 'admin' || role === 'staff';
  const canArchive = role === 'admin';

  const handleLogin = (e) => {
    e.preventDefault();
    if (passcodeInput.trim() === STAFF_PASSCODE) {
      sessionStorage.setItem('cliniccare_role', 'admin');
      setRole('admin');
      setAuthError('');
      setPasscodeInput('');
    } else if (passcodeInput.trim() === 'staff123') {
      sessionStorage.setItem('cliniccare_role', 'staff');
      setRole('staff');
      setAuthError('');
      setPasscodeInput('');
    } else {
      setAuthError('Invalid passcode. Use admin or staff passcode.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('cliniccare_role');
    setRole('');
    setSelectedPatient(null);
  };

  const fetchPatients = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(GET_PATIENTS_URL, {
        headers: {
          'X-Clinic-Api-Key': CLINIC_API_KEY,
        },
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      const list = Array.isArray(data.patients) ? data.patients : [];
      setPatients(list);
      if (selectedPatient) {
        const refreshed = list.find((p) => p.patientId === selectedPatient.patientId);
        if (refreshed) setSelectedPatient(refreshed);
      }
    } catch (err) {
      setError(err.message || 'Could not load patients.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (role) fetchPatients();
  }, [role]);

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      const matchesStatus = statusFilter === 'All' || (p.status || 'Active') === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        String(p.patientId || '').toLowerCase().includes(q) ||
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.phone || '').toLowerCase().includes(q)
      );
    });
  }, [patients, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedPatients = filteredPatients.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openEdit = (patient) => {
    setEditForm({
      patientId: patient.patientId || '',
      name: patient.name || '',
      phone: String(patient.phone || '').replace(/\D/g, '').slice(-10),
      email: patient.email || '',
      age: patient.age ?? '',
      gender: patient.gender || 'Male',
      reason: patient.reason || '',
      status: patient.status || 'Active',
    });
  };

  const validateEdit = () => {
    if (!editForm.name.trim()) return 'Patient name is required.';
    const digits = String(editForm.phone || '').replace(/\D/g, '');
    if (digits.length < 10) return 'Enter a valid 10-digit phone number.';
    if (editForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email.trim())) {
      return 'Enter a valid email address.';
    }
    return '';
  };

  const submitUpdate = async (overridePayload = null) => {
    const validationMsg = overridePayload ? '' : validateEdit();
    if (validationMsg) {
      setError(validationMsg);
      return;
    }

    setSaving(true);
    setError('');
    setToast('');
    try {
      const payload = overridePayload || {
        ...editForm,
        phone: String(editForm.phone).replace(/\D/g, '').slice(-10),
      };
      const res = await fetch(UPDATE_PATIENT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Clinic-Api-Key': CLINIC_API_KEY,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Update failed (${res.status})`);
      const result = await res.json();
      if (result.success === false) throw new Error(result.message || 'Update rejected');

      setToast(result.message || 'Patient record updated.');
      setEditForm(emptyEditForm);
      await fetchPatients();
    } catch (err) {
      setError(err.message || 'Failed to update patient.');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (patient) => {
    if (!canArchive) {
      setError('Only Admin can archive patient records.');
      return;
    }
    await submitUpdate({
      patientId: patient.patientId,
      name: patient.name,
      phone: patient.phone,
      email: patient.email,
      age: patient.age,
      gender: patient.gender,
      reason: patient.reason,
      status: 'Archived',
      action: 'archive',
    });
  };

  if (!role) {
    return (
      <div style={{ maxWidth: 420, margin: '2rem auto', padding: 24, border: '1px solid #ddd', borderRadius: 8 }}>
        <h3>ClinicCare Staff Access</h3>
        <p style={{ fontSize: 14, color: '#555' }}>
          Patient records are protected. Sign in to view the directory and history.
        </p>
        <form onSubmit={handleLogin}>
          <input
            type="password"
            placeholder="Enter staff/admin passcode"
            value={passcodeInput}
            onChange={(e) => setPasscodeInput(e.target.value)}
            style={{ width: '100%', padding: 8, marginBottom: 10 }}
          />
          {authError && <p style={{ color: 'crimson', fontSize: 13 }}>{authError}</p>}
          <button type="submit" style={{ padding: '8px 16px' }}>Unlock Directory</button>
        </form>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const selectedAppts = selectedPatient?.appointments || [];
  const upcomingAppts = selectedAppts.filter((a) => a.date >= today && a.status === 'Confirmed');
  const previousAppts = selectedAppts.filter((a) => !(a.date >= today && a.status === 'Confirmed'));

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div>
          <h2 style={{ margin: 0 }}>Patient Directory ({filteredPatients.length})</h2>
          <small>Signed in as: <strong>{role.toUpperCase()}</strong></small>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={fetchPatients} disabled={loading}>{loading ? 'Refreshing...' : 'Refresh'}</button>
          <button onClick={handleLogout}>Lock</button>
        </div>
      </div>

      {toast && <div style={{ background: '#e6f7ed', padding: 10, marginBottom: 10, borderRadius: 6 }}>{toast}</div>}
      {error && <div style={{ background: '#fdecea', color: '#9f1239', padding: 10, marginBottom: 10, borderRadius: 6 }}>{error}</div>}

      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Search by Patient ID, name, or phone..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          style={{ flex: 1, minWidth: 220, padding: 8 }}
        />
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          style={{ padding: 8 }}
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Archived">Archived</option>
        </select>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table width="100%" cellPadding="8" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f4f6f8', textAlign: 'left' }}>
              <th>Patient ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Registered</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pagedPatients.map((p) => (
              <tr key={p.patientId} style={{ borderBottom: '1px solid #e5e7eb' }}>
                <td>{p.patientId}</td>
                <td>{p.name}</td>
                <td>{p.phone}</td>
                <td>{p.email}</td>
                <td>{String(p.registeredAt || '').slice(0, 10)}</td>
                <td>{p.status || 'Active'}</td>
                <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button onClick={() => setSelectedPatient(p)}>Profile</button>
                  {canEdit && <button onClick={() => openEdit(p)}>Edit</button>}
                  {canArchive && (p.status || 'Active') !== 'Archived' && (
                    <button onClick={() => handleArchive(p)} disabled={saving}>Archive</button>
                  )}
                </td>
              </tr>
            ))}
            {!loading && pagedPatients.length === 0 && (
              <tr><td colSpan="7">No matching patients found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12 }}>
        <button disabled={safePage <= 1} onClick={() => setPage((n) => Math.max(1, n - 1))}>Prev</button>
        <span>Page {safePage} of {totalPages}</span>
        <button disabled={safePage >= totalPages} onClick={() => setPage((n) => Math.min(totalPages, n + 1))}>Next</button>
      </div>

      {editForm.patientId && canEdit && (
        <div style={{ marginTop: 20, padding: 16, border: '1px solid #cbd5e1', borderRadius: 8 }}>
          <h3>Edit Patient — {editForm.patientId}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
            <input placeholder="Name" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
            <input placeholder="Phone" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
            <input placeholder="Email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
            <input placeholder="Age" value={editForm.age} onChange={(e) => setEditForm({ ...editForm, age: e.target.value })} />
            <select value={editForm.gender} onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              {canArchive && <option value="Archived">Archived</option>}
            </select>
          </div>
          <input
            placeholder="Reason"
            value={editForm.reason}
            onChange={(e) => setEditForm({ ...editForm, reason: e.target.value })}
            style={{ width: '100%', marginTop: 8, padding: 6 }}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button onClick={() => submitUpdate()} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
            <button onClick={() => setEditForm(emptyEditForm)}>Cancel</button>
          </div>
        </div>
      )}

      {selectedPatient && (
        <div style={{ marginTop: 20, padding: 16, border: '1px solid #94a3b8', borderRadius: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0 }}>Profile: {selectedPatient.name} ({selectedPatient.patientId})</h3>
            <button onClick={() => setSelectedPatient(null)}>Close</button>
          </div>
          <p>
            Phone: {selectedPatient.phone} | Email: {selectedPatient.email} | Status: {selectedPatient.status || 'Active'}
          </p>
          <h4>Upcoming Appointments ({upcomingAppts.length})</h4>
          <ul>
            {upcomingAppts.map((a) => (
              <li key={a.appointmentId}>{a.date} {a.time} — {a.doctorName} ({a.status})</li>
            ))}
            {upcomingAppts.length === 0 && <li>None</li>}
          </ul>
          <h4>Previous / Other Appointments ({previousAppts.length})</h4>
          <ul>
            {previousAppts.map((a) => (
              <li key={a.appointmentId}>{a.date} {a.time} — {a.doctorName} ({a.status})</li>
            ))}
            {previousAppts.length === 0 && <li>None</li>}
          </ul>
        </div>
      )}
    </div>
  );
}