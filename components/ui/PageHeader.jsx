import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export function PageHeader({ crumbs, title, subtitle, children }) {
  return (
    <div className="border-b border-line bg-panel/40">
      <div className="wrap py-10">
        <Breadcrumbs items={crumbs} />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">{title}</h1>
            {subtitle && <p className="mt-2 max-w-2xl text-muted">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
