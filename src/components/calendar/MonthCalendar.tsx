import * as React from 'react';
import { ChevronLeft, ChevronRight, Moon, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NoiseRecord } from '@/types';
import {
  getCalendarDays,
  isInMonth,
  isToday as isTodayFn,
  nextMonth as nextMonthFn,
  prevMonth as prevMonthFn,
  formatMonthTitle,
  getWeekdayNames,
  formatDate,
  hasNightNoiseInDay,
  calculateDensityLevels,
  groupRecordsByDate,
} from '@/utils/dateUtils';
import { DayEventsPopover } from './DayEventsPopover';

export interface MonthCalendarProps {
  records: NoiseRecord[];
  className?: string;
  onRecordClick?: (recordId: string) => void;
  onJumpToDay?: (date: string) => void;
}

const densityBgClasses: Record<number, string> = {
  0: 'bg-transparent',
  1: 'bg-primary/10 hover:bg-primary/15',
  2: 'bg-primary/25 hover:bg-primary/30',
  3: 'bg-primary/40 hover:bg-primary/45',
  4: 'bg-primary/60 hover:bg-primary/65',
};

const densityTextClasses: Record<number, string> = {
  0: 'text-slate-700',
  1: 'text-primary/80',
  2: 'text-primary/90',
  3: 'text-white',
  4: 'text-white',
};

export const MonthCalendar: React.FC<MonthCalendarProps> = ({
  records,
  className,
  onRecordClick,
  onJumpToDay,
}) => {
  const [currentMonth, setCurrentMonth] = React.useState<Date>(new Date());
  const [popoverDate, setPopoverDate] = React.useState<string | null>(null);
  const [popoverOpen, setPopoverOpen] = React.useState(false);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const calendarDays = React.useMemo(
    () => getCalendarDays(year, month),
    [year, month],
  );

  const weekdayNames = React.useMemo(() => getWeekdayNames(), []);

  const groupedRecords = React.useMemo(
    () => groupRecordsByDate(records),
    [records],
  );

  const densityLevels = React.useMemo(
    () => calculateDensityLevels(records),
    [records],
  );

  const handlePrevMonth = () => {
    setCurrentMonth((prev) => prevMonthFn(prev));
  };

  const handleNextMonth = () => {
    setCurrentMonth((prev) => nextMonthFn(prev));
  };

  const handleDayClick = (dateStr: string) => {
    setPopoverDate(dateStr);
    setPopoverOpen(true);
  };

  const handleClosePopover = () => {
    setPopoverOpen(false);
    setPopoverDate(null);
  };

  const handleJumpToDay = (date: string) => {
    handleClosePopover();
    onJumpToDay?.(date);
  };

  const popoverRecords = React.useMemo(() => {
    if (!popoverDate) return [];
    return groupedRecords[popoverDate] ?? [];
  }, [popoverDate, groupedRecords]);

  return (
    <div className={cn('relative', className)}>
      <div className="card-base overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-slate-900 font-serif">
              {formatMonthTitle(currentMonth)}
            </h3>
            <span className="text-xs text-slate-400">
              月历视图
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              className={cn(
                'inline-flex items-center justify-center w-9 h-9 rounded-lg',
                'text-slate-500 hover:text-slate-700 hover:bg-slate-100',
                'transition-colors duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
              )}
              aria-label="上个月"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentMonth(new Date())}
              className={cn(
                'inline-flex items-center justify-center h-9 px-3 rounded-lg',
                'text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100',
                'transition-colors duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
              )}
            >
              今天
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              className={cn(
                'inline-flex items-center justify-center w-9 h-9 rounded-lg',
                'text-slate-500 hover:text-slate-700 hover:bg-slate-100',
                'transition-colors duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
              )}
              aria-label="下个月"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-3 pt-3 pb-4">
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekdayNames.map((name, idx) => (
            <div
              key={name}
              className={cn(
                'text-center text-xs font-medium py-1.5',
                idx >= 5 ? 'text-slate-400' : 'text-slate-500',
              )}
            >
              {name}
            </div>
          ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((date, idx) => {
              const dateStr = formatDate(date);
              const inMonth = isInMonth(date, year, month);
              const isToday = isTodayFn(date);
              const dayRecords = groupedRecords[dateStr] ?? [];
              const hasRecords = dayRecords.length > 0;
              const density = densityLevels.get(dateStr) ?? 0;
              const hasNight = hasNightNoiseInDay(dayRecords);
              const isWeekend = idx % 7 >= 5;

              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => inMonth ? handleDayClick(dateStr) : undefined}
                  className={cn(
                    'relative aspect-square flex flex-col items-center justify-center rounded-lg',
                    'transition-all duration-150',
                    inMonth
                      ? hasRecords
                        ? cn(
                          densityBgClasses[density],
                          'cursor-pointer',
                        )
                        : 'hover:bg-slate-50 cursor-pointer'
                      : 'cursor-default opacity-40',
                  )}
                  disabled={!inMonth}
                >
                  <span
                    className={cn(
                      'text-sm font-medium leading-none',
                      inMonth
                        ? hasRecords
                          ? densityTextClasses[density]
                          : isWeekend
                          ? 'text-slate-400'
                          : 'text-slate-600'
                        : 'text-slate-300',
                      isToday &&
                        !hasRecords &&
                        'text-primary',
                    )}
                  >
                    {date.getDate()}
                  </span>

                  {isToday && (
                    <span
                      className={cn(
                        'absolute bottom-1.5 w-1 h-1 rounded-full bg-primary',
                        hasRecords && density >= 3 && 'bg-white',
                      )}
                    />
                  )}

                  {hasRecords && !isToday && (
                    <span
                    className={cn(
                      'absolute bottom-1.5 flex items-center gap-0.5',
                    )}
                  >
                    {hasNight && (
                      <Moon
                        className={cn(
                          'w-2.5 h-2.5',
                          density >= 3 ? 'text-white/90' : 'text-indigo-500',
                        )}
                      />
                    )}
                    {dayRecords.length > 1 && !hasNight && (
                      <Volume2
                        className={cn(
                          'w-2.5 h-2.5',
                          density >= 3 ? 'text-white/90' : 'text-primary/70',
                        )}
                      />
                    )}
                  </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5" />
              <span>噪音密度：</span>
            </span>
            <div className="flex items-center gap-1">
              <span className="w-4 h-4 rounded bg-slate-100 border border-slate-200" />
              <span className="w-4 h-4 rounded bg-primary/10" />
              <span className="w-4 h-4 rounded bg-primary/25" />
              <span className="w-4 h-4 rounded bg-primary/40" />
              <span className="w-4 h-4 rounded bg-primary/60" />
            </div>
            <span className="text-slate-400">少 → 多</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Moon className="w-3.5 h-3.5 text-indigo-500" />
              <span>夜间噪音</span>
            </span>
          </div>
        </div>
      </div>

      <DayEventsPopover
        open={popoverOpen}
        date={popoverDate}
        records={popoverRecords}
        onClose={handleClosePopover}
        onViewDetail={onRecordClick}
        onJumpToDay={onJumpToDay}
      />
    </div>
  );
};

MonthCalendar.displayName = 'MonthCalendar';

export default MonthCalendar;
