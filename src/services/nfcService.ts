/**
 * NFC 服务封装
 */

import NfcManager, { NfcTech, Ndef } from 'react-native-nfc-manager';
import { Platform } from 'react-native';
import { decodeJSON } from '../utils/json';
import { getJSONByteLength } from '../utils/jsonSize';
import { TagData } from '../types';

/**
 * NFC 错误类型
 */
export class NFCError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'NFCError';
  }
}

/**
 * 将字节数组解码为 UTF-8 字符串（支持中文）
 * @param bytes 字节数组
 * @returns UTF-8 解码后的字符串
 */
function decodeUTF8(bytes: number[]): string {
  try {
    // 优先使用 TextDecoder（现代浏览器和 React Native 支持）
    if (typeof TextDecoder !== 'undefined') {
      const decoder = new TextDecoder('utf-8');
      const uint8Array = new Uint8Array(bytes);
      return decoder.decode(uint8Array);
    }
  } catch (e) {
    console.warn('TextDecoder 不可用或解码失败，使用手动解码:', e);
  }
  
  // 降级方案：手动解码 UTF-8
  // 这对于大多数情况都有效，包括中文
  let result = '';
  let i = 0;
  while (i < bytes.length) {
    const byte = bytes[i];
    if (byte < 0x80) {
      // ASCII 字符（1 字节）
      result += String.fromCharCode(byte);
      i++;
    } else if ((byte & 0xe0) === 0xc0) {
      // 2 字节字符
      if (i + 1 >= bytes.length) break;
      const byte2 = bytes[i + 1];
      const codePoint = ((byte & 0x1f) << 6) | (byte2 & 0x3f);
      result += String.fromCharCode(codePoint);
      i += 2;
    } else if ((byte & 0xf0) === 0xe0) {
      // 3 字节字符（如中文）
      if (i + 2 >= bytes.length) break;
      const byte2 = bytes[i + 1];
      const byte3 = bytes[i + 2];
      const codePoint = ((byte & 0x0f) << 12) | ((byte2 & 0x3f) << 6) | (byte3 & 0x3f);
      result += String.fromCharCode(codePoint);
      i += 3;
    } else if ((byte & 0xf8) === 0xf0) {
      // 4 字节字符（代理对）
      if (i + 3 >= bytes.length) break;
      const byte2 = bytes[i + 1];
      const byte3 = bytes[i + 2];
      const byte4 = bytes[i + 3];
      const codePoint = ((byte & 0x07) << 18) | ((byte2 & 0x3f) << 12) | ((byte3 & 0x3f) << 6) | (byte4 & 0x3f);
      // 处理代理对
      if (codePoint > 0xffff) {
        const surrogate1 = 0xd800 + ((codePoint - 0x10000) >> 10);
        const surrogate2 = 0xdc00 + ((codePoint - 0x10000) & 0x3ff);
        result += String.fromCharCode(surrogate1, surrogate2);
      } else {
        result += String.fromCharCode(codePoint);
      }
      i += 4;
    } else {
      // 无效的 UTF-8 序列，跳过
      i++;
    }
  }
  return result;
}

/**
 * 初始化 NFC 管理器
 */
export async function initNFC(): Promise<boolean> {
  try {
    await NfcManager.start();
    return true;
  } catch (error) {
    console.error('NFC 初始化失败:', error);
    throw new NFCError('NFC 初始化失败', 'INIT_FAILED');
  }
}

/**
 * 检查 NFC 是否可用
 */
export async function isNFCEnabled(): Promise<boolean> {
  try {
    const isSupported = await NfcManager.isSupported();
    if (!isSupported) {
      return false;
    }

    const isEnabled = await NfcManager.isEnabled();
    return isEnabled;
  } catch (error) {
    console.error('检查 NFC 状态失败:', error);
    return false;
  }
}

/**
 * 请求 NFC 权限（Android）
 */
export async function requestNFCPermission(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      // Android 13+ 需要请求 NFC 权限
      // react-native-nfc-manager 会自动处理权限请求
      return await isNFCEnabled();
    }
    // iOS 不需要额外权限请求
    return true;
  } catch (error) {
    console.error('请求 NFC 权限失败:', error);
    return false;
  }
}

/**
 * 停止 NFC 会话
 */
export async function cancelNFCRequest(): Promise<void> {
  try {
    await NfcManager.cancelTechnologyRequest().catch(() => {
      // 忽略取消错误
    });
  } catch (error) {
    console.error('停止 NFC 会话失败:', error);
  }
}

/**
 * 读取 NFC 标签
 * @returns 标签数据
 */
export async function readNFCTag(): Promise<TagData> {
  let tech: NfcTech | null = null;

  try {
    // 检查 NFC 是否可用
    const enabled = await isNFCEnabled();
    if (!enabled) {
      throw new NFCError('NFC 未启用，请在设置中开启 NFC 功能', 'NFC_DISABLED');
    }

    // 请求技术类型（优先使用 Ndef）
    tech = NfcTech.Ndef;
    await NfcManager.requestTechnology(tech, {
      alertMessage: '请将手机靠近 NFC 标签',
    });

    // 获取标签信息
    let tag = await NfcManager.getTag();
    if (!tag) {
      throw new NFCError('无法读取标签信息', 'TAG_READ_FAILED');
    }

    console.log('标签信息:', {
      id: tag.id,
      techTypes: tag.techTypes,
      hasNdefMessage: !!tag.ndefMessage,
    });

    // 读取 NDEF 消息
    let ndefMessage: any;
    
    // 首先尝试从 tag.ndefMessage 读取（这是最可靠的方式）
    if (tag.ndefMessage && Array.isArray(tag.ndefMessage) && tag.ndefMessage.length > 0) {
      ndefMessage = tag.ndefMessage;
      console.log('从 tag.ndefMessage 读取到 NDEF 消息，记录数:', ndefMessage.length);
    } else {
      // 如果 tag 中没有，尝试从 ndefHandler 读取
      try {
        ndefMessage = await NfcManager.ndefHandler.getNdefMessage();
        console.log('从 ndefHandler 读取到 NDEF 消息，记录数:', ndefMessage?.length);
      } catch (error) {
        console.log('从 ndefHandler 读取失败:', error);
        // 再次获取 tag，可能此时已经有数据了
        tag = await NfcManager.getTag();
        if (tag && tag.ndefMessage && Array.isArray(tag.ndefMessage) && tag.ndefMessage.length > 0) {
          ndefMessage = tag.ndefMessage;
          console.log('重新获取 tag 后，从 tag.ndefMessage 读取到 NDEF 消息');
        } else {
          throw new NFCError('标签中没有 NDEF 数据', 'NO_NDEF_DATA');
        }
      }
    }
    
    // 确保 ndefMessage 是数组
    if (!Array.isArray(ndefMessage) || ndefMessage.length === 0) {
      console.error('NDEF 消息格式错误:', ndefMessage);
      throw new NFCError('标签中没有 NDEF 数据', 'NO_NDEF_DATA');
    }
    
    console.log('NDEF 消息记录数:', ndefMessage.length);

    // 提取文本内容
    let jsonString = '';
    for (const record of ndefMessage) {
      try {
        console.log('处理 NDEF 记录:', {
          tnf: record.tnf,
          type: record.type,
          payloadLength: record.payload?.length,
        });

        // 解析记录
        const payload = record.payload;
        if (!payload || payload.length === 0) {
          console.warn('记录 payload 为空，跳过');
          continue;
        }

        // 将 payload 转换为数组（可能是 Uint8Array 或其他格式）
        const payloadArray = Array.isArray(payload) ? payload : Array.from(payload);
        console.log('Payload 数组长度:', payloadArray.length);

        // 检查是否是文本记录
        // 文本记录的 type 应该是 [84] (T 的 ASCII 码)
        const isTextRecord = 
          record.tnf === Ndef.TNF_WELL_KNOWN && 
          record.type && 
          Array.isArray(record.type) &&
          record.type.length > 0 &&
          record.type[0] === 84; // 'T' 的 ASCII 码

        if (isTextRecord) {
          // 文本记录的格式：第一个字节是语言代码长度，然后是语言代码，最后是文本内容
          const langCodeLength = payloadArray[0] || 0;
          console.log('文本记录，语言代码长度:', langCodeLength);
          
          // 跳过语言代码（第一个字节是长度，然后是语言代码）
          const textStartIndex = 1 + langCodeLength;
          const textBytes = payloadArray.slice(textStartIndex);
          
          // 将字节数组转换为字符串（支持 UTF-8 编码，包括中文）
          const text = decodeUTF8(textBytes);
          console.log('解析的文本长度:', text.length);
          jsonString += text;
        } else {
          // 其他类型，尝试直接解析为文本
          // 可能是 URI 记录或其他类型，尝试直接解析
          console.log('非文本记录，尝试直接解析为文本');
          let text = decodeUTF8(payloadArray);
          
          // 即使不是文本记录，也可能包含语言代码前缀（如 "en"、"zh" 等）
          // 尝试检测并移除语言代码前缀
          // 语言代码通常是 2-5 个字母（ISO 639-1），可能包含连字符（如 "zh-CN"）
          // 匹配模式：2-5个字母，可选连字符和2-5个字母，后面跟着 '{'
          const langCodePattern = /^[a-z]{2,5}(-[a-z]{2,5})?(?=\{)/i;
          if (langCodePattern.test(text)) {
            const match = text.match(langCodePattern);
            if (match) {
              console.log('检测到语言代码前缀:', match[0]);
              text = text.substring(match[0].length);
              console.log('移除语言代码后的文本（前50字符）:', text.substring(0, 50));
            }
          }
          
          jsonString += text;
        }
      } catch (e) {
        console.error('解析 NDEF 记录失败:', e, record);
        // 继续处理下一个记录
      }
    }
    
    console.log('提取的 JSON 字符串长度:', jsonString.length);
    console.log('提取的 JSON 字符串（前100字符）:', jsonString.substring(0, 100));

    if (!jsonString.trim()) {
      throw new NFCError('标签中没有有效数据', 'NO_DATA');
    }

    // 清理可能残留的语言代码前缀
    // 尝试找到第一个 '{' 或 '[' 的位置，移除之前的所有内容
    let cleanedJsonString = jsonString.trim();
    const firstBraceIndex = cleanedJsonString.indexOf('{');
    const firstBracketIndex = cleanedJsonString.indexOf('[');
    
    if (firstBraceIndex > 0 || firstBracketIndex > 0) {
      const startIndex = firstBraceIndex >= 0 && firstBracketIndex >= 0
        ? Math.min(firstBraceIndex, firstBracketIndex)
        : (firstBraceIndex >= 0 ? firstBraceIndex : firstBracketIndex);
      
      if (startIndex > 0) {
        console.log('检测到 JSON 前有额外内容，移除前', startIndex, '个字符');
        cleanedJsonString = cleanedJsonString.substring(startIndex);
        console.log('清理后的 JSON 字符串（前100字符）:', cleanedJsonString.substring(0, 100));
      }
    }

    // 解析 JSON 为数据结构
    const data = decodeJSON(cleanedJsonString);

    // 尝试识别芯片类型（从标签信息中获取）
    let chipType: string | undefined;
    if (tag.techTypes) {
      // 根据技术类型推断芯片类型
      if (tag.techTypes.includes('NfcA')) {
        // 可能是 NTAG 系列
        chipType = 'NTAG215'; // 默认值，实际应该从标签容量判断
      }
    }

    // 获取标签 ID（转换为十六进制字符串）
    let tagId: string | undefined;
    if (tag.id) {
      try {
        if (typeof tag.id === 'string') {
          tagId = tag.id;
        } else {
          // tag.id 可能是数组或类数组对象
          const idArray = Array.isArray(tag.id) ? tag.id : Array.from(tag.id as any);
          tagId = idArray
            .map((byte: any) => {
              const num = typeof byte === 'number' ? byte : parseInt(String(byte), 10);
              if (isNaN(num)) return '00';
              return num.toString(16).padStart(2, '0');
            })
            .join('');
        }
      } catch (error) {
        console.error('转换标签 ID 失败:', error);
        // 如果转换失败，尝试直接使用字符串形式
        tagId = String(tag.id);
      }
    }

    const tagData: TagData = {
      tagId,
      data,
      rawJSON: cleanedJsonString,
      chipType,
    };

    return tagData;
  } catch (error) {
    if (error instanceof NFCError) {
      throw error;
    }
    console.error('读取 NFC 标签失败:', error);
    throw new NFCError(
      error instanceof Error ? error.message : '读取 NFC 标签失败',
      'READ_FAILED'
    );
  } finally {
    // 清理资源
    if (tech) {
      try {
        await NfcManager.cancelTechnologyRequest();
      } catch (e) {
        // 忽略清理错误
      }
    }
  }
}

/**
 * 写入 JSON 数据到 NFC 标签
 * @param jsonString JSON 字符串
 * @param maxBytes 最大字节数（用于校验）
 * @param expectedTagId 可选的预期标签ID，如果提供则在写入前校验
 * @returns 标签ID
 */
export async function writeNFCTag(
  jsonString: string,
  maxBytes: number,
  expectedTagId?: string
): Promise<string> {
  let tech: NfcTech | null = null;

  try {
    // 检查 NFC 是否可用
    const enabled = await isNFCEnabled();
    if (!enabled) {
      throw new NFCError('NFC 未启用，请在设置中开启 NFC 功能', 'NFC_DISABLED');
    }

    // 校验 JSON 大小
    const byteLength = getJSONByteLength(jsonString);
    if (byteLength > maxBytes) {
      throw new NFCError(
        `数据太大（${byteLength} 字节），超过标签容量（${maxBytes} 字节）`,
        'DATA_TOO_LARGE'
      );
    }

    // 请求技术类型
    tech = NfcTech.Ndef;
    await NfcManager.requestTechnology(tech, {
      alertMessage: '请将手机靠近 NFC 标签',
    });

    // 获取标签信息（在写入前获取ID）
    const tag = await NfcManager.getTag();
    if (!tag || !tag.id) {
      throw new NFCError('无法获取标签ID', 'TAG_ID_FAILED');
    }
    const tagId = tag.id;

    // 如果提供了预期标签ID，进行校验
    if (expectedTagId && tagId !== expectedTagId) {
      throw new NFCError(
        '标签ID不匹配，请确保写入的是同一个标签',
        'TAG_ID_MISMATCH'
      );
    }

    // 创建 NDEF 消息（使用中文语言代码）
    const bytes = Ndef.encodeMessage([Ndef.textRecord(jsonString, 'zh')]);

    // 写入标签
    await NfcManager.ndefHandler.writeNdefMessage(bytes);
    
    console.log('NDEF 消息写入成功，字节数:', bytes.length, '标签ID:', tagId);

    // 返回标签ID
    return tagId;
  } catch (error) {
    if (error instanceof NFCError) {
      throw error;
    }
    console.error('写入 NFC 标签失败:', error);
    throw new NFCError(
      error instanceof Error ? error.message : '写入 NFC 标签失败',
      'WRITE_FAILED'
    );
  } finally {
    // 清理资源
    if (tech) {
      try {
        await NfcManager.cancelTechnologyRequest();
      } catch (e) {
        // 忽略清理错误
      }
    }
  }
}

/**
 * 格式化 NFC 标签（清空所有数据）
 */
export async function formatNFCTag(): Promise<void> {
  let tech: NfcTech | null = null;

  try {
    // 检查 NFC 是否可用
    const enabled = await isNFCEnabled();
    if (!enabled) {
      throw new NFCError('NFC 未启用，请在设置中开启 NFC 功能', 'NFC_DISABLED');
    }

    // 请求技术类型
    tech = NfcTech.Ndef;
    await NfcManager.requestTechnology(tech, {
      alertMessage: '请将手机靠近 NFC 标签',
    });

    // 写入空的 NDEF 消息
    const emptyBytes = Ndef.encodeMessage([]);
    await NfcManager.ndefHandler.writeNdefMessage(emptyBytes);
  } catch (error) {
    if (error instanceof NFCError) {
      throw error;
    }
    console.error('格式化 NFC 标签失败:', error);
    throw new NFCError(
      error instanceof Error ? error.message : '格式化 NFC 标签失败',
      'FORMAT_FAILED'
    );
  } finally {
    // 清理资源
    if (tech) {
      try {
        await NfcManager.cancelTechnologyRequest();
      } catch (e) {
        // 忽略清理错误
      }
    }
  }
}

