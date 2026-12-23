import { CheckCircle2, Circle, Clock, XCircle } from 'lucide-react';
import type { VerificationStatus } from '../types';

export function VerificationBadge({
  status,
  compact = false,
}: {
  status: VerificationStatus;
  compact?: boolean;
}) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#006C4E] dark:text-[#7BD8B1] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{compact ? 'Verified' : 'Verified'}</span>
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9B4500] dark:text-[#FFB68E] whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Pending Review</span>
      </span>
    );
  }
  if (status === 'rejected' || status === 'expired') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#BA1A1A] dark:text-[#FFB4AB] whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{status === 'expired' ? 'Expired' : 'Rejected'}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#44474E] dark:text-[#C4C6CF] whitespace-nowrap">
      <Circle className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>Unverified</span>
    </span>
  );
}
