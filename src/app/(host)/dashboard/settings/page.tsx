'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  CreditCard,
  PhoneCall,
  Save,
  Lock,
  AlertTriangle,
  Eye,
  EyeOff,
  Layers,
  Plus,
  Trash2,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { adminApi } from '@/lib/api/admin';
import { useSubscription } from '@/hooks/useSubscription';
import { useHostLocation } from '@/hooks/useHostLocation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CreateSharedAssetModal } from '@/components/modals/CreateSharedAssetModal';
import { DeleteConfirmModal } from '@/components/modals/DeleteConfirmModal';

export default function HostSettingsPage() {
  const { locationId, location, refetchLocations } = useHostLocation();

  const [merchantToken, setMerchantToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [allowOnline, setAllowOnline] = useState(true);
  const [allowManual, setAllowManual] = useState(true);
  const [allowDeposit, setAllowDeposit] = useState(true);
  const [depositPercent, setDepositPercent] = useState('30');
  const [freeCancellationHours, setFreeCancellationHours] = useState('24');
  const [cancellationPolicyText, setCancellationPolicyText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [isCreateAssetOpen, setIsCreateAssetOpen] = useState(false);
  const [deleteAssetId, setDeleteAssetId] = useState<string | null>(null);

  useEffect(() => {
    if (location) {
      setAllowOnline(location.allowOnlineBooking ?? true);
      setAllowManual(location.allowManualBooking ?? true);
      setAllowDeposit(location.allowDeposit ?? true);
      setDepositPercent(String(location.depositPercent ?? 30));
      setFreeCancellationHours(String(location.freeCancellationHours ?? 24));
      setCancellationPolicyText(location.cancellationPolicyText ?? '');
      if (location.paymentMerchantToken) {
        setMerchantToken(location.paymentMerchantToken);
      }
    }
  }, [location]);

  const { data: sharedAssets = [], refetch: refetchAssets } = useQuery({
    queryKey: ['host-shared-assets', locationId],
    queryFn: async () => {
      if (!locationId) return [];
      try {
        const res = await adminApi.getSharedAssets(locationId);
        return Array.isArray(res) ? res : [];
      } catch {
        return [];
      }
    },
  });

  const assetList = sharedAssets;

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allowOnline && !allowManual) {
      toast.error('Необхідно увімкнути хоча б один спосіб бронювання (онлайн-оплату або бронювання за запитом)');
      return;
    }
    setIsSaving(true);
    try {
      await adminApi.updateLocation(locationId, {
        paymentMerchantToken: merchantToken,
        allowOnlineBooking: allowOnline,
        allowManualBooking: allowManual,
        allowDeposit,
        depositPercent: Number(depositPercent),
        freeCancellationHours: Number(freeCancellationHours),
        cancellationPolicyText: cancellationPolicyText.trim(),
      });
      toast.success('Налаштування комплексу збережено');
      refetchLocations();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Не вдалося зберегти налаштування комплексу');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDeleteAsset = async () => {
    if (!deleteAssetId) return;
    try {
      await adminApi.deleteSharedAsset(deleteAssetId);
      toast.success('Спільний фізичний ресурс видалено');
      setDeleteAssetId(null);
      refetchAssets();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Не вдалося видалити ресурс');
      setDeleteAssetId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="pb-5 border-b border-[#1A1A1E]/10">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1A1E]">Налаштування та ФОП</h1>
        <p className="text-sm text-stone-600 mt-1">
          Підключення власного еквайрингу Monobank, правила передоплати та керування фізичними чашами (Shared Assets)
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Monobank FOP Acquiring */}
        <Card className="border border-[#1A1A1E]/10 bg-white shadow-xs rounded-2xl">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-lg font-bold flex items-center gap-2.5 text-[#1A1A1E]">
                <CreditCard className="h-5 w-5 text-[#C09A18]" />
                <span>Власний еквайринг Monobank (ФОП)</span>
              </CardTitle>
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-xs">
                Доступно без комісії
              </Badge>
            </div>
            <CardDescription className="text-stone-500">
              Кошти гостей за онлайн-бронювання зараховуються напряму на ваш розрахунковий рахунок ФОП
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Токен інтернет-еквайрингу Monobank (X-Token)
              </label>
              <div className="relative">
                <Input
                  type={showToken ? 'text' : 'password'}
                  placeholder="Введіть X-Token з кабінету еквайрингу Monobank..."
                  value={merchantToken}
                  onChange={(e) => setMerchantToken(e.target.value)}
                  className="font-mono text-xs pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowToken(!showToken)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#1A1A1E] cursor-pointer"
                  title={showToken ? 'Приховати токен' : 'Показати токен'}
                >
                  {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4 text-[#C09A18]" />}
                </button>
              </div>
              <p className="text-[11px] text-stone-500 mt-1.5">
                Отримати X-Token можна у веб-кабінеті Monobank (web.monobank.ua) у розділі «Інтернет-еквайринг».
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Checkout Policies */}
        <Card className="border border-[#1A1A1E]/10 bg-white shadow-xs rounded-2xl">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2.5 text-[#1A1A1E]">
              <PhoneCall className="h-5 w-5 text-[#C09A18]" />
              <span>Політика підтвердження та завдатку</span>
            </CardTitle>
            <CardDescription className="text-stone-500">
              Налаштуйте способи оплати, доступні гостям на сторінці чекауту комплексу «{location?.name || 'Локація'}»
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <label className="flex items-start gap-3 p-4 rounded-xl border border-[#1A1A1E]/10 hover:bg-[#F5F5F7] cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={allowOnline}
                onChange={(e) => setAllowOnline(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded-sm accent-[#C09A18] focus:ring-[#C09A18]"
              />
              <div className="flex-1">
                <span className="text-sm font-bold text-[#1A1A1E]">
                  Дозволити миттєву онлайн-оплату карткою (WayForPay / Monobank)
                </span>
                <p className="text-xs text-stone-500 mt-0.5">
                  Гість оплачує замовлення карткою одразу під час чекауту. Календар блокується автоматично.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-4 rounded-xl border border-[#1A1A1E]/10 hover:bg-[#F5F5F7] cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={allowManual}
                onChange={(e) => setAllowManual(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded-sm accent-[#C09A18] focus:ring-[#C09A18]"
              />
              <div>
                <span className="text-sm font-bold text-[#1A1A1E]">
                  Дозволити бронювання за запитом (без обов'язкової передоплати)
                </span>
                <p className="text-xs text-stone-500 mt-0.5">
                  Гість оформлює заявку без введення даних картки. Ви можете підтвердити вручну або скинути персональне посилання на оплату.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-4 rounded-xl border border-[#1A1A1E]/10 hover:bg-[#F5F5F7] cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={allowDeposit}
                onChange={(e) => setAllowDeposit(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded-sm accent-[#C09A18] focus:ring-[#C09A18]"
              />
              <div className="flex-1">
                <span className="text-sm font-bold text-[#1A1A1E]">
                  Дозволити частковий завдаток онлайн
                </span>
                <p className="text-xs text-stone-500 mt-0.5">
                  Гість сплачує фіксований відсоток онлайн при бронюванні, а решту суми — при заселенні на локації.
                </p>
              </div>
            </label>

            {allowDeposit && (
              <div className="pl-7 max-w-xs">
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  Розмір завдатку (%)
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min={10}
                    max={90}
                    value={depositPercent}
                    onChange={(e) => setDepositPercent(e.target.value)}
                    className="tabular-nums font-bold"
                  />
                  <span className="text-sm font-bold text-stone-600">%</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Cancellation Policy */}
        <Card className="border border-[#1A1A1E]/10 bg-white shadow-xs rounded-2xl">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2.5 text-[#1A1A1E]">
              <ShieldCheck className="h-5 w-5 text-[#C09A18]" />
              <span>Політика безкоштовного скасування</span>
            </CardTitle>
            <CardDescription className="text-stone-500">
              За скільки годин до початку відпочинку гість може самостійно скасувати замовлення в електронному квитку
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Термін безкоштовного скасування (годин до початку)
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  max={720}
                  value={freeCancellationHours}
                  onChange={(e) => setFreeCancellationHours(e.target.value)}
                  className="tabular-nums font-bold"
                />
                <span className="text-sm font-bold text-stone-600">годин</span>
              </div>
              <p className="text-[11px] text-stone-500 mt-1">
                Наприклад: 24 (за добу) або 48 (за дві доби). Якщо 0 — гість може скасувати будь-коли.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Текст політики скасування для гостя
              </label>
              <textarea
                rows={3}
                value={cancellationPolicyText}
                onChange={(e) => setCancellationPolicyText(e.target.value)}
                placeholder="Безкоштовне самостійне скасування можливе не пізніше ніж за 24 години до початку заїзду..."
                className="w-full rounded-xl border border-[#1A1A1E]/15 p-3.5 text-xs text-[#1A1A1E] focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/25 bg-white leading-relaxed"
              />
            </div>
          </CardContent>
        </Card>

        <Button
          type="submit"
          disabled={isSaving}
          variant="ochre"
          size="lg"
          className="gap-2 font-bold rounded-xl"
        >
          <Save className="h-4 w-4" />
          <span>{isSaving ? 'Збереження...' : 'Зберегти налаштування'}</span>
        </Button>
      </form>

      {/* Shared Assets Management */}
      <Card className="border border-[#1A1A1E]/10 bg-white shadow-xs rounded-2xl">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2.5 text-[#1A1A1E]">
              <Layers className="h-5 w-5 text-[#C09A18]" />
              <span>Спільні фізичні ресурси (Shared Assets)</span>
            </CardTitle>
            <CardDescription className="text-stone-500">
              Фізичні чаші чанів, купелі або сауни, що можуть одночасно належати будиночку і здаватися окремо
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsCreateAssetOpen(true)}
            className="gap-1.5 border-[#1A1A1E]/15 shrink-0 rounded-xl"
          >
            <Plus className="h-4 w-4 text-[#C09A18]" />
            <span>Додати спільний ресурс</span>
          </Button>
        </CardHeader>

        <CardContent>
          <div className="space-y-3">
            {assetList.length === 0 ? (
              <div className="p-8 text-center text-xs text-stone-500 border border-dashed border-[#1A1A1E]/15 rounded-xl bg-[#F5F5F7]">
                Спільні ресурси ще не створені. Додайте спільну чашу, якщо один чан використовується кількома котеджами.
              </div>
            ) : (
              assetList.map((asset) => (
                <div
                  key={asset.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#1A1A1E]/10 bg-[#F5F5F7] p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#1A1A1E]">{asset.name}</span>
                      <span className="font-mono text-[11px] text-stone-400">
                        #{asset.id.slice(0, 8)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-stone-600">
                      {asset.accommodations && asset.accommodations.length > 0 && (
                        <Badge variant="secondary" className="bg-[#ECECEE] text-[#1A1A1E] font-medium">
                          Будиночки: {asset.accommodations.map((a) => a.name).join(', ')}
                        </Badge>
                      )}
                      {asset.services && asset.services.length > 0 && (
                        <Badge variant="secondary" className="bg-[#1A1A1E] text-[#C09A18] font-bold">
                          Послуги: {asset.services.map((s) => s.name).join(', ')}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteAssetId(asset.id)}
                    className="text-red-700 hover:bg-red-50 self-end sm:self-center rounded-xl"
                  >
                    <Trash2 className="h-4 w-4 mr-1 text-red-500" />
                    <span>Видалити</span>
                  </Button>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <CreateSharedAssetModal
        isOpen={isCreateAssetOpen}
        onOpenChange={setIsCreateAssetOpen}
        locationId={locationId}
        onSuccess={() => refetchAssets()}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deleteAssetId)}
        onOpenChange={(open) => {
          if (!open) setDeleteAssetId(null);
        }}
        title="Видалити спільний ресурс?"
        description="Якщо видалити цей фізичний ресурс, прив'язані до нього будиночки та чани більше не матимуть перехресного блокування слотів."
        onConfirm={handleConfirmDeleteAsset}
      />
    </div>
  );
}
