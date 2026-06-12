import * as React from 'react';
import { X, Volume2, Clock, Moon, ChevronRight } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import type { NoiseRecord } from '@/types';
import { getNoiseTypeConfig } from '@/constants/noiseTypes';
import { getDurationText, isNightTime } from '@/utils/dateUtils';
import { formatNoiseType } from '@/utils/formatUtils';

export interface DayEventsPopoverProps {
  open: boolean;
  date: string | null;
  records: NoiseRecord[];
  onClose: () => void;
  onViewDetail?: (recordId: string) => void;
  onJumpToDay?: (date: string) => void;
}

export const DayEventsPopover: React.FC<DayEventsPopoverProps> = ({
  open,
  date,
  records,
  onClose,
  onViewDetail,
  onJumpToDay,
}) => {
  const popoverRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || !date) return null;

  const dateObj = parseISO(date);
  const weekday = format(dateObj, 'EEEE', { locale: zhCN });
  const dateDisplay = format(dateObj, 'M月d日', { locale: zhCN });
  const totalMinutes = records.reduce(
    (sum, r) => sum + r.durationMinutes,
    0,
  );
  const hasNight = records.some((r) => isNightTime(r.startTime) || isNightTime(r.endTime));

  const sortedRecords = [...records].sort((a, b) => {
    return a.startTime.localeCompare(b.startTime);
  });

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div
        ref={popoverRef}
        className={cn(
          'relative w-full max-w-md',
          'bg-white rounded-2xl shadow-xl',
          'animate-scale-in',
        )}
      >
        <div className="px-5 pt-5 pb-4 border-b border-slate-100">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-slate-900 font-serif">
                  {weekday}
                </h3>
                <span className="text-sm text-slate-500">{dateDisplay}</span>
                {hasNight && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-medium">
                    <Moon className="w-3 h-3" />
                    夜间噪音
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-500 flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5" />
                  {records.length} 条记录
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {getDurationText(totalMinutes)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className={cn(
                'shrink-0 p-1.5 -m-1.5 rounded-lg',
                'text-slate-400 hover:text-slate-600 hover:bg-slate-100',
                'transition-colors duration-150',
              )}
              aria-label="关闭"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-5 py-4 max-h-80 overflow-y-auto">
          {sortedRecords.length > 0 ? (
            <div className="space-y-2.5">
              {sortedRecords.map((record) => {
                const typeConfig = getNoiseTypeConfig(record.noiseType);
                const isNight =
                  isNightTime(record.startTime) || isNightTime(record.endTime);
                return (
                  <button
                    key={record.id}
                    type="button"
                    onClick={() => onViewDetail?.(record.id)}
                    className={cn(
                      'w-full text-left p-3 rounded-xl',
                      'border border-slate-100 bg-slate-50/50',
                      'hover:bg-slate-50 hover:border-slate-200',
                      'transition-all duration-150',
                      'group',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono text-slate-500">
                            {record.startTime}
                          </span>
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium',
                              typeConfig.color,
                            )}
                          >
                            {formatNoiseType(record.noiseType)}
                          </span>
                          {isNight && (
                            <Moon className="w-3 h-3 text-indigo-500" />
                          )}
                        </div>
                        <p className="mt-1 text-sm font-medium text-slate-800 truncate">
                          {record.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          强度 {record.intensity}/5 · {getDurationText(record.durationMinutes)}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 shrink-0 mt-1 transition-colors" />
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="py-8 text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                <Volume2 className="w-5 h-5 text-slate-400" />
              </div>
              <p className="text-sm text-slate-500">当天暂无噪音记录</p>
            </div>
          )}
        </div>

        <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'inline-flex items-center justify-center h-9 px-4 rounded-lg',
              'text-sm font-medium text-slate-600',
              'hover:bg-slate-100 transition-colors',
            )}
          >
            关闭
          </button>
          {onJumpToDay && (
            <button
              type="button"
              onClick={() => onJumpToDay(date)}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg',
                'text-sm font-medium text-white bg-primary',
                'hover:bg-primary/90 transition-colors',
              )}
            >
              查看详情
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

DayEventsPopover.displayName = 'DayEventsPopover';

export default DayEventsPopover;
