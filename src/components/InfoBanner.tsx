import { IconAlertCircle, IconInfoCircle } from '@tabler/icons-react';
import { Alert, AlertAction, AlertDescription, AlertIcon, AlertTitle } from '@/components/ui/alert';

export function InfoBanner({
  variant = 'info',
  title,
  children,
  action,
}: {
  variant?: 'info' | 'warning' | 'error';
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <Alert variant={variant}>
      <AlertIcon>
        {variant === 'info' ? (
          <IconInfoCircle aria-hidden="true" />
        ) : (
          <IconAlertCircle aria-hidden="true" />
        )}
      </AlertIcon>
      <div className="flex-1">
        <AlertTitle>{title}</AlertTitle>
        {children ? <AlertDescription>{children}</AlertDescription> : null}
      </div>
      {action ? <AlertAction>{action}</AlertAction> : null}
    </Alert>
  );
}
