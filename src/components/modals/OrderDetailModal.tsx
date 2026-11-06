'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { OrderResponse } from '@/lib/types';
import {
  Calendar,
  Clock,
  Phone,
  Mail,
  User,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
  Home,
  Layers,
  CreditCard,
  Loader2,
  Link,
} from 'lucide-react';
import { toast } from 'sonner';

export type Order = OrderResponse;

export interface OrderDetailModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order | null;
  onConfirmOrder?: (orderId: string) => Promise<void>;
  onMarkPaid?: (orderId: string) => Promise<void> | void;
  onCancelOrder?: (orderId: string) => Promise<void>;
  onOpenAddService?: (order: Order) => void;
  onApproveRefund?: (orderId: string) => Promise<void> | void;
  onRejectRefund?: (orderId: string) => Promise<void> | void;
}

const formatCurrency = (amount: number): string => {
  return `${amount.toLocaleString('uk-UA')} ₴`;
};

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('uk-UA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

const formatDateTime = (dateStr?: string): string => {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return d.toLocaleString('uk-UA', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
};

const calculateNights = (start?: string, end?: string): number => {
  if (!start || !end) return 1;
  try {
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  } catch {
    return 1;
  }
};

export function OrderDetailModal({
  isOpen,
  onOpenChange,
  order,
  onConfirmOrder,
  onMarkPaid,
  onCancelOrder,
  onOpenAddService,
  onApproveRefund,
  onRejectRefund,
}: OrderDetailModalProps) {
  const [isConfirming, setIsConfirming] = React.useState(false);
  const [isCancelling, setIsCancelling] = React.useState(false);
  const [isRefunding, setIsRefunding] = React.useState(false);

  if (!order) return null;

  const isPendingApproval =
    order.status === 'PENDING_CONFIRMATION' ||
    (order.status as string) === 'PENDING_APPROVAL' ||
    order.status === 'PENDING_PAYMENT';

  const isConfirmedOrPaid =
    order.status === 'CONFIRMED' ||
    order.status === 'COMPLETED' ||
    order.paymentStatus === 'PAID';

  const isCancelled = order.status === 'CANCELLED';

  const handleConfirm = async () => {
    if (!onConfirmOrder) return;
    setIsConfirming(true);
    try {
      await onConfirmOrder(order.id);
    } catch (error) {
      console.warn('Failed to confirm order:', error);
    } finally {
      setIsConfirming(false);
    }
  };

  const handleCancel = async () => {
    if (!onCancelOrder) return;
    setIsCancelling(true);
    try {
      await onCancelOrder(order.id);
    } catch (error) {
      console.warn('Failed to cancel order:', error);
    } finally {
      setIsCancelling(false);
    }
  };

  const renderStatusBadge = () => {
    const status = (order.status as string)?.toUpperCase();
    if (status === 'CONFIRMED') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C09A18]/15 px-2.5 py-1 text-xs font-semibold text-[#8F7210] ring-1 ring-inset ring-[#C09A18]/30">
          <CheckCircle2 className="h-3.5 w-3.5" /> Підтверджено
        </span>
      );
    }
    if (status === 'PENDING_CONFIRMATION' || status === 'PENDING_APPROVAL') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
          <Clock className="h-3.5 w-3.5" /> Очікує підтвердження
        </span>
      );
    }
    if (status === 'PENDING_PAYMENT') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-50 px-2.5 py-1 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/20">
          <Clock className="h-3.5 w-3.5" /> Очікує оплати
        </span>
      );
    }
    if (status === 'CANCELLED') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-600/20">
          <XCircle className="h-3.5 w-3.5" /> Скасовано
        </span>
      );
    }
    if (status === 'COMPLETED') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-600/20">
          <CheckCircle2 className="h-3.5 w-3.5" /> Завершено
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700 ring-1 ring-inset ring-stone-600/20">
        <AlertCircle className="h-3.5 w-3.5" /> {order.status}
      </span>
    );
  };

  const renderPaymentBadge = () => {
    switch (order.paymentStatus) {
      case 'PAID':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#C09A18]/15 px-2.5 py-0.5 text-xs font-semibold text-[#8F7210] border border-[#C09A18]/30">
            Повністю сплачено
          </span>
        );
      case 'DEPOSIT_PAID':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2 py-0.5 text-xs font-medium text-teal-800">
            Депозит сплачено
          </span>
        );
      case 'PARTIALLY_PAID':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800">
            Частково сплачено
          </span>
        );
      case 'REFUNDED':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-800">
            Кошти повернуто
          </span>
        );
      case 'FAILED':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
            Помилка оплати
          </span>
        );
      case 'UNPAID':
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700">
            Не сплачено
          </span>
        );
    }
  };

  const items = order.items || [];
  const shortId = order.id ? order.id.slice(0, 8).toUpperCase() : '------';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-stone-50/50">
        {/* Header */}
        <DialogHeader className="border-b border-stone-200 bg-white px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pr-6">
            <div className="flex items-center gap-2.5">
              <DialogTitle className="text-xl font-bold tracking-tight text-stone-900">
                Замовлення <span className="font-mono text-stone-600 font-semibold">#{shortId}</span>
              </DialogTitle>
              {renderStatusBadge()}
            </div>
          </div>
          <DialogDescription className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
            {order.createdAt && (
              <span>Створено: {formatDateTime(order.createdAt)}</span>
            )}
            {order.expiresAt && isPendingApproval && (
              <span className="text-amber-600 font-medium">
                Діє до: {formatDateTime(order.expiresAt)}
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {order.refundStatus === 'REQUESTED' && (
            <section className="rounded-xl border-2 border-amber-300 bg-amber-50/80 p-4 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                Запит на скасування та повернення коштів
              </div>
              <p className="mt-1 text-xs text-amber-800">
                Гість подав запит на скасування цього замовлення.
              </p>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200">
                  <span className="text-stone-500 font-medium block">Сума до повернення:</span>
                  <span className="font-bold text-amber-900 text-sm">{formatCurrency(order.refundAmount || 0)}</span>
                </div>
                <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200">
                  <span className="text-stone-500 font-medium block">Дата запиту:</span>
                  <span className="font-semibold text-stone-800">{formatDateTime(order.refundRequestedAt || undefined)}</span>
                </div>
              </div>
              {order.refundReason && (
                <div className="mt-2.5 bg-white/80 p-2.5 rounded-lg border border-amber-200 text-xs">
                  <span className="text-stone-500 font-medium block">Причина гостя:</span>
                  <p className="text-stone-800 italic mt-0.5">«{order.refundReason}»</p>
                </div>
              )}
            </section>
          )}

          {/* Guest Information */}
          <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
              <User className="h-4 w-4 text-stone-400" />
              Контактні дані гостя
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs text-stone-400">Ім&apos;я гостя</p>
                <p className="text-sm font-semibold text-stone-900">
                  {order.guestName || 'Не вказано'}
                </p>
              </div>

              {order.guestPhone && (
                <div>
                  <p className="text-xs text-stone-400">Телефон</p>
                  <a
                    href={`tel:${order.guestPhone}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C09A18] hover:text-[#A88512] hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {order.guestPhone}
                  </a>
                </div>
              )}

              {order.guestEmail && (
                <div>
                  <p className="text-xs text-stone-400">Email</p>
                  <a
                    href={`mailto:${order.guestEmail}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 hover:text-stone-900 hover:underline break-all"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {order.guestEmail}
                  </a>
                </div>
              )}

              {order.bookingType && (
                <div>
                  <p className="text-xs text-stone-400">Тип бронювання</p>
                  <p className="text-sm font-medium text-stone-700">
                    {order.bookingType === 'MANUAL_CONFIRMATION'
                      ? 'Підтвердження адміністратором'
                      : 'Онлайн оплата'}
                  </p>
                </div>
              )}
            </div>

            {order.notes && (
              <div className="mt-3.5 border-t border-stone-100 pt-3">
                <div className="flex items-center gap-1.5 text-xs text-stone-400">
                  <FileText className="h-3.5 w-3.5" />
                  Коментар до замовлення:
                </div>
                <p className="mt-1 rounded-lg bg-stone-50 p-2.5 text-sm text-stone-700 italic border border-stone-150">
                  &ldquo;{order.notes}&rdquo;
                </p>
              </div>
            )}
          </section>

          {/* Order Items */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <Layers className="h-4 w-4 text-stone-400" />
                Склад замовлення ({items.length})
              </h4>
            </div>

            {items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-200 p-6 text-center text-sm text-stone-400">
                Немає доданих позицій
              </div>
            ) : (
              <div className="space-y-2.5">
                {items.map((item, index) => {
                  const isAccommodation =
                    item.type === 'ACCOMMODATION' || Boolean(item.accommodationId) || Boolean(item.accommodation);
                  const title = isAccommodation
                    ? item.accommodation?.name || 'Проживання'
                    : item.service?.name || 'Послуга';

                  const guests = item.guestsCount ?? item.guestCount;
                  const nights = isAccommodation
                    ? calculateNights(item.startDate, item.endDate)
                    : null;

                  return (
                    <div
                      key={item.id || index}
                      className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs transition-colors"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {isAccommodation ? (
                              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#C09A18]/15 text-[#8F7210]">
                                <Home className="h-3.5 w-3.5" />
                              </span>
                            ) : (
                              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#ECECEE] text-[#1A1A1E]">
                                <Clock className="h-3.5 w-3.5" />
                              </span>
                            )}
                            <h5 className="font-semibold text-stone-900 text-sm">
                              {title}
                            </h5>
                            <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                              {isAccommodation ? 'Будиночок' : 'Послуга'}
                            </span>
                          </div>

                          {/* Specific metadata */}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 pt-0.5">
                            {isAccommodation ? (
                              <>
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="h-3.5 w-3.5 text-stone-400" />
                                  {formatDate(item.startDate)} → {formatDate(item.endDate)}
                                </span>
                                {nights && (
                                  <span className="font-medium text-stone-700">
                                    {nights} {nights === 1 ? 'ніч' : nights < 5 ? 'ночі' : 'ночей'}
                                  </span>
                                )}
                              </>
                            ) : (
                              <>
                                {item.startDate && (
                                  <span className="inline-flex items-center gap-1">
                                    <Calendar className="h-3.5 w-3.5 text-stone-400" />
                                    {formatDate(item.startDate)}
                                  </span>
                                )}
                                {(item.startTime || item.endTime) && (
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5 text-stone-400" />
                                    {item.startTime}
                                    {item.endTime ? ` - ${item.endTime}` : ''}
                                  </span>
                                )}
                              </>
                            )}

                            {guests && guests > 0 && (
                              <span className="inline-flex items-center gap-1 text-stone-500">
                                <User className="h-3.5 w-3.5 text-stone-400" />
                                {guests} {guests === 1 ? 'гість' : guests < 5 ? 'гості' : 'гостей'}
                              </span>
                            )}
                          </div>

                          {/* Service options / add-ons */}
                          {item.selectedOptions && item.selectedOptions.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5 pt-1">
                              {item.selectedOptions.map((opt) => (
                                <span
                                  key={opt.id}
                                  className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-700"
                                >
                                  {opt.serviceOption?.name || 'Опція'}:
                                  <span className="font-medium tabular-nums">
                                    +{formatCurrency(opt.price)}
                                  </span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="text-right sm:self-center">
                          <span className="font-mono text-base font-semibold text-stone-900 tabular-nums">
                            {formatCurrency(item.price)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Financial Summary */}
          <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center justify-between border-b border-stone-100 pb-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <CreditCard className="h-4 w-4 text-stone-400" />
                Фінансовий підсумок
              </div>
              <div>{renderPaymentBadge()}</div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-stone-600">
                <span>Загальна сума</span>
                <span className="font-mono text-base font-bold text-stone-900 tabular-nums">
                  {formatCurrency(order.totalPrice)}
                </span>
              </div>

              {(order.depositAmount > 0 || order.paymentType === 'DEPOSIT') && (
                <div className="flex items-center justify-between text-stone-600 pt-1 border-t border-stone-100">
                  <span className="flex items-center gap-1.5">
                    Розмір депозиту
                    <span className="rounded bg-teal-50 px-1.5 py-0.2 text-[10px] font-semibold text-teal-700">
                      Передоплата
                    </span>
                  </span>
                  <span className="font-mono font-medium text-teal-800 tabular-nums">
                    {formatCurrency(order.depositAmount)}
                  </span>
                </div>
              )}

              {order.depositAmount > 0 && order.paymentStatus === 'DEPOSIT_PAID' && (
                <div className="flex items-center justify-between text-stone-500 text-xs">
                  <span>До сплати при заселенні:</span>
                  <span className="font-mono font-medium tabular-nums">
                    {formatCurrency(Math.max(0, order.totalPrice - order.depositAmount))}
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Footer Actions */}
        <DialogFooter className="flex-col gap-2 border-t border-stone-200 bg-white px-6 py-4 sm:flex-row sm:justify-between">
          <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row sm:items-center">
            {/* Cancellation button for confirmed or active orders */}
            {isConfirmedOrPaid && onCancelOrder && !isCancelled && (
              <button
                type="button"
                onClick={handleCancel}
                disabled={isCancelling}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 hover:border-rose-300 disabled:opacity-50"
              >
                {isCancelling ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                Скасувати бронювання
              </button>
            )}

            {/* Reject button for pending approval */}
            {isPendingApproval && onCancelOrder && (
              <button
                type="button"
                onClick={handleCancel}
                disabled={isCancelling || isConfirming}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
              >
                {isCancelling ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                Відхилити
              </button>
            )}
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            {/* Refund actions */}
            {order.refundStatus === 'REQUESTED' && onApproveRefund && (
              <button
                type="button"
                onClick={async () => {
                  setIsRefunding(true);
                  try {
                    await onApproveRefund(order.id);
                    onOpenChange(false);
                  } finally {
                    setIsRefunding(false);
                  }
                }}
                disabled={isRefunding}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C09A18] hover:bg-[#A88512] px-5 py-2.5 text-sm font-semibold text-[#1A1A1E] shadow-xs cursor-pointer"
              >
                {isRefunding ? <Loader2 className="h-4 w-4 animate-spin text-[#1A1A1E]" /> : <CheckCircle2 className="h-4 w-4" />}
                Схвалити повернення ({formatCurrency(order.refundAmount || 0)})
              </button>
            )}

            {order.refundStatus === 'REQUESTED' && onRejectRefund && (
              <button
                type="button"
                onClick={async () => {
                  setIsRefunding(true);
                  try {
                    await onRejectRefund(order.id);
                    onOpenChange(false);
                  } finally {
                    setIsRefunding(false);
                  }
                }}
                disabled={isRefunding}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                Відхилити запит
              </button>
            )}

            {/* Copy payment link */}
            {!isCancelled && order.paymentStatus !== 'PAID' && (order.publicToken || order.cancellationSecretToken) && (
              <button
                type="button"
                onClick={() => {
                  const token = order.publicToken || order.cancellationSecretToken;
                  const payUrl = `${window.location.origin}/booking/${token}?pay=true`;
                  navigator.clipboard.writeText(payUrl);
                  toast.success('Посилання на оплату скопійовано! Надішліть його гостю.');
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C09A18]/40 bg-[#C09A18]/10 px-4 py-2.5 text-sm font-semibold text-[#8F7210] hover:bg-[#C09A18]/20 transition-colors cursor-pointer"
              >
                <Link className="h-4 w-4 text-[#C09A18]" />
                Скопіювати посилання на оплату
              </button>
            )}

            {/* Mark paid manually */}
            {!isCancelled && order.paymentStatus !== 'PAID' && onMarkPaid && (
              <button
                type="button"
                onClick={async () => {
                  await onMarkPaid(order.id);
                  onOpenChange(false);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#1A1A1E]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#1A1A1E] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
              >
                <CreditCard className="h-4 w-4 text-[#C09A18]" />
                Підтвердити оплату (Готівка / IBAN)
              </button>
            )}

            {/* Add service button for confirmed or paid orders */}
            {isConfirmedOrPaid && onOpenAddService && !isCancelled && order.refundStatus !== 'REQUESTED' && (
              <button
                type="button"
                onClick={() => onOpenAddService(order)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm font-semibold text-stone-800 transition-colors hover:bg-stone-100 active:bg-stone-200"
              >
                <Plus className="h-4 w-4 text-stone-600" />
                Додати послугу до чеку
              </button>
            )}

            {/* Confirm button for pending approval */}
            {isPendingApproval && onConfirmOrder && (
              <button
                type="button"
                onClick={handleConfirm}
                disabled={isConfirming || isCancelling}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C09A18] hover:bg-[#A88512] px-5 py-2.5 text-sm font-semibold text-[#1A1A1E] shadow-xs transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                {isConfirming ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#1A1A1E]" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Підтвердити замовлення
              </button>
            )}

            {/* Fallback close button when no primary positive action */}
            {!isPendingApproval && (!isConfirmedOrPaid || isCancelled) && (
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
              >
                Закрити
              </button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
export default OrderDetailModal;