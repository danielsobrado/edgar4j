import React from 'react';

export interface CoverageSelection {
  start: string;
  end: string;
}

export interface CoverageDay {
  level: number;
  disabled: boolean;
  title: string;
}

export interface CoverageHeatmapGridProps {
  year: number;
  getDay: (date: string) => CoverageDay;
  levelClass: (level: number) => string;
  selection: CoverageSelection | null;
  onSelectionChange: (selection: CoverageSelection | null) => void;
}

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_NUMBERS = Array.from({ length: 31 }, (_, index) => index + 1);

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function ymd(year: number, monthIndex: number, day: number): string {
  const month = String(monthIndex + 1).padStart(2, '0');
  const dayStr = String(day).padStart(2, '0');
  return `${year}-${month}-${dayStr}`;
}

export function todayIso(): string {
  const now = new Date();
  return ymd(now.getFullYear(), now.getMonth(), now.getDate());
}

export function CoverageHeatmapGrid({
  year,
  getDay,
  levelClass,
  selection,
  onSelectionChange,
}: CoverageHeatmapGridProps) {
  const dragAnchorRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    const handleMouseUp = () => {
      dragAnchorRef.current = null;
    };
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const handleMouseDown = (date: string, disabled: boolean) => {
    if (disabled) {
      return;
    }
    dragAnchorRef.current = date;
    onSelectionChange({ start: date, end: date });
  };

  const handleMouseEnter = (date: string, disabled: boolean) => {
    const anchor = dragAnchorRef.current;
    if (!anchor || disabled) {
      return;
    }
    const start = date < anchor ? date : anchor;
    const end = date < anchor ? anchor : date;
    onSelectionChange({ start, end });
  };

  const isSelected = (date: string, disabled: boolean) =>
    Boolean(selection && !disabled && date >= selection.start && date <= selection.end);

  return (
    <div className="overflow-x-auto select-none">
      <div className="inline-block min-w-full">
        <div className="mb-1 flex items-center gap-1">
          <span className="w-9 shrink-0" />
          <div className="grid flex-1 grid-cols-[repeat(31,minmax(0,1fr))] gap-1">
            {DAY_NUMBERS.map((day) => (
              <span
                key={day}
                className="text-center font-mono text-[10px] leading-3 text-gray-400"
              >
                {day === 1 || day % 5 === 0 ? day : ''}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          {MONTH_LABELS.map((label, monthIndex) => {
            const totalDays = daysInMonth(year, monthIndex);
            return (
              <div key={label} className="flex items-center gap-1">
                <span className="w-9 shrink-0 text-xs font-medium text-gray-500">{label}</span>
                <div className="grid flex-1 grid-cols-[repeat(31,minmax(0,1fr))] gap-1">
                  {DAY_NUMBERS.map((day) => {
                    if (day > totalDays) {
                      return <span key={day} className="h-4 w-full" aria-hidden="true" />;
                    }
                    const date = ymd(year, monthIndex, day);
                    const cell = getDay(date);
                    const selected = isSelected(date, cell.disabled);
                    const baseClasses = cell.disabled
                      ? 'bg-gray-50 ring-1 ring-inset ring-gray-200 cursor-not-allowed'
                      : `${levelClass(cell.level)} cursor-pointer`;
                    const selectionClasses = selected ? 'ring-2 ring-inset ring-blue-600' : '';

                    return (
                      <button
                        key={date}
                        type="button"
                        title={cell.title}
                        aria-label={cell.title}
                        disabled={cell.disabled}
                        onMouseDown={() => handleMouseDown(date, cell.disabled)}
                        onMouseEnter={() => handleMouseEnter(date, cell.disabled)}
                        className={`h-4 w-full rounded-sm transition-colors ${baseClasses} ${selectionClasses}`.trim()}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
