// src/lib/utils.ts

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * tailwind className 병합 유틸리티
 * - 조건부 클래스 다룰 수 있고
 * - 중복되는 Tailwind 클래스는 마지막 걸로 정리해줌
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
