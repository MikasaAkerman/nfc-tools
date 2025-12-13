/**
 * NFC 写入 Hook
 */

import { useState, useCallback } from 'react';
import { writeNFCTag, formatNFCTag, cancelNFCRequest, NFCError } from '../services/nfcService';

export interface NFCWriterState {
  isWriting: boolean;
  isFormatting: boolean;
  error: string | null;
  success: boolean;
}

/**
 * NFC 写入 Hook
 */
export function useNFCWriter() {
  const [state, setState] = useState<NFCWriterState>({
    isWriting: false,
    isFormatting: false,
    error: null,
    success: false,
  });

  const writeTag = useCallback(
    async (jsonString: string, maxBytes: number, expectedTagId?: string): Promise<string> => {
      try {
        setState({
          isWriting: true,
          isFormatting: false,
          error: null,
          success: false,
        });

        const tagId = await writeNFCTag(jsonString, maxBytes, expectedTagId);

        setState({
          isWriting: false,
          isFormatting: false,
          error: null,
          success: true,
        });

        return tagId;
      } catch (error) {
        const errorMessage =
          error instanceof NFCError
            ? error.message
            : error instanceof Error
              ? error.message
              : '写入 NFC 标签失败';

        setState({
          isWriting: false,
          isFormatting: false,
          error: errorMessage,
          success: false,
        });

        throw error;
      }
    },
    []
  );

  const formatTag = useCallback(async () => {
    try {
      setState({
        isWriting: false,
        isFormatting: true,
        error: null,
        success: false,
      });

      await formatNFCTag();

      setState({
        isWriting: false,
        isFormatting: false,
        error: null,
        success: true,
      });
    } catch (error) {
      const errorMessage =
        error instanceof NFCError
          ? error.message
          : error instanceof Error
            ? error.message
            : '格式化 NFC 标签失败';

      setState({
        isWriting: false,
        isFormatting: false,
        error: errorMessage,
        success: false,
      });

      throw error;
    }
  }, []);

  const cancel = useCallback(async () => {
    try {
      await cancelNFCRequest();
      setState((prev) => ({
        ...prev,
        isWriting: false,
        isFormatting: false,
      }));
    } catch (error) {
      console.error('取消 NFC 写入失败:', error);
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      isWriting: false,
      isFormatting: false,
      error: null,
      success: false,
    });
  }, []);

  return {
    ...state,
    writeTag,
    formatTag,
    cancel,
    reset,
  };
}

