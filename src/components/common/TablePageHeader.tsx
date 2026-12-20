import type { ReactNode } from "react";

interface TablePageHeaderProps {
  title: string;
  subtitle?: string;
  actionButton?: ReactNode;
}

const TablePageHeader = ({
  title,
  subtitle,
  actionButton,
}: TablePageHeaderProps) => {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-4 md:mb-6">
      <div>
        <h1 className="text-xl md:text-2xl font-bold">{title}</h1>
        {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
      </div>
      {actionButton && actionButton}
    </div>
  );
};

export default TablePageHeader;
