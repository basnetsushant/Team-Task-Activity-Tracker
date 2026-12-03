interface ErrorAlertProps {
  title?: string;
  message: string;
}

export function ErrorAlert({ title = "Error", message }: ErrorAlertProps) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
      <div className="flex gap-3">
        <div className="text-red-600 dark:text-red-400">⚠️</div>
        <div className="flex-1">
          <h3 className="font-semibold text-red-900 dark:text-red-100">
            {title}
          </h3>
          <p className="text-sm text-red-700 dark:text-red-300 mt-1">
            {message}
          </p>
          <p className="text-xs text-red-600 dark:text-red-400 mt-2">
            Try refreshing the page or contact support if the problem persists.
          </p>
        </div>
      </div>
    </div>
  );
}
