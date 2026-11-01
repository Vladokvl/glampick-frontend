import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#C09A18]',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-[#1A1A1E] text-white shadow-2xs hover:bg-[#2D2A26]',
        ochre: 'border-transparent bg-[#C09A18] text-[#1A1A1E] font-bold shadow-2xs',
        secondary: 'border-transparent bg-[#ECECEE] text-[#1A1A1E] hover:bg-[#E0E0E4]',
        success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
        warning: 'border-amber-200 bg-amber-50 text-amber-800',
        destructive: 'border-red-200 bg-red-50 text-red-800',
        outline: 'text-[#1A1A1E] border-[#1A1A1E]/20 bg-white',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
