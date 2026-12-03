import { statusColor, statusLabel } from '@/lib/format';
import { RegStatus } from '@/lib/types';

export default function StatusBadge({ status }: { status: RegStatus }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusColor[status]}`}>
      {statusLabel[status]}
    </span>
  );
}
