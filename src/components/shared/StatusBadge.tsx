import { Badge } from '@/components/ui/badge';
import { getDeliveryStatusLabel } from '@/lib/utils';
import type { DeliveryStatus } from '@prisma/client';

interface StatusBadgeProps {
  status: DeliveryStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const getVariant = (status: DeliveryStatus) => {
    switch (status) {
      case 'PENDING':
        return 'warning' as const;
      case 'DELIVERED':
        return 'default' as const;
      case 'PICKED_UP':
        return 'success' as const;
      default:
        return 'secondary' as const;
    }
  };

  return (
    <Badge variant={getVariant(status)}>
      {getDeliveryStatusLabel(status)}
    </Badge>
  );
}
