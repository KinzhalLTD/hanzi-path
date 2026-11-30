export function hpNewArabicProgress(): Record<string, unknown>;
export function hpNormalizeCourseState<T extends Record<string, unknown>>(value: T): T & {
  course: 'zh' | 'ar';
  courseProgress: { ar: Record<string, unknown> };
};
