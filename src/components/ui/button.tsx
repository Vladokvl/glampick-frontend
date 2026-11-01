import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09A18] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer select-none active:scale-[0.98]',
  {
    variants: {
      variant: {
        default: 'bg-[#1A1A1E] text-white shadow-xs hover:bg-[#2D2A26] active:bg-[#111113]',
        ochre: 'bg-[#C09A18] text-[#1A1A1E] font-semibold shadow-xs hover:bg-[#A88512] active:bg-[#92720D]',
        destructive: 'bg-red-600 text-white shadow-xs hover:bg-red-700 active:bg-red-800',
        outline: 'border border-[#1A1A1E]/20 bg-white shadow-2xs hover:bg-[#ECECEE] text-[#1A1A1E]',
        secondary: 'bg-[#ECECEE] text-[#1A1A1E] hover:bg-[#E0E0E4]',
        ghost: 'hover:bg-[#ECECEE] text-[#1A1A1E]',
        link: 'text-[#C09A18] underline-offset-4 hover:underline hover:text-[#A88512]',
        basalt: 'bg-[#1A1A1E] text-white hover:bg-[#2D2A26]',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 rounded-lg px-3 text-xs',
        lg: 'h-11 rounded-xl px-6 text-base font-semibold',
        icon: 'h-9 w-9 rounded-lg',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        suppressHydrationWarning
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
