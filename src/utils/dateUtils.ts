/**
 * 日期时间工具函数集合
 * 基于 date-fns 库实现，提供日期格式化、计算等常用功能
 */

import {
  format,
  parse,
  addDays,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isWithinInterval,
  isSameMonth,
  isSameDay,
  parseISO,
  differenceInMinutes,
  getDay,
} from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { NoiseRecord } from '@/types';

// 常用日期时间格式常量
const DATE_FORMAT = 'yyyy-MM-dd';
const TIME_FORMAT = 'HH:mm';
const DATETIME_FORMAT = 'yyyy-MM-dd HH:mm';
const DISPLAY_DATE_FORMAT = 'yyyy年MM月dd日';
const DISPLAY_TIME_FORMAT = 'HH:mm';
const DISPLAY_DATETIME_FORMAT = 'yyyy年MM月dd日 HH:mm';

/**
 * 格式化日期为 YYYY-MM-DD 格式
 *
 * @param date 日期对象或可解析的日期字符串
 * @returns 格式化后的日期字符串
 */
export const formatDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, DATE_FORMAT);
};

/**
 * 格式化时间为 HH:mm 格式
 *
 * @param date 日期对象或可解析的日期字符串
 * @returns 格式化后的时间字符串
 */
export const formatTime = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, TIME_FORMAT);
};

/**
 * 格式化日期时间为 YYYY-MM-DD HH:mm 格式
 *
 * @param date 日期对象或可解析的日期字符串
 * @returns 格式化后的日期时间字符串
 */
export const formatDateTime = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, DATETIME_FORMAT);
};

/**
 * 格式化日期为中文显示格式（yyyy年MM月dd日）
 *
 * @param date 日期对象或可解析的日期字符串
 * @returns 中文格式日期
 */
export const formatDisplayDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, DISPLAY_DATE_FORMAT, { locale: zhCN });
};

/**
 * 格式化日期时间为中文显示格式
 *
 * @param date 日期对象或可解析的日期字符串
 * @returns 中文格式日期时间
 */
export const formatDisplayDateTime = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, DISPLAY_DATETIME_FORMAT, { locale: zhCN });
};

/**
 * 将分钟数转换为友好的时长文本
 *
 * @param minutes 分钟数
 * @returns 格式化的时长文本，如 "2小时15分钟"、"45分钟"
 */
export const getDurationText = (minutes: number): string => {
  if (minutes <= 0) return '0分钟';
  if (minutes < 60) return `${minutes}分钟`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours}小时`;
  }
  return `${hours}小时${remainingMinutes}分钟`;
};

/**
 * 计算两个时间之间的分钟数差
 *
 * @param startTime 开始时间（HH:mm格式）
 * @param endTime 结束时间（HH:mm格式）
 * @returns 分钟数差值（如果结束时间早于开始时间，会自动加一天）
 */
export const calculateDuration = (startTime: string, endTime: string): number => {
  // 解析时间字符串，使用任意日期作为基准
  const baseDate = '2000-01-01';
  const start = parse(`${baseDate} ${startTime}`, `${DATE_FORMAT} ${TIME_FORMAT}`, new Date());
  let end = parse(`${baseDate} ${endTime}`, `${DATE_FORMAT} ${TIME_FORMAT}`, new Date());

  // 如果结束时间早于开始时间，说明跨天了，结束时间加一天
  if (end < start) {
    end = addDays(end, 1);
  }

  return Math.max(0, differenceInMinutes(end, start));
};

/**
 * 判断是否为夜间时段
 * 夜间定义：22:00 - 次日06:00
 *
 * @param time 时间字符串（HH:mm格式）
 * @returns 是否为夜间
 */
export const isNightTime = (time: string): boolean => {
  const [hours] = time.split(':').map(Number);
  // 22点及以后，或6点以前
  return hours >= 22 || hours < 6;
};

/**
 * 获取指定日期所在周的日期范围
 *
 * @param date 参考日期，默认为今天
 * @returns { start: string, end: string } 起止日期（YYYY-MM-DD格式）
 */
export const getDateRangeByWeek = (date: Date = new Date()): { start: string; end: string } => {
  // 周的起始日为周一（符合中文习惯）
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return {
    start: formatDate(start),
    end: formatDate(end),
  };
};

/**
 * 获取指定日期所在月的日期范围
 *
 * @param date 参考日期，默认为今天
 * @returns { start: string, end: string } 起止日期（YYYY-MM-DD格式）
 */
export const getDateRangeByMonth = (date: Date = new Date()): { start: string; end: string } => {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  return {
    start: formatDate(start),
    end: formatDate(end),
  };
};

/**
 * 获取最近7天的日期范围
 *
 * @returns { start: string, end: string } 起止日期（YYYY-MM-DD格式）
 */
export const getLast7Days = (): { start: string; end: string } => {
  const end = new Date();
  const start = addDays(end, -6); // 包含今天共7天
  return {
    start: formatDate(start),
    end: formatDate(end),
  };
};

/**
 * 按日期对噪音记录进行分组
 *
 * @param records 噪音记录数组
 * @returns 按日期分组的记录对象，key为日期（YYYY-MM-DD）
 */
export const groupRecordsByDate = (
  records: NoiseRecord[]
): Record<string, NoiseRecord[]> => {
  const result: Record<string, NoiseRecord[]> = {};

  for (const record of records) {
    if (!result[record.date]) {
      result[record.date] = [];
    }
    result[record.date].push(record);
  }

  // 按日期降序排列每个分组内的记录（最新的在前）
  for (const date in result) {
    result[date].sort((a, b) => {
      const timeA = `${a.date} ${a.startTime}`;
      const timeB = `${b.date} ${b.startTime}`;
      return timeB.localeCompare(timeA);
    });
  }

  return result;
};

/**
 * 判断日期是否在指定范围内
 *
 * @param date 待判断日期（YYYY-MM-DD）
 * @param startDate 范围起始日期（YYYY-MM-DD）
 * @param endDate 范围结束日期（YYYY-MM-DD）
 * @returns 是否在范围内
 */
export const isDateInRange = (
  date: string,
  startDate: string,
  endDate: string
): boolean => {
  const target = parse(date, DATE_FORMAT, new Date());
  const start = parse(startDate, DATE_FORMAT, new Date());
  const end = parse(endDate, DATE_FORMAT, new Date());

  return isWithinInterval(target, { start, end });
};

/**
 * 获取日期范围内所有日期的数组
 *
 * @param startDate 起始日期（YYYY-MM-DD）
 * @param endDate 结束日期（YYYY-MM-DD）
 * @returns 日期字符串数组（YYYY-MM-DD）
 */
export const getDatesInRange = (startDate: string, endDate: string): string[] => {
  const start = parse(startDate, DATE_FORMAT, new Date());
  const end = parse(endDate, DATE_FORMAT, new Date());
  const days = eachDayOfInterval({ start, end });
  return days.map((day) => formatDate(day));
};

/**
 * 获取指定月份的所有日期（包含填充前后月份的日期，用于日历网格显示）
 *
 * @param year 年份
 * @param month 月份（0-11）
 * @returns 日期对象数组，共42天（6行×7列）
 */
export const getCalendarDays = (year: number, month: number): Date[] => {
  const monthStart = new Date(year, month, 1);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
};

/**
 * 判断某天是否在指定月份内
 *
 * @param date 待判断日期
 * @param year 目标年份
 * @param month 目标月份（0-11）
 * @returns 是否在指定月份内
 */
export const isInMonth = (date: Date, year: number, month: number): boolean => {
  return isSameMonth(date, new Date(year, month, 1));
};

/**
 * 判断是否为今天
 *
 * @param date 待判断日期
 * @returns 是否为今天
 */
export const isToday = (date: Date): boolean => {
  return isSameDay(date, new Date());
};

/**
 * 月份加一
 *
 * @param date 基准日期
 * @returns 加一个月后的日期
 */
export const nextMonth = (date: Date): Date => {
  return addMonths(date, 1);
};

/**
 * 月份减一
 *
 * @param date 基准日期
 * @returns 减一个月后的日期
 */
export const prevMonth = (date: Date): Date => {
  return subMonths(date, 1);
};

/**
 * 格式化月份标题（如：2024年1月）
 *
 * @param date 日期
 * @returns 中文格式的年月标题
 */
export const formatMonthTitle = (date: Date): string => {
  return format(date, 'yyyy年M月', { locale: zhCN });
};

/**
 * 获取星期标题数组（中文，周一至周日）
 *
 * @returns 星期标题数组
 */
export const getWeekdayNames = (): string[] => {
  return ['一', '二', '三', '四', '五', '六', '日'];
};

/**
 * 判断某条记录是否包含夜间噪音
 * 夜间定义：22:00 - 次日06:00
 *
 * @param record 噪音记录
 * @returns 是否包含夜间噪音
 */
export const hasNightNoise = (record: NoiseRecord): boolean => {
  return isNightTime(record.startTime) || isNightTime(record.endTime);
};

/**
 * 判断某天的记录中是否存在夜间噪音
 *
 * @param records 某天的记录数组
 * @returns 是否存在夜间噪音
 */
export const hasNightNoiseInDay = (records: NoiseRecord[]): boolean => {
  return records.some(hasNightNoise);
};

/**
 * 计算某月内各天的噪音密度等级（用于色块深浅）
 *
 * @param records 当月所有记录
 * @returns Map<日期字符串, 密度等级 0-4>
 */
export const calculateDensityLevels = (
  records: NoiseRecord[]
): Map<string, number> => {
  const countsByDate = new Map<string, number>();

  for (const record of records) {
    const current = countsByDate.get(record.date) ?? 0;
    countsByDate.set(record.date, current + 1);
  }

  const counts = Array.from(countsByDate.values());
  if (counts.length === 0) {
    return new Map();
  }

  const maxCount = Math.max(...counts);

  const result = new Map<string, number>();
  for (const [date, count] of countsByDate.entries()) {
    let level = 0;
    if (maxCount === 1) {
      level = count > 0 ? 1 : 0;
    } else {
      const ratio = (count - 1) / (maxCount - 1);
      if (ratio <= 0.25) level = 1;
      else if (ratio <= 0.5) level = 2;
      else if (ratio <= 0.75) level = 3;
      else level = 4;
    }
    result.set(date, level);
  }

  return result;
};
