import { Check } from 'lucide-react';

interface BookingStepperProps {
  currentStep: 1 | 2 | 3;
}

const STEPS = [
  { number: 1, label: 'Seats & Time' },
  { number: 2, label: 'Your Details' },
  { number: 3, label: 'Payment' },
] as const;

export function BookingStepper({ currentStep }: BookingStepperProps) {
  return (
    <div
      aria-label="Booking progress"
      className="flex items-center gap-1.5 sm:gap-2 flex-wrap text-[11.5px] sm:text-[12px] font-semibold"
    >
      {STEPS.map((step, idx) => {
        const isCompleted = step.number < currentStep;
        const isActive = step.number === currentStep;

        return (
          <div key={step.number} className="inline-flex items-center gap-1.5 sm:gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full transition-colors ${
                isActive
                  ? 'bg-[#0D1F52] text-white shadow-xs'
                  : isCompleted
                    ? 'bg-[#EEF2FF] text-[#1E3A8A]'
                    : 'bg-[#ECEFF6] text-[#64748B]'
              }`}
            >
              {isCompleted ? (
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              ) : (
                <span className="font-tabular">{step.number}</span>
              )}
              <span>{step.label}</span>
            </span>
            {idx < STEPS.length - 1 && (
              <span className="text-[#94A3B8] select-none" aria-hidden="true">
                →
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
