import { useCallback, useEffect, useRef, useState } from 'react';
import { checkForNewPatch, loadPatchDataset } from '../services/ddragon';
import type { PatchDataset } from '../types/lol';

export type PatchDatasetStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'stale'
  | 'offline'
  | 'error';

interface PatchDatasetState {
  dataset: PatchDataset | null;
  status: PatchDatasetStatus;
  error: string | null;
  warning: string | null;
  syncing: boolean;
}

const NETWORK_ERROR = 'No se pudo conectar con Riot Data Dragon.';

export function usePatchDataset() {
  const [state, setState] = useState<PatchDatasetState>({
    dataset: null,
    status: 'loading',
    error: null,
    warning: null,
    syncing: false,
  });
  const datasetRef = useRef<PatchDataset | null>(null);

  const acceptDataset = useCallback((dataset: PatchDataset) => {
    datasetRef.current = dataset;
    setState({
      dataset,
      status: dataset.isOfflineFallback ? 'offline' : 'ready',
      error: null,
      warning: null,
      syncing: false,
    });
  }, []);

  const refresh = useCallback(async (force = true) => {
    setState((current) => ({
      ...current,
      status: datasetRef.current ? current.status : 'loading',
      error: null,
      syncing: true,
    }));

    try {
      const dataset = await loadPatchDataset(force);
      datasetRef.current = dataset;
      setState({
        dataset,
        status: dataset.isOfflineFallback ? 'offline' : 'ready',
        error: null,
        warning: null,
        syncing: false,
      });
      return dataset;
    } catch (error) {
      const message = error instanceof Error ? error.message : NETWORK_ERROR;
      if (datasetRef.current) {
        setState((current) => ({
          ...current,
          status: 'stale',
          warning: message,
          syncing: false,
        }));
      } else {
        setState({
          dataset: null,
          status: 'error',
          error: message,
          warning: null,
          syncing: false,
        });
      }
      return null;
    }
  }, []);

  const checkForUpdates = useCallback(async () => {
    const current = datasetRef.current;
    if (!current) return null;

    const updated = await checkForNewPatch(current.version);
    if (updated && updated.version !== current.version) acceptDataset(updated);
    return updated;
  }, [acceptDataset]);

  useEffect(() => {
    let active = true;
    loadPatchDataset(false)
      .then((dataset) => {
        if (active) acceptDataset(dataset);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : NETWORK_ERROR;
        setState({
          dataset: null,
          status: 'error',
          error: message,
          warning: null,
          syncing: false,
        });
      });

    return () => {
      active = false;
    };
  }, [acceptDataset]);

  return {
    ...state,
    loading: state.status === 'idle' || (state.status === 'loading' && !state.dataset),
    refresh,
    checkForUpdates,
  };
}
