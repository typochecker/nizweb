import type { HidCollection, HidDevice, HidInputEvent, HidReport } from './hid-types';

const atom68ProductIds = [0x5032, 0x5132, 0x5232, 0x5332];

export const deviceFilters = atom68ProductIds.map(productId => ({
  vendorId: 0x0483, productId, usagePage: 0x8c, usage: 1,
}));

export interface FirmwareInfo {
  raw: string;
  family: string;
  version: string | null;
  extraFields: string[];
  responseHex: string;
}

export interface ReportInfo {
  collection: string;
  usagePage: number;
  usage: number;
  direction: 'input' | 'output' | 'feature';
  reportId: number;
  bits: number;
}

export interface DeviceInfo {
  productName: string;
  vendorId: number;
  productId: number;
  collections: HidCollection[];
  reports: ReportInfo[];
  configurationInterface: boolean;
  firmware: FirmwareInfo | null;
  model: string | null;
  queriedAt: string | null;
}

export function hexId(value: number) {
  return `0x${value.toString(16).toUpperCase().padStart(4, '0')}`;
}

export function inspectDevice(device: HidDevice): DeviceInfo {
  const reports: ReportInfo[] = [];
  function visit(collection: HidCollection, path: string) {
    for (const direction of ['input', 'output', 'feature'] as const) {
      for (const report of collection[`${direction}Reports`] ?? []) {
        reports.push({
          collection: path, usagePage: collection.usagePage, usage: collection.usage,
          direction, reportId: report.reportId,
          bits: report.items.reduce((total, item) => total + item.reportSize * item.reportCount, 0),
        });
      }
    }
    collection.children?.forEach((child, index) => visit(child, `${path}.${index + 1}`));
  }
  device.collections.forEach((collection, index) => visit(collection, String(index + 1)));

  function hasReport(collection: HidCollection, direction: 'inputReports' | 'outputReports'): boolean {
    const matches = (report: HidReport) => report.reportId === 0 &&
      report.items.reduce((total, item) => total + item.reportSize * item.reportCount, 0) === 512;
    return (collection[direction] ?? []).some(matches) ||
      (collection.children ?? []).some(child => hasReport(child, direction));
  }
  const configurationInterface = device.vendorId === 0x0483 && atom68ProductIds.includes(device.productId) &&
    device.collections.some(collection => collection.usagePage === 0x8c && collection.usage === 1 &&
      hasReport(collection, 'inputReports') && hasReport(collection, 'outputReports'));
  return {
    productName: device.productName, vendorId: device.vendorId, productId: device.productId,
    collections: device.collections, reports, configurationInterface,
    firmware: null, model: null, queriedAt: null,
  };
}

export function parseFirmware(bytes: Uint8Array): FirmwareInfo {
  if (bytes.length !== 64 || bytes[0] !== 0 || bytes[1] !== 0xf9) {
    throw new Error('键盘返回的版本报文格式不符合预期。');
  }
  const end = bytes.indexOf(0, 2);
  const raw = new TextDecoder().decode(bytes.slice(2, end < 0 ? 64 : end)).trim();
  if (!raw) throw new Error('键盘返回了空的版本信息。');
  const fields = raw.split(';');
  while (fields.at(-1) === '') fields.pop();
  return {
    raw, family: fields[0], version: fields[1] || null, extraFields: fields.slice(2),
    responseHex: Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join(' '),
  };
}

export function identifyModel(info: DeviceInfo, firmware: FirmwareInfo): string | null {
  return info.configurationInterface && /^68EC\((?:S|XRGB)\)(?:B[Ll]e)?;/.test(firmware.raw)
    ? 'ATOM68' : null;
}

export function queryFirmware(device: HidDevice, signal: AbortSignal, timeoutMs = 3500): Promise<FirmwareInfo> {
  return new Promise((resolve, reject) => {
    let settled = false;
    let sent = false;
    let response: FirmwareInfo | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const cleanup = () => {
      clearTimeout(timer);
      device.removeEventListener('inputreport', onInput);
      signal.removeEventListener('abort', onAbort);
    };
    const fail = (error: unknown) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(error);
    };
    const complete = () => {
      if (settled || !sent || !response) return;
      settled = true;
      cleanup();
      resolve(response);
    };
    const onAbort = () => fail(new DOMException('设备探测已中断。', 'AbortError'));
    const onInput = (event: Event) => {
      const report = event as HidInputEvent;
      if (report.device !== device || report.reportId !== 0) return;
      const bytes = new Uint8Array(report.data.buffer, report.data.byteOffset, report.data.byteLength);
      if (bytes[1] !== 0xf9) return;
      try { response = parseFirmware(bytes); complete(); }
      catch (error) { fail(error); }
    };
    if (signal.aborted) { onAbort(); return; }
    device.addEventListener('inputreport', onInput);
    signal.addEventListener('abort', onAbort, { once: true });
    timer = setTimeout(() => fail(new Error('固件查询超时。请关闭其他键盘配置工具，然后重新连接。')), timeoutMs);
    const command = new Uint8Array(64);
    command[1] = 0xf9;
    try {
      device.sendReport(0, command).then(() => { sent = true; complete(); }, fail);
    } catch (error) { fail(error); }
  });
}
