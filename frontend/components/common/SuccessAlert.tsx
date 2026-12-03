interface SuccessAlertProps {
  title?: string;
  message: string;
}

export function SuccessAlert({ title = "Success", message }: SuccessAlertProps) {
  return (
    <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950">
      <div className="flex gap-3">
        <div className="text-green-600 dark:text-green-400">✓</div>
        <div className="flex-1">
          <h3 className="font-semibold text-green-900 dark:text-green-100">
            {title}
          </h3>
          <p className="text-sm text-green-700 dark:text-green-300 mt-1">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}
