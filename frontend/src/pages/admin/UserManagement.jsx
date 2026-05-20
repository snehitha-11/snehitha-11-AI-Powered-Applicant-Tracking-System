import { useState, useEffect } from 'react';
import { Card, Button, Loader, Badge, EmptyState } from '../../components/common';
import { DashboardLayout } from '../../components/layout';
import { FiUsers, FiTrash2, FiSearch, FiFilter, FiMoreHorizontal } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');

  const fetchUsers = () => {
    setLoading(true);
    const params = {};
    if (roleFilter) params.role = roleFilter;
    api.get('/admin/users', { params })
      .then(res => setUsers(res.data.users || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [roleFilter]);

  const updateRole = async (userId, role) => {
    try {
      await api.put(`/admin/users/${userId}`, { role });
      toast.success('User role updated');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update user');
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete user');
    }
  };

  const roleVariant = { admin: 'error', recruiter: 'primary', candidate: 'success' };

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">User Directory</h1>
          <p className="text-slate-500 mt-2 text-lg font-medium">Manage and audit all platform accounts.</p>
        </div>
        <div className="mt-4 md:mt-0 flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100">
          {['', 'candidate', 'recruiter', 'admin'].map(r => (
            <button 
              key={r} 
              className={`px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${roleFilter === r ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'}`}
              onClick={() => setRoleFilter(r)}
            >
              {r || 'All Users'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-20"><Loader text="Fetching secure user data..." size="lg" /></div>
      ) : users.length === 0 ? (
        <EmptyState 
          icon={<FiUsers size={40} />} 
          title="No users matching filter" 
          description="We couldn't find any accounts with the selected role. Try clearing your filters." 
          action={<Button variant="secondary" onClick={() => setRoleFilter('')}>Reset Filters</Button>}
        />
      ) : (
        <Card className="border-none shadow-sm overflow-hidden p-0 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-8 py-5 text-xs font-bold text-slate-700 uppercase tracking-widest">Account Name</th>
                  <th className="px-8 py-5 text-xs font-bold text-slate-700 uppercase tracking-widest">Email Address</th>
                  <th className="px-8 py-5 text-xs font-bold text-slate-700 uppercase tracking-widest">Current Role</th>
                  <th className="px-8 py-5 text-xs font-bold text-slate-700 uppercase tracking-widest text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 font-bold text-sm group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                          {u.fullName?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-base font-bold text-slate-900 leading-tight">{u.fullName}</p>
                          <p className="text-xs text-slate-600 font-bold uppercase tracking-widest mt-1.5">ID: {u.id.toString().substring(0, 8)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-base text-slate-800 font-bold">{u.email}</td>
                    <td className="px-8 py-6">
                      <Badge variant={roleVariant[u.role]}>{u.role}</Badge>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center justify-center space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <select 
                          className="bg-slate-100 border-none rounded-xl px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-600 outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                          value={u.role} 
                          onChange={e => updateRole(u.id, e.target.value)}
                        >
                          <option value="candidate">Candidate</option>
                          <option value="recruiter">Recruiter</option>
                          <option value="admin">Admin</option>
                        </select>
                        <button 
                          className="w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"
                          onClick={() => deleteUser(u.id)}
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-8 py-5 bg-slate-50/50 text-right border-t border-slate-50">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-widest">Total Active Accounts: {users.length}</span>
          </div>
        </Card>
      )}
    </DashboardLayout>
  );
}
