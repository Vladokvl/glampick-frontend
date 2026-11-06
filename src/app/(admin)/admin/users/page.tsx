'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  Search,
  UserCheck,
  Shield,
  Trash2,
  Edit2,
  Building2,
  ArrowRight,
} from 'lucide-react';
import { superAdminApi } from '@/lib/api/superAdmin';
import { User, UserRole, SubscriptionTier } from '@/lib/types';
import { useHostLocationStore } from '@/stores/hostLocationStore';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { EditUserModal } from '@/components/modals/EditUserModal';
import { DeleteUserModal } from '@/components/modals/DeleteUserModal';
import { toast } from 'sonner';

export default function AdminUsersPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setActiveLocationId } = useHostLocationStore();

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

  const { data: locations = [] } = useQuery({
    queryKey: ['admin-locations'],
    queryFn: () => superAdminApi.getAllLocations(),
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
      toast.success('Дані користувача оновлено');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || 'Помилка оновлення користувача';
      toast.error(msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => superAdminApi.deleteUser(id),
    onSuccess: () => {
      toast.success('Користувача успішно видалено');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setDeletingUser(null);
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || 'Помилка видалення користувача';
      toast.error(msg);
    },
  });

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.name && u.name.toLowerCase().includes(search.toLowerCase())) ||
      (u.email && u.email.toLowerCase().includes(search.toLowerCase()));
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchesTier = tierFilter === 'ALL' || u.subscriptionTier === tierFilter;
    return matchesSearch && matchesRole && matchesTier;
  });

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#1A1A1E] text-[#C09A18] border border-[#C09A18]/40">
            SUPER_ADMIN
          </span>
        );
      case 'HOST':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-700/15 text-emerald-800 border border-emerald-300">
            HOST
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-[#1A1A1E]/5 text-[#1A1A1E]/70 border border-[#1A1A1E]/10">
            GUEST
          </span>
        );
    }
  };

  const getTierBadge = (tier: SubscriptionTier) => {
    switch (tier) {
      case 'EXTENDED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-[#C09A18]/15 text-[#8F7210] border border-[#C09A18]/40">
            EXTENDED (2 000 ₴)
          </span>
        );
      case 'STANDARD':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-700/10 text-emerald-800 border border-emerald-200">
            STANDARD (800 ₴)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-stone-100 text-stone-600 border border-stone-200">
            FREE (0 ₴)
          </span>
        );
    }
  };

  const getUserLocations = (userId: string) => {
    return locations.filter((loc) => loc.owner?.id === userId || (loc as any).ownerId === userId);
  };

  const handleManageUserLocation = (locationId: string) => {
    setActiveLocationId(locationId);
    router.push('/dashboard');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C09A18] mb-1">
            <Users className="w-3.5 h-3.5" />
            <span>Керування доступом</span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#1A1A1E] tracking-tight">
            Користувачі та Хости
          </h1>
          <p className="mt-1 text-xs text-[#1A1A1E]/60 max-w-2xl leading-relaxed">
            Список усіх зареєстрованих акаунтів платформи, зміна ролей, тарифних планів та вхід у кабінет будь-якого хоста.
          </p>
        </div>
      </div>

      {/* Summary KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-[#1A1A1E]/10 shadow-xs">
          <span className="text-[11px] text-[#1A1A1E]/50 font-bold uppercase tracking-wider block">
            Всього акаунтів
          </span>
          <p className="text-2xl font-extrabold text-[#1A1A1E] mt-1 tabular-nums">{users.length}</p>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#1A1A1E]/10 shadow-xs">
          <span className="text-[11px] text-emerald-700 font-bold uppercase tracking-wider block">
            Хости (HOST)
          </span>
          <p className="text-2xl font-extrabold text-[#1A1A1E] mt-1 tabular-nums">
            {users.filter((u) => u.role === 'HOST').length}
          </p>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#1A1A1E]/10 shadow-xs">
          <span className="text-[11px] text-[#C09A18] font-bold uppercase tracking-wider block">
            Супер-Адміни
          </span>
          <p className="text-2xl font-extrabold text-[#1A1A1E] mt-1 tabular-nums">
            {users.filter((u) => u.role === 'SUPER_ADMIN').length}
          </p>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#1A1A1E]/10 shadow-xs">
          <span className="text-[11px] text-amber-700 font-bold uppercase tracking-wider block">
            Платні підписки
          </span>
          <p className="text-2xl font-extrabold text-[#1A1A1E] mt-1 tabular-nums">
            {users.filter((u) => u.role === 'HOST' && (u.subscriptionTier === 'STANDARD' || u.subscriptionTier === 'EXTENDED')).length}
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="rounded-2xl border border-[#1A1A1E]/10 bg-white p-4 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#1A1A1E]/40" />
          <Input
            placeholder="Пошук за ім'ям або email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-[#ECECEE]/40 border-[#1A1A1E]/10 rounded-xl text-xs text-[#1A1A1E]"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs font-semibold border border-[#1A1A1E]/10 rounded-xl px-3 py-2 bg-[#ECECEE]/40 text-[#1A1A1E] cursor-pointer focus:outline-none"
          >
            <option value="ALL">Всі ролі</option>
            <option value="HOST">Хости (HOST)</option>
            <option value="SUPER_ADMIN">Супер Адміни</option>
            <option value="GUEST">Гості</option>
          </select>

          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="text-xs font-semibold border border-[#1A1A1E]/10 rounded-xl px-3 py-2 bg-[#ECECEE]/40 text-[#1A1A1E] cursor-pointer focus:outline-none"
          >
            <option value="ALL">Всі тарифи</option>
            <option value="FREE">FREE</option>
            <option value="STANDARD">STANDARD</option>
            <option value="EXTENDED">EXTENDED</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-[#1A1A1E]/10 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#1A1A1E]">
            <thead className="bg-[#ECECEE]/60 text-[11px] uppercase tracking-wider text-[#1A1A1E]/60 border-b border-[#1A1A1E]/10">
              <tr>
                <th className="py-3 px-4 font-bold">Користувач</th>
                <th className="py-3 px-4 font-bold">Роль</th>
                <th className="py-3 px-4 font-bold">Тарифний план</th>
                <th className="py-3 px-4 font-bold">Локації хоста</th>
                <th className="py-3 px-4 font-bold">Дія підписки</th>
                <th className="py-3 px-4 font-bold text-right">Дії</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1E]/5">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#1A1A1E]/40">
                    Завантаження користувачів...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#1A1A1E]/40">
                    Користувачів за даними критеріями не знайдено
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const userLocs = getUserLocations(u.id);

                  return (
                    <tr key={u.id} className="hover:bg-[#ECECEE]/30 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#1A1A1E]">{u.name || 'Користувач'}</div>
                        <div className="text-[11px] text-[#1A1A1E]/60 font-mono mt-0.5">{u.email}</div>
                        {u.phone && <div className="text-[10px] text-[#1A1A1E]/40">{u.phone}</div>}
                      </td>
                      <td className="py-3 px-4">{getRoleBadge(u.role)}</td>
                      <td className="py-3 px-4">{getTierBadge(u.subscriptionTier)}</td>
                      <td className="py-3 px-4">
                        {userLocs.length > 0 ? (
                          <div className="flex flex-col gap-1">
                            {userLocs.map((loc) => (
                              <button
                                key={loc.id}
                                type="button"
                                onClick={() => handleManageUserLocation(loc.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1A1A1E] hover:text-[#C09A18] transition-colors cursor-pointer text-left"
                                title="Перейти в кабінет комплексу"
                              >
                                <Building2 className="h-3 w-3 text-[#C09A18] shrink-0" />
                                <span className="truncate max-w-[150px]">{loc.name}</span>
                                <ArrowRight className="h-2.5 w-2.5 opacity-60" />
                              </button>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#1A1A1E]/30">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[11px] text-[#1A1A1E]/60">
                        {u.subscriptionExpiresAt
                          ? new Date(u.subscriptionExpiresAt).toLocaleDateString('uk-UA')
                          : 'Безстроково'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingUser(u)}
                            className="h-8 w-8 p-0 text-[#1A1A1E]/60 hover:text-[#C09A18] hover:bg-[#1A1A1E]/5 rounded-lg cursor-pointer"
                            title="Редагувати роль та тариф"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeletingUser(u)}
                            disabled={u.role === 'SUPER_ADMIN'}
                            className="h-8 w-8 p-0 text-[#1A1A1E]/30 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer disabled:opacity-20"
                            title="Видалити користувача"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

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
