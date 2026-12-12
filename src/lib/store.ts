"use client";
// localStorage 기반 일감 저장소. 서버가 없는 정적 사이트(GitHub Pages)라서
// 데이터는 사용자 브라우저에만 저장된다.
import { useSyncExternalStore } from "react";
import type { Job, JobInput } from "./types";
import { isJob } from "./validate";

const STORAGE_KEY = "freelance-dashboard.jobs.v1";

type Snapshot = { jobs: Job[]; error: string | null };

let cache: Snapshot | null = null;
const listeners = new Set<() => void>();

function read(): Snapshot {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { jobs: [], error: null };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("not an array");
    const jobs = parsed.filter(isJob);
    const dropped = parsed.length - jobs.length;
    return {
      jobs,
      error: dropped > 0 ? `손상된 일감 ${dropped}건을 건너뛰었습니다.` : null,
    };
  } catch {
    return { jobs: [], error: "저장된 데이터를 읽지 못했습니다. 설정에서 백업을 복원하거나 초기화해 주세요." };
  }
}

function getSnapshot(): Snapshot {
  if (!cache) cache = read();
  return cache;
}

function getServerSnapshot(): Snapshot | null {
  return null; // 빌드(프리렌더) 시점에는 데이터가 없다 → 로딩 상태로 렌더링
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage); // 다른 탭에서 바꾼 내용 반영
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function write(jobs: Job[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    cache = { jobs, error: null };
  } catch {
    cache = { jobs, error: "브라우저 저장 공간에 저장하지 못했습니다. 저장 공간을 확인해 주세요." };
  }
  listeners.forEach((l) => l());
}

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const jobStore = {
  add(input: JobInput): Job {
    const job: Job = { ...input, id: newId(), createdAt: new Date().toISOString() };
    write([job, ...getSnapshot().jobs]);
    return job;
  },
  update(id: string, input: Partial<JobInput>) {
    write(getSnapshot().jobs.map((j) => (j.id === id ? { ...j, ...input } : j)));
  },
  remove(id: string) {
    write(getSnapshot().jobs.filter((j) => j.id !== id));
  },
  restore(job: Job) {
    write([job, ...getSnapshot().jobs.filter((j) => j.id !== job.id)]);
  },
  replaceAll(jobs: Job[]) {
    write(jobs);
  },
  get(id: string): Job | undefined {
    return getSnapshot().jobs.find((j) => j.id === id);
  },
};

/** 일감 목록 구독 훅. 첫 렌더(하이드레이션 전)에는 null을 돌려준다. */
export function useJobs(): Snapshot | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
