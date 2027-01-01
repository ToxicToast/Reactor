import { ADMIN_TEXTS } from '../constants/index';

export function DashboardPage() {
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-lg font-semibold">{ADMIN_TEXTS.DASHBOARD_TITLE}</h1>
      <p className="text-sm text-muted-foreground">
        {ADMIN_TEXTS.DASHBOARD_EMPTY}
      </p>
    </section>
  );
}

export default DashboardPage;
