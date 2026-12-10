import { deviceFilters, identifyModel, inspectDevice, queryFirmware } from './device-info';
import type { DeviceInfo } from './device-info';
import type { HidAccess, HidConnectionEvent, HidDevice } from './hid-types';

export interface InspectorState {
  device: DeviceInfo | null;
  connected: boolean;
  busy: boolean;
  progress: string | null;
  error: string | null;
}

function errorMessage(error: unknown) {
  if (error instanceof DOMException && error.name === 'NotAllowedError') {
    return '浏览器未授予设备访问权限，请重新连接并在弹窗中选择键盘。';
  }
  return error instanceof Error ? error.message : '设备操作失败，请重新连接。';
}

export class DeviceInspector {
  private state: InspectorState = { device: null, connected: false, busy: false, progress: null, error: null };
  private listeners = new Set<() => void>();
  private device: HidDevice | null = null;
  private abort: AbortController | null = null;
  private generation = 0;

  constructor(private readonly hid: HidAccess | null, private readonly timeoutMs = 3500) {
    hid?.addEventListener('disconnect', this.onDisconnect);
  }

  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  private update(patch: Partial<InspectorState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach(listener => listener());
  }

  private onDisconnect = (event: Event) => {
    if ((event as HidConnectionEvent).device !== this.device) return;
    this.generation++;
    this.abort?.abort();
    this.device = null;
    this.update({ connected: false, busy: false, progress: null, error: null });
  };

  connect = async () => {
    if (!this.hid || this.state.busy) return;
    const previous = this.state;
    const generation = ++this.generation;
    this.update({ busy: true, progress: '等待浏览器授权', error: null });
    try {
      // Keep requestDevice inside the connect button's user activation.
      const selected = await this.hid.requestDevice({ filters: deviceFilters });
      if (generation !== this.generation) return;
      if (!selected.length) { this.update({ ...previous, busy: false, progress: null }); return; }
      const next = selected[0];
      const info = inspectDevice(next);
      if (this.device && this.device !== next) await this.device.close();
      if (generation !== this.generation) return;
      this.device = next;
      this.update({ device: info, connected: next.opened, progress: '正在打开 USB 接口' });
      if (!next.opened) await next.open();
      if (generation !== this.generation) { await next.close().catch(() => {}); return; }
      this.update({ connected: true });
      await this.probe(next, info, generation);
    } catch (error) {
      if (generation !== this.generation) return;
      this.update({ connected: Boolean(this.device?.opened), error: errorMessage(error), busy: false, progress: null });
    }
  };

  refresh = async () => {
    if (!this.device?.opened || this.state.busy || !this.state.device) return;
    const generation = ++this.generation;
    this.update({ busy: true, error: null });
    await this.probe(this.device, inspectDevice(this.device), generation);
  };

  private async probe(device: HidDevice, info: DeviceInfo, generation: number) {
    this.abort?.abort();
    this.abort = new AbortController();
    this.update({ busy: true, progress: '正在查询键盘固件', error: null });
    try {
      if (!info.configurationInterface) throw new Error('USB 信息已读取，该接口的报告格式尚不支持固件查询。');
      const firmware = await queryFirmware(device, this.abort.signal, this.timeoutMs);
      if (generation !== this.generation || this.device !== device) return;
      this.update({ device: { ...info, firmware, model: identifyModel(info, firmware), queriedAt: new Date().toISOString() } });
    } catch (error) {
      if (generation !== this.generation) return;
      this.update({ error: errorMessage(error) });
      // Retire a failed exchange before permitting another query on the interface.
      this.device = null;
      this.update({ connected: false });
      await device.close().catch(() => {});
    } finally {
      if (generation === this.generation) this.update({ busy: false, progress: null });
    }
  }

  disconnect = async () => {
    const device = this.device;
    const generation = ++this.generation;
    this.abort?.abort();
    this.device = null;
    this.update({ connected: false, busy: Boolean(device?.opened), progress: device?.opened ? '正在关闭连接' : null, error: null });
    if (device?.opened) {
      try { await device.close(); }
      catch (error) { if (generation === this.generation) this.update({ error: errorMessage(error) }); }
    }
    if (generation === this.generation) this.update({ busy: false, progress: null });
  };

  dispose = async () => {
    this.hid?.removeEventListener('disconnect', this.onDisconnect);
    this.listeners.clear();
    await this.disconnect();
  };
}
