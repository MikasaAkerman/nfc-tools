/**
 * NFC 读取 Hook
 */

import { useState, useCallback } from 'react';
import { readNFCTag, cancelNFCRequest, NFCError } from '../services/nfcService';
import { TagData } from '../types';

export interface NFCReaderState {
  isReading: boolean;
  data: TagData | null;
  error: string | null;
}

/**
 * NFC 读取 Hook
 */
export function useNFCReader() {
  const [state, setState] = useState<NFCReaderState>({
    isReading: false,
    data: null,
    error: null,
  });

  const readTag = useCallback(async () => {
    try {
      setState({
        isReading: true,
        data: null,
        error: null,
      });

      const tagData = await readNFCTag();

      setState({
        isReading: false,
        data: tagData,
        error: null,
      });

      return tagData;
    } catch (error) {
      const errorMessage =
        error instanceof NFCError
          ? error.message
          : error instanceof Error
            ? error.message
            : '读取 NFC 标签失败';

      setState({
        isReading: false,
        data: null,
        error: errorMessage,
      });

      throw error;
    }
  }, []);

  const cancel = useCallback(async () => {
    try {
      await cancelNFCRequest();
      setState((prev) => ({
        ...prev,
        isReading: false,
      }));
    } catch (error) {
      console.error('取消 NFC 读取失败:', error);
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      isReading: false,
      data: null,
      error: null,
    });
  }, []);

  return {
    ...state,
    readTag,
    cancel,
    reset,
  };
}

