import { deviceFilters, identifyModel, inspectDevice, queryFirmware } from './device-info';
import type { DeviceInfo } from './device-info';
import type { HidAccess, HidConnectionEvent, HidDevice } from './hid-types';

export interface InspectorState {
  device: DeviceInfo | null;
  connected: boolean;
  busy: boolean;
  progress: string | null;
  error: string | null;
  authorizedCount: number;
}

function errorMessage(error: unknown) {
  if (error instanceof DOMException && error.name === 'NotAllowedError') {
    return '浏览器未授予设备访问权限，请重新连接并在弹窗中选择键盘。';
  }
  return error instanceof Error ? error.message : '设备操作失败，请重新连接。';
}

export class DeviceInspector {
  private state: InspectorState = { device: null, connected: false, busy: false, progress: null, error: null, authorizedCount: 0 };
  private listeners = new Set<() => void>();
  private device: HidDevice | null = null;
  private displayedDevice: HidDevice | null = null;
  private abort: AbortController | null = null;
  private generation = 0;
  private authorized: HidDevice[] = [];
  private removed = new WeakSet<HidDevice>();
  private operations = new WeakMap<HidDevice, Promise<void>>();
  private automaticConnection = true;
  private disposed = false;

  constructor(private readonly hid: HidAccess | null, private readonly timeoutMs = 3500) {
    hid?.addEventListener('disconnect', this.onDisconnect);
    hid?.addEventListener('connect', this.onConnect);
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

  private remember(devices: HidDevice[]) {
    this.authorized = [...new Set(devices)].filter(device =>
      !this.removed.has(device) && inspectDevice(device).configurationInterface);
    this.update({ authorizedCount: this.authorized.length });
  }

  private onConnect = (event: Event) => {
    if (this.disposed) return;
    const device = (event as HidConnectionEvent).device;
    if (!inspectDevice(device).configurationInterface) return;
    this.removed.delete(device);
    this.remember([...this.authorized, device]);
    if (this.automaticConnection && !this.state.busy && !this.device && this.authorized.length === 1) {
      void this.connect();
    }
  };

  private onDisconnect = (event: Event) => {
    const device = (event as HidConnectionEvent).device;
    this.removed.add(device);
    this.remember(this.authorized.filter(candidate => candidate !== device));
    if (device !== this.device && device !== this.displayedDevice) return;
    this.generation++;
    this.abort?.abort();
    this.device = null;
    this.displayedDevice = null;
    this.update({ device: null, connected: false, busy: false, progress: null, error: null });
  };

  // Keep opens and closes ordered even when disconnect interrupts an unfinished open.
  private operate(device: HidDevice, action: () => Promise<void>) {
    const operation = (this.operations.get(device) ?? Promise.resolve()).catch(() => {}).then(action);
    this.operations.set(device, operation);
    return operation;
  }

  private close(device: HidDevice) {
    return this.operate(device, async () => { if (device.opened) await device.close(); });
  }

  restore = async () => {
    if (!this.hid || this.state.busy || this.device || this.disposed || !this.automaticConnection) return;
    const generation = ++this.generation;
    const previouslyKnown = new Set(this.authorized);
    this.update({ busy: true, progress: '正在查找已授权设备', error: null });
    try {
      const devices = await this.hid.getDevices();
      if (generation !== this.generation) return;
      this.remember([...devices, ...this.authorized.filter(device => !previouslyKnown.has(device))]);
      if (this.authorized.length === 1) await this.open(this.authorized[0], generation);
    } catch (error) {
      await this.connectionFailed(error, generation);
    } finally {
      if (generation === this.generation) this.update({ busy: false, progress: null });
    }
  };

  connect = async (chooseAnother = false) => {
    if (!this.hid || this.state.busy || this.disposed) return;
    const previous = this.state;
    const generation = ++this.generation;
    const reuse = !chooseAnother && this.authorized.length === 1;
    this.update({ busy: true, progress: reuse ? '正在连接已授权设备' : '等待浏览器授权', error: null });
    try {
      // No asynchronous enumeration before requestDevice: preserve the click's user activation.
      const selected = reuse ? [this.authorized[0]] : await this.hid.requestDevice({ filters: deviceFilters });
      if (generation !== this.generation) return;
      if (!selected.length) { this.update({ ...previous, busy: false, progress: null }); return; }
      const next = selected[0];
      this.automaticConnection = true;
      this.removed.delete(next);
      this.remember([...this.authorized, next]);
      await this.open(next, generation);
    } catch (error) {
      await this.connectionFailed(error, generation);
    } finally {
      if (generation === this.generation) this.update({ busy: false, progress: null });
    }
  };

  private async open(next: HidDevice, generation: number) {
    if (this.device && this.device !== next) {
      const previous = this.device;
      this.device = null;
      this.displayedDevice = null;
      this.update({ device: null, connected: false });
      await this.close(previous);
    }
    if (generation !== this.generation) return;
    const info = inspectDevice(next);
    this.device = next;
    this.displayedDevice = next;
    this.update({ device: info, connected: false, progress: '正在打开 USB 接口' });
    await this.operate(next, async () => {
      if (generation !== this.generation) return;
      if (!next.opened) await next.open();
      if (generation !== this.generation && next.opened) await next.close().catch(() => {});
    });
    if (generation !== this.generation) return;
    this.update({ connected: true });
    await this.probe(next, info, generation);
  }

  private async connectionFailed(error: unknown, generation: number) {
    if (generation !== this.generation) return;
    // A cancelled/denied device chooser must not destroy an existing session.
    if (this.device?.opened && this.state.connected) {
      this.update({ error: errorMessage(error) });
      return;
    }
    const device = this.device;
    this.device = null;
    if (error instanceof DOMException && error.name === 'NotAllowedError' && device) {
      this.remember(this.authorized.filter(candidate => candidate !== device));
    }
    this.update({ connected: false, error: errorMessage(error) });
    if (device) await this.close(device).catch(() => {});
  }

  refresh = async () => {
    if (!this.device?.opened || this.state.busy || !this.state.device) return;
    const generation = ++this.generation;
    const info = inspectDevice(this.device);
    this.update({ device: info, busy: true, error: null });
    await this.probe(this.device, info, generation);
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
      await this.close(device).catch(() => {});
    } finally {
      if (generation === this.generation) this.update({ busy: false, progress: null });
    }
  }

  disconnect = async () => {
    this.automaticConnection = false;
    const device = this.device;
    const generation = ++this.generation;
    this.abort?.abort();
    this.device = null;
    this.displayedDevice = null;
    this.update({ device: null, connected: false, busy: Boolean(device), progress: device ? '正在关闭连接' : null, error: null });
    if (device) {
      try { await this.close(device); }
      catch (error) { if (generation === this.generation) this.update({ error: errorMessage(error) }); }
    }
    if (generation === this.generation) this.update({ busy: false, progress: null });
  };

  dispose = async () => {
    this.disposed = true;
    this.hid?.removeEventListener('connect', this.onConnect);
    this.hid?.removeEventListener('disconnect', this.onDisconnect);
    this.listeners.clear();
    await this.disconnect();
  };
}
