'use client';
// components/workspace/settings/tabs/TeamTab.tsx
// Handles: Team creation, member management
// API: getTeams, createTeam, addTeamMember, deleteTeamMember, getUserList
//      — all from accountService

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Loader2, Plus, Trash2, Search, Check, Users, AlertTriangle } from 'lucide-react';
import {
  getTeams, createTeam, addTeamMember, deleteTeamMember, getUserList,
  type Team, type UserListItem,
} from '@/lib/api/services/accountService';

function cn(...c: (string | boolean | undefined | null)[]) { return c.filter(Boolean).join(' '); }

const inputCls  = 'w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white';
const selectCls = 'w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm focus:outline-none focus:ring-1 focus:ring-[#007FFF]';

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('bg-white border border-zinc-200 shadow-sm rounded-xl', className)}>{children}</div>;
}
function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-zinc-700">{label}{required && <span className="text-red-500"> *</span>}</label>
      {children}
    </div>
  );
}

function SimpleModal({ title, desc, children, onClose }: { title: string; desc: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-[480px] p-6" onClick={e => e.stopPropagation()}>
        <div className="mb-5">
          <h3 className="text-lg font-semibold text-zinc-900">{title}</h3>
          {desc && <p className="text-sm text-zinc-500 mt-1">{desc}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}

export default function TeamTab() {
  const [teams, setTeams]               = useState<Team[]>([]);
  const [teamLoading, setTeamLoading]   = useState(true);
  const [userList, setUserList]         = useState<UserListItem[]>([]);
  const [userListLoading, setUserListLoading] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [addMemberTeamId, setAddMemberTeamId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', designation: '', access_type: 'can_edit', userId: '' });
  const [userSearch, setUserSearch]     = useState('');
  const [loadError, setLoadError]       = useState<string | null>(null);

  const filteredUsers = useMemo(() =>
    userList.filter(u => {
      const q = userSearch.toLowerCase();
      return !q || (u.full_name ?? '').toLowerCase().includes(q) || (u.email ?? '').toLowerCase().includes(q) || u.id.includes(q);
    }), [userList, userSearch]);

  const loadTeams = useCallback(async () => {
    setTeamLoading(true); setLoadError(null);
    try { setTeams(await getTeams()); }
    catch (err: unknown) { setLoadError(err instanceof Error ? err.message : 'Failed to load teams'); }
    finally { setTeamLoading(false); }
  }, []);

  const loadUsers = useCallback(async () => {
    setUserListLoading(true);
    try { setUserList(await getUserList()); }
    catch { /* silent */ } finally { setUserListLoading(false); }
  }, []);

  useEffect(() => { void loadTeams(); }, [loadTeams]);

  const openCreate = () => { void loadUsers(); setForm({ name: '', designation: '', access_type: 'can_edit', userId: '' }); setUserSearch(''); setIsCreateOpen(true); };
  const openAddMember = (teamId: string) => { void loadUsers(); setForm({ name: '', designation: '', access_type: 'can_edit', userId: '' }); setUserSearch(''); setAddMemberTeamId(teamId); };

  const handleCreateTeam = async () => {
    if (!form.name.trim() || !form.userId) { alert('Team name and a member are required.'); return; }
    try {
      await createTeam(form.name.toLowerCase().replace(/\s+/g, '_'), [{ user: form.userId, designation: form.designation, access_type: form.access_type }]);
      setIsCreateOpen(false); void loadTeams();
    } catch (err: unknown) { alert((err as Error).message); }
  };

  const handleAddMember = async () => {
    if (!form.userId || !addMemberTeamId) { alert('Please select a user.'); return; }
    try {
      await addTeamMember(addMemberTeamId, [{ user: form.userId, designation: form.designation, access_type: form.access_type }]);
      setAddMemberTeamId(null); void loadTeams();
    } catch (err: unknown) { alert((err as Error).message); }
  };

  const handleDeleteMember = async (memberId: string) => {
    try { await deleteTeamMember(memberId); void loadTeams(); }
    catch (err: unknown) { alert((err as Error).message); }
  };

  // Reusable member selector used in both modals
  const MemberSelector = () => (
    <Field label="Select Member" required>
      <div className="relative mb-2">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
        <input value={userSearch} onChange={e => setUserSearch(e.target.value)} placeholder="Search by name or email…" className={cn(inputCls, 'pl-9')} />
      </div>
      {userListLoading && <div className="text-xs text-zinc-400 flex items-center gap-1.5 py-2"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading users…</div>}
      <div className="max-h-40 overflow-y-auto rounded-lg border border-zinc-200 divide-y divide-zinc-100">
        {filteredUsers.slice(0, 20).map(u => (
          <button key={u.id} onClick={() => setForm(f => ({ ...f, userId: u.id }))}
            className={cn('w-full text-left px-3 py-2 text-sm hover:bg-zinc-50 transition-colors flex items-center gap-2', form.userId === u.id ? 'bg-blue-50 text-[#007FFF]' : 'text-zinc-800')}>
            <div className="h-6 w-6 rounded-full bg-zinc-100 flex items-center justify-center text-xs font-bold shrink-0">{(u.full_name || u.email || '?').slice(0, 1).toUpperCase()}</div>
            <span>{u.full_name || u.email || u.id.slice(0, 12)}</span>
            {form.userId === u.id && <Check className="h-3.5 w-3.5 ml-auto" />}
          </button>
        ))}
        {filteredUsers.length === 0 && !userListLoading && <p className="text-xs text-zinc-400 p-3">No users found.</p>}
      </div>
    </Field>
  );

  const DesignationAccessFields = () => (
    <div className="grid grid-cols-2 gap-4">
      <Field label="Designation"><input value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))} placeholder="e.g. Developer" className={inputCls} /></Field>
      <Field label="Access Type">
        <select value={form.access_type} onChange={e => setForm(f => ({ ...f, access_type: e.target.value }))} className={selectCls}>
          <option value="can_edit">Can Edit</option>
          <option value="can_view">Can View</option>
          <option value="admin">Admin</option>
        </select>
      </Field>
    </div>
  );

  return (
    <div className="space-y-8">
      <Card>
        <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-zinc-900">Teams</h3>
            <p className="text-sm text-zinc-500 mt-0.5">Create and manage teams with different access levels.</p>
          </div>
          <button onClick={openCreate} className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition-colors">
            <Plus className="h-4 w-4" /> Create Team
          </button>
        </div>
        <div className="px-6 pb-6 pt-5">
          {teamLoading && <div className="flex items-center gap-2 text-zinc-400 text-sm py-4"><Loader2 className="h-4 w-4 animate-spin" /> Loading teams…</div>}
          {loadError && (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <AlertTriangle className="h-7 w-7 text-red-400" />
              <p className="text-sm text-zinc-600">{loadError}</p>
              <button onClick={() => void loadTeams()} className="h-9 px-5 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC]">Retry</button>
            </div>
          )}
          {!teamLoading && !loadError && teams.length === 0 && (
            <div className="text-center py-10 text-zinc-400">
              <Users className="h-8 w-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No teams yet. Create your first team.</p>
            </div>
          )}
          <div className="space-y-6">
            {teams.map(team => (
              <div key={team.id} className="rounded-xl border border-zinc-200 overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 bg-zinc-50/80 border-b border-zinc-200">
                  <div>
                    <p className="font-semibold text-sm text-zinc-900">{team.name_value}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{team.movie_team.length} member{team.movie_team.length !== 1 ? 's' : ''}</p>
                  </div>
                  <button onClick={() => openAddMember(team.id)} className="h-8 px-3 text-xs font-medium border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 rounded-lg flex items-center gap-1.5 shadow-sm">
                    <Plus className="h-3.5 w-3.5" /> Add Member
                  </button>
                </div>
                {team.movie_team.filter(m => m.user).length === 0
                  ? <div className="px-5 py-4 text-xs text-zinc-400">No members in this team yet.</div>
                  : (
                    <div className="divide-y divide-zinc-100">
                      {team.movie_team.filter(m => m.user).map(member => {
                        const name = member.user?.full_name || member.user?.email || member.user?.id?.slice(0, 8) || 'Unknown';
                        return (
                          <div key={member.id} className="flex items-center justify-between px-5 py-3 hover:bg-zinc-50 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-blue-50 text-[#007FFF] border border-blue-100 flex items-center justify-center text-xs font-bold shrink-0">{name.slice(0, 2).toUpperCase()}</div>
                              <div>
                                <p className="text-sm font-medium text-zinc-900">{name}</p>
                                <p className="text-xs text-zinc-500">{member.user?.email || 'No email'}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              {member.designation && <span className="text-xs text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-full">{member.designation}</span>}
                              {member.access_type_value && <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">{member.access_type_value}</span>}
                              <button onClick={() => void handleDeleteMember(member.id)} className="h-7 w-7 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Create Team Modal */}
      {isCreateOpen && (
        <SimpleModal title="Create New Team" desc="Set up a team with a name and initial member." onClose={() => setIsCreateOpen(false)}>
          <div className="space-y-4 py-4">
            <Field label="Team Name" required>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Schedule Team" className={inputCls} />
            </Field>
            <MemberSelector />
            <DesignationAccessFields />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button onClick={() => setIsCreateOpen(false)} className="h-9 px-4 rounded-lg border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50">Cancel</button>
            <button onClick={() => void handleCreateTeam()} className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium">Create Team</button>
          </div>
        </SimpleModal>
      )}

      {/* Add Member Modal */}
      {addMemberTeamId && (
        <SimpleModal title="Add Team Member" desc="Add a member to this team." onClose={() => setAddMemberTeamId(null)}>
          <div className="space-y-4 py-4">
            <MemberSelector />
            <DesignationAccessFields />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button onClick={() => setAddMemberTeamId(null)} className="h-9 px-4 rounded-lg border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50">Cancel</button>
            <button onClick={() => void handleAddMember()} className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium">Add Member</button>
          </div>
        </SimpleModal>
      )}
    </div>
  );
}
