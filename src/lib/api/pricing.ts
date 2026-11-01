import { apiClient } from './apiClient';
import { CalculatePricingDto, PricingCalculationResponse } from '../types';
import { SHALASH_IDS } from '../mocks/demoData';

const DEMO_ACC_MAP: Record<string, string> = {
  'demo-dome-1': SHALASH_IDS.house1,
  '0aaadfc6-1d16-4eb2-987b-a6da76e7efcb': SHALASH_IDS.house1,
  'demo-dome-2': SHALASH_IDS.house2,
  '9b8de6c4-d6b5-440b-bd9b-5321969222f5': SHALASH_IDS.house2,
  'demo-chalet-1': SHALASH_IDS.house1,
  '71cc71f9-bc40-46df-97cf-b130601449d6': SHALASH_IDS.house1,
};

export const pricingApi = {
  // 3.1. Попередній розрахунок проживання
  calculateAccommodation: async (
    dto: CalculatePricingDto
  ): Promise<PricingCalculationResponse> => {
    const resolvedAccId = DEMO_ACC_MAP[dto.accommodationId] || dto.accommodationId;
    const payload = {
      accommodationId: resolvedAccId,
      checkIn: dto.checkIn || dto.checkInDate,
      checkOut: dto.checkOut || dto.checkOutDate,
      guestCount: Number(dto.guestCount ?? dto.guestsCount ?? 1),
    };

    const res = await apiClient.post<any>(
      '/pricing/calculate/accommodation',
      payload
    );
    const d = res.data;

    const finalPrice = Number(d.finalPrice ?? d.totalPrice ?? 0);
    return {
      basePriceTotal: Number(d.basePriceTotal ?? d.baseNightsTotal ?? 0),
      extraGuestsFee: Number(d.extraGuestsFee ?? d.extraGuestsTotal ?? 0),
      discountAmount: Number(d.discountAmount ?? d.totalDiscount ?? 0),
      finalPrice,
      nightsCount: Number(d.nightsCount ?? d.days?.length ?? 1),
      depositAmount: Number(d.depositAmount ?? Math.round(finalPrice * 0.3)),
      breakdown: (d.breakdown || d.days || []).map((day: any) => ({
        date: day.date,
        price: Number(day.price ?? day.dayTotal ?? day.appliedPrice ?? 0),
        isWeekend: Boolean(day.isWeekend),
        seasonName: day.seasonName || undefined,
      })),
    };
  },
};
