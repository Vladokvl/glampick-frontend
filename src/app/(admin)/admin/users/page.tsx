'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  Search,
  UserCheck,
  Shield,
  Trash2,
  Edit2,
} from 'lucide-react';
import { superAdminApi } from '@/lib/api/superAdmin';
import { User, UserRole, SubscriptionTier } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { EditUserModal } from '@/components/modals/EditUserModal';
import { DeleteUserModal } from '@/components/modals/DeleteUserModal';

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [tierFilter, setTierFilter] = useState<string>('ALL');

  // Modals state
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => superAdminApi.getUsers(),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { role?: UserRole; subscriptionTier?: SubscriptionTier };
    }) => superAdminApi.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => superAdminApi.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setDeletingUser(null);
    },
  });

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchesTier = tierFilter === 'ALL' || u.subscriptionTier === tierFilter;
    return matchesSearch && matchesRole && matchesTier;
  });

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return <Badge className="bg-indigo-600 text-white font-semibold">SUPER_ADMIN</Badge>;
      case 'HOST':
        return <Badge className="bg-emerald-600 text-white font-semibold">HOST</Badge>;
      default:
        return <Badge variant="secondary">GUEST</Badge>;
    }
  };

  const getTierBadge = (tier: SubscriptionTier) => {
    switch (tier) {
      case 'EXTENDED':
        return <Badge className="bg-amber-100 text-amber-900 border border-amber-300">EXTENDED (2000₴)</Badge>;
      case 'STANDARD':
        return <Badge className="bg-emerald-100 text-emerald-900 border border-emerald-300">STANDARD (800₴)</Badge>;
      default:
        return <Badge variant="outline" className="text-slate-600">FREE</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="secondary" className="mb-2 bg-indigo-100 text-indigo-900 border border-indigo-200">
            Керування доступом
          </Badge>
          <h1 className="text-3xl font-extrabold text-slate-900">Користувачі та Хости</h1>
          <p className="mt-1 text-sm text-slate-500">
            Список усіх зареєстрованих акаунтів, зміна системних ролей та тарифів SaaS
          </p>
        </div>
      </div>

      {/* Summary KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase">Всього акаунтів</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{users.length}</p>
        </div>
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-emerald-600 font-semibold uppercase">Хости</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {users.filter((u) => u.role === 'HOST').length}
          </p>
        </div>
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-indigo-600 font-semibold uppercase">Адміністратори</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {users.filter((u) => u.role === 'SUPER_ADMIN').length}
          </p>
        </div>
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-amber-600 font-semibold uppercase">Платні підписки</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {users.filter((u) => u.subscriptionTier !== 'FREE').length}
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <Card className="border border-slate-200 shadow-xs">
        <CardContent className="p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Пошук за ім'ям або email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-slate-50 border-slate-200 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 cursor-pointer"
            >
              <option value="ALL">Всі ролі</option>
              <option value="HOST">Хости (HOST)</option>
              <option value="SUPER_ADMIN">Супер Адміни</option>
              <option value="GUEST">Гості</option>
            </select>

            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-2 bg-white text-slate-700 cursor-pointer"
            >
              <option value="ALL">Всі тарифи</option>
              <option value="FREE">FREE</option>
              <option value="STANDARD">STANDARD</option>
              <option value="EXTENDED">EXTENDED</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Користувач</th>
                <th className="py-3 px-4 font-semibold">Роль</th>
                <th className="py-3 px-4 font-semibold">Тарифний план</th>
                <th className="py-3 px-4 font-semibold">Дія підписки</th>
                <th className="py-3 px-4 font-semibold text-right">Дії</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Завантаження користувачів...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Користувачів за даними критеріями не знайдено
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{user.name}</div>
                      <div className="text-xs text-slate-500">{user.email}</div>
                      {user.phone && <div className="text-[11px] text-slate-400">{user.phone}</div>}
                    </td>
                    <td className="py-3 px-4">{getRoleBadge(user.role)}</td>
                    <td className="py-3 px-4">{getTierBadge(user.subscriptionTier)}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      {user.subscriptionExpiresAt
                        ? new Date(user.subscriptionExpiresAt).toLocaleDateString('uk-UA')
                        : 'Безстроково'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingUser(user)}
                          className="h-8 w-8 p-0 text-slate-600 hover:text-indigo-600 cursor-pointer"
                          title="Редагувати роль та тариф"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingUser(user)}
                          disabled={user.role === 'SUPER_ADMIN'}
                          className="h-8 w-8 p-0 text-slate-400 hover:text-red-600 cursor-pointer disabled:opacity-30"
                          title="Видалити користувача"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Edit User Modal */}
      <EditUserModal
        isOpen={!!editingUser}
        onOpenChange={(open) => !open && setEditingUser(null)}
        user={editingUser}
        onSave={async (id, data) => {
          await updateMutation.mutateAsync({ id, data });
        }}
      />

      {/* Delete User Modal */}
      <DeleteUserModal
        isOpen={!!deletingUser}
        onOpenChange={(open) => !open && setDeletingUser(null)}
        user={deletingUser}
        onConfirmDelete={async (id) => {
          await deleteMutation.mutateAsync(id);
        }}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}
