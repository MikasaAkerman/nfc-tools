/**
 * NFC 状态检查 Hook
 */

import { useState, useEffect } from 'react';
import { isNFCEnabled, requestNFCPermission } from '../services/nfcService';

export interface NFCStatus {
  isSupported: boolean;
  isEnabled: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * 检查 NFC 状态的 Hook
 */
export function useNFCStatus() {
  const [status, setStatus] = useState<NFCStatus>({
    isSupported: false,
    isEnabled: false,
    isLoading: true,
    error: null,
  });

  const checkStatus = async () => {
    try {
      setStatus((prev) => ({ ...prev, isLoading: true, error: null }));
      const enabled = await isNFCEnabled();
      setStatus({
        isSupported: true,
        isEnabled: enabled,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      setStatus({
        isSupported: false,
        isEnabled: false,
        isLoading: false,
        error: error instanceof Error ? error.message : '检查 NFC 状态失败',
      });
    }
  };

  const requestPermission = async () => {
    try {
      setStatus((prev) => ({ ...prev, isLoading: true, error: null }));
      const granted = await requestNFCPermission();
      setStatus((prev) => ({
        ...prev,
        isEnabled: granted,
        isLoading: false,
        error: granted ? null : 'NFC 权限被拒绝',
      }));
      return granted;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '请求 NFC 权限失败';
      setStatus((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      return false;
    }
  };

  useEffect(() => {
    checkStatus();
  }, []);

  return {
    ...status,
    checkStatus,
    requestPermission,
  };
}

