'use client';

import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Status } from '@/lib/library';
import { StatusDot } from './StatusDot';

const STATUSES: Status[] = ['want', 'trying', 'active', 'archived'];

export function StatusSelect({
  value,
  onChange,
  'aria-label': ariaLabel = 'Status',
}: {
  value: Status;
  onChange: (status: Status) => void;
  'aria-label'?: string;
}) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as Status)}>
      <SelectTrigger aria-label={ariaLabel} className="w-24 md:w-32">
        <StatusDot status={value} />
        <SelectValue />
      </SelectTrigger>
      <SelectPopup>
        {STATUSES.map((status) => (
          <SelectItem key={status} value={status}>
            <StatusDot status={status} />
            {status}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}
