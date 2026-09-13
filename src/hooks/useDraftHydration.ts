"use client";

import { useEffect, useState } from "react";
import { useSequencerStore } from "@/store/sequencerStore";

/**
 * Стор с persist поднимается вручную после монтирования (skipHydration),
 * чтобы серверный HTML совпал с первым клиентским рендером.
 */
export function useDraftHydration(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    useSequencerStore.persist.rehydrate();

    Promise.resolve().then(() => {
      if (!cancelled) setHydrated(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return hydrated;
}
