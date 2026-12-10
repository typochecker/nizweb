import { afterEach, describe, expect, it, vi } from 'vitest';
import { identifyModel, inspectDevice, parseFirmware, queryFirmware } from '../src/device-info';
import { DeviceInspector } from '../src/inspector';
import type { HidAccess, HidCollection, HidDevice } from '../src/hid-types';

function versionReport(version = '68EC(S)BLe;V1.4.1;V1.1;') {
  const bytes = new Uint8Array(64);
  bytes[1] = 0xf9;
  bytes.set(new TextEncoder().encode(version), 2);
  return bytes;
}

class FakeDevice extends EventTarget implements HidDevice {
  vendorId = 0x0483;
  productId = 0x5132;
  productName = 'Program';
  opened = false;
  reply = true;
  collections: HidCollection[] = [{
    usagePage: 0x8c, usage: 1, type: 1, children: [],
    inputReports: [{ reportId: 0, items: [{ reportSize: 8, reportCount: 64 }] }],
    outputReports: [{ reportId: 0, items: [{ reportSize: 8, reportCount: 64 }] }],
    featureReports: [],
  }];
  open = vi.fn(async () => { this.opened = true; });
  close = vi.fn(async () => { this.opened = false; });
  sendReport = vi.fn(async (_reportId: number, _bytes: Uint8Array) => {
    if (this.reply) this.emit(versionReport());
  });
  emit(bytes: Uint8Array, reportId = 0, device: HidDevice = this) {
    const storage = new Uint8Array(bytes.length + 13);
    storage.set(bytes, 7);
    this.dispatchEvent(Object.assign(new Event('inputreport'), {
      device, reportId, data: new DataView(storage.buffer, 7, bytes.length),
    }));
  }
}

class FakeHid extends EventTarget implements HidAccess {
  selection: HidDevice[];
  authorized: HidDevice[] = [];
  constructor(device = new FakeDevice()) { super(); this.selection = [device]; }
  getDevices = vi.fn(async () => this.authorized);
  requestDevice = vi.fn(async () => {
    this.authorized = [...new Set([...this.authorized, ...this.selection])];
    return this.selection;
  });
  plug(device: FakeDevice) {
    this.authorized = [...new Set([...this.authorized, device])];
    this.dispatchEvent(Object.assign(new Event('connect'), { device }));
  }
  unplug(device: FakeDevice) {
    device.opened = false;
    this.authorized = this.authorized.filter(candidate => candidate !== device);
    this.dispatchEvent(Object.assign(new Event('disconnect'), { device }));
  }
}

const inspectors: DeviceInspector[] = [];
afterEach(async () => {
  await Promise.all(inspectors.splice(0).map(inspector => inspector.dispose()));
  vi.useRealTimers();
});

function setup(device = new FakeDevice(), timeout = 50) {
  const hid = new FakeHid(device);
  const inspector = new DeviceInspector(hid, timeout);
  inspectors.push(inspector);
  return { device, hid, inspector };
}

describe('device information', () => {
  it('recognizes the measured configuration interface and preserves original names', () => {
    const info = inspectDevice(new FakeDevice());
    expect(info).toMatchObject({ productName: 'Program', vendorId: 0x0483, productId: 0x5132, configurationInterface: true });
    expect(info.reports.map(report => [report.direction, report.reportId, report.bits])).toEqual([
      ['input', 0, 512], ['output', 0, 512],
    ]);
  });

  it('retains extra version fields without assigning them hardware semantics', () => {
    const firmware = parseFirmware(versionReport());
    expect(firmware).toMatchObject({
      raw: '68EC(S)BLe;V1.4.1;V1.1;', family: '68EC(S)BLe', version: 'V1.4.1', extraFields: ['V1.1'],
    });
    expect(identifyModel(inspectDevice(new FakeDevice()), firmware)).toBe('ATOM68');
  });

  it.each([new Uint8Array(63), new Uint8Array(64), versionReport('')])('rejects malformed or empty version responses', bytes => {
    expect(() => parseFirmware(bytes)).toThrow();
  });

  it('preserves unknown firmware families without guessing the model', () => {
    const firmware = parseFirmware(versionReport('68pro(S);V9;V2;extra;'));
    expect(firmware.extraFields).toEqual(['V2', 'extra']);
    expect(identifyModel(inspectDevice(new FakeDevice()), firmware)).toBeNull();
  });

  it('recognizes reports nested within the configuration collection', () => {
    const device = new FakeDevice();
    const collection = device.collections[0];
    collection.children.push({ ...collection, children: [] });
    collection.inputReports = [];
    collection.outputReports = [];
    const info = inspectDevice(device);
    expect(info.configurationInterface).toBe(true);
    expect(info.reports[0].collection).toBe('1.1');
  });

  it.each(['usage', 'report-id', 'size', 'pid'])('rejects a mismatched configuration interface (%s)', mismatch => {
    const device = new FakeDevice();
    if (mismatch === 'usage') device.collections[0].usagePage = 1;
    if (mismatch === 'report-id') device.collections[0].outputReports[0].reportId = 1;
    if (mismatch === 'size') device.collections[0].outputReports[0].items[0].reportCount = 63;
    if (mismatch === 'pid') device.productId = 0x5432;
    expect(inspectDevice(device).configurationInterface).toBe(false);
  });
});

describe('firmware exchange', () => {
  it('sends only the 64-byte F9 query with a separate Report ID and reads a non-zero DataView offset', async () => {
    const device = new FakeDevice();
    const firmware = await queryFirmware(device, new AbortController().signal);
    expect(firmware.version).toBe('V1.4.1');
    const expected = new Uint8Array(64);
    expected[1] = 0xf9;
    expect(device.sendReport).toHaveBeenCalledExactlyOnceWith(0, expected);
  });

  it('ignores reports from another device and Report ID', async () => {
    const device = new FakeDevice();
    device.reply = false;
    const query = queryFirmware(device, new AbortController().signal);
    device.emit(versionReport('other;'), 0, new FakeDevice());
    device.emit(versionReport('other;'), 1);
    device.emit(versionReport());
    expect((await query).version).toBe('V1.4.1');
  });

  it('times out even if the physical send is unresolved', async () => {
    vi.useFakeTimers();
    const device = new FakeDevice();
    device.sendReport.mockImplementation(() => new Promise(() => {}));
    const query = queryFirmware(device, new AbortController().signal, 100);
    const assertion = expect(query).rejects.toThrow(/超时/);
    await vi.advanceTimersByTimeAsync(101);
    await assertion;
  });

  it('aborts and removes its input listener', async () => {
    const device = new FakeDevice();
    device.reply = false;
    const remove = vi.spyOn(device, 'removeEventListener');
    const controller = new AbortController();
    const query = queryFirmware(device, controller.signal);
    controller.abort();
    await expect(query).rejects.toMatchObject({ name: 'AbortError' });
    expect(remove).toHaveBeenCalledWith('inputreport', expect.any(Function));
  });
});

describe('connection lifecycle', () => {
  it('opens the picker immediately and queries firmware after connection', async () => {
    const { hid, device, inspector } = setup();
    const connecting = inspector.connect();
    expect(hid.requestDevice).toHaveBeenCalledOnce();
    await connecting;
    expect(inspector.getSnapshot()).toMatchObject({ connected: true, busy: false, error: null,
      device: { model: 'ATOM68', productName: 'Program', firmware: { version: 'V1.4.1' } } });
    expect(device.sendReport).toHaveBeenCalledOnce();
  });

  it('keeps an existing connection when the picker is cancelled', async () => {
    const { hid, inspector } = setup();
    await inspector.connect();
    const previous = inspector.getSnapshot().device;
    hid.selection = [];
    await inspector.connect(true);
    expect(hid.requestDevice).toHaveBeenCalledTimes(2);
    expect(inspector.getSnapshot()).toMatchObject({ connected: true, busy: false, error: null });
    expect(inspector.getSnapshot().device).toBe(previous);
  });

  it('preserves USB information when the firmware query fails', async () => {
    const { device, inspector } = setup();
    device.reply = false;
    await inspector.connect();
    expect(inspector.getSnapshot()).toMatchObject({ connected: false, busy: false,
      device: { productName: 'Program', vendorId: 0x0483, firmware: null } });
    expect(inspector.getSnapshot().error).toMatch(/超时/);
    expect(device.close).toHaveBeenCalledOnce();
  });

  it('shows descriptor information without sending a query to an unsupported interface', async () => {
    const { device, inspector } = setup();
    device.collections[0].outputReports = [];
    await inspector.connect();
    expect(inspector.getSnapshot().device?.configurationInterface).toBe(false);
    expect(device.sendReport).not.toHaveBeenCalled();
    expect(inspector.getSnapshot().error).toMatch(/报告格式/);
  });

  it('clears busy state after unplugging during a pending query', async () => {
    const { device, hid, inspector } = setup();
    device.reply = false;
    const connecting = inspector.connect();
    await vi.waitFor(() => expect(device.sendReport).toHaveBeenCalledOnce(), { interval: 1 });
    hid.unplug(device);
    await connecting;
    device.emit(versionReport());
    expect(inspector.getSnapshot()).toMatchObject({ connected: false, busy: false, progress: null, error: null });
    expect(inspector.getSnapshot().device).toBeNull();
  });

  it('disposes an outstanding picker without opening the late selection', async () => {
    const { device, hid, inspector } = setup();
    let select!: (devices: HidDevice[]) => void;
    hid.requestDevice.mockImplementation(() => new Promise(resolve => { select = resolve; }));
    const connecting = inspector.connect();
    await inspector.dispose();
    select([device]);
    await connecting;
    expect(device.open).not.toHaveBeenCalled();
  });

  it('serializes refreshes and clears all information immediately on disconnect', async () => {
    const { device, inspector } = setup();
    await inspector.connect();
    const refresh = inspector.refresh();
    await inspector.refresh();
    await refresh;
    expect(device.sendReport).toHaveBeenCalledTimes(2);
    const disconnecting = inspector.disconnect();
    expect(inspector.getSnapshot()).toMatchObject({ connected: false, device: null, error: null });
    await disconnecting;
    expect(inspector.getSnapshot()).toMatchObject({ connected: false, busy: false, device: null });
    expect(device.opened).toBe(false);
  });

  it('automatically restores exactly one compatible authorized keyboard without a picker', async () => {
    const { hid, device, inspector } = setup();
    hid.authorized = [device];
    await inspector.restore();
    expect(hid.requestDevice).not.toHaveBeenCalled();
    expect(inspector.getSnapshot()).toMatchObject({ connected: true, authorizedCount: 1,
      device: { firmware: { version: 'V1.4.1' } } });
  });

  it('waits for a click when no devices are authorized, then opens the picker synchronously', async () => {
    const { hid, device, inspector } = setup();
    await inspector.restore();
    expect(device.open).not.toHaveBeenCalled();
    expect(hid.requestDevice).not.toHaveBeenCalled();
    const connecting = inspector.connect();
    expect(hid.requestDevice).toHaveBeenCalledOnce();
    await connecting;
    expect(inspector.getSnapshot().connected).toBe(true);
  });

  it('does not guess between multiple authorized keyboards', async () => {
    const { hid, device, inspector } = setup();
    const other = new FakeDevice();
    hid.authorized = [device, other];
    await inspector.restore();
    expect(inspector.getSnapshot()).toMatchObject({ connected: false, authorizedCount: 2 });
    expect(device.open).not.toHaveBeenCalled();
    expect(other.open).not.toHaveBeenCalled();
    const connecting = inspector.connect();
    expect(hid.requestDevice).toHaveBeenCalledOnce();
    await connecting;
    expect(device.opened).toBe(true);
    expect(other.opened).toBe(false);
  });

  it('filters unrelated interfaces and duplicate references before automatic connection', async () => {
    const { hid, device, inspector } = setup();
    const unrelated = new FakeDevice();
    unrelated.collections[0].usagePage = 1;
    const unsupported = new FakeDevice();
    unsupported.collections[0].outputReports[0].items[0].reportCount = 63;
    hid.authorized = [unrelated, device, unsupported, device];
    await inspector.restore();
    expect(inspector.getSnapshot()).toMatchObject({ connected: true, authorizedCount: 1 });
    expect(unrelated.open).not.toHaveBeenCalled();
    expect(unsupported.open).not.toHaveBeenCalled();
  });

  it('keeps a manual disconnect cleared and reconnects directly using the existing grant', async () => {
    const { hid, device, inspector } = setup();
    await inspector.connect();
    await inspector.disconnect();
    await inspector.restore();
    hid.plug(device);
    expect(inspector.getSnapshot()).toMatchObject({ device: null, connected: false, authorizedCount: 1 });
    expect(device.sendReport).toHaveBeenCalledOnce();
    await inspector.connect();
    expect(hid.requestDevice).toHaveBeenCalledOnce();
    expect(device.sendReport).toHaveBeenCalledTimes(2);
    expect(inspector.getSnapshot().connected).toBe(true);
  });

  it('clears results on physical unplug and restores an authorized replug', async () => {
    const { hid, device, inspector } = setup();
    await inspector.connect();
    hid.unplug(device);
    expect(inspector.getSnapshot()).toMatchObject({ connected: false, device: null, authorizedCount: 0 });
    hid.plug(device);
    await vi.waitFor(() => expect(inspector.getSnapshot().connected).toBe(true), { interval: 1 });
    await vi.waitFor(() => expect(inspector.getSnapshot().busy).toBe(false), { interval: 1 });
    expect(hid.requestDevice).toHaveBeenCalledOnce();
    expect(device.sendReport).toHaveBeenCalledTimes(2);
  });

  it('ignores a late authorized-device enumeration after disconnect', async () => {
    const { hid, device, inspector } = setup();
    let resolve!: (devices: HidDevice[]) => void;
    hid.getDevices.mockImplementation(() => new Promise(done => { resolve = done; }));
    const restoring = inspector.restore();
    await inspector.disconnect();
    resolve([device]);
    await restoring;
    expect(device.open).not.toHaveBeenCalled();
    expect(inspector.getSnapshot()).toMatchObject({ connected: false, device: null, busy: false });
  });

  it('does not open a device unplugged during authorized-device enumeration', async () => {
    const { hid, device, inspector } = setup();
    let resolve!: (devices: HidDevice[]) => void;
    hid.getDevices.mockImplementation(() => new Promise(done => { resolve = done; }));
    const restoring = inspector.restore();
    hid.unplug(device);
    resolve([device]);
    await restoring;
    expect(device.open).not.toHaveBeenCalled();
    expect(inspector.getSnapshot()).toMatchObject({ device: null, authorizedCount: 0, busy: false });
  });

  it('serializes an unfinished open with disconnect and a subsequent reconnect', async () => {
    const { device, inspector } = setup();
    let finishOpen!: () => void;
    device.open.mockImplementationOnce(() => new Promise<void>(resolve => {
      finishOpen = () => { device.opened = true; resolve(); };
    }));
    const connecting = inspector.connect();
    await vi.waitFor(() => expect(device.open).toHaveBeenCalledOnce(), { interval: 1 });
    const disconnecting = inspector.disconnect();
    expect(inspector.getSnapshot().device).toBeNull();
    finishOpen();
    await Promise.all([connecting, disconnecting]);
    expect(device.opened).toBe(false);
    expect(device.sendReport).not.toHaveBeenCalled();
    await inspector.connect();
    expect(device.open).toHaveBeenCalledTimes(2);
    expect(device.close).toHaveBeenCalledOnce();
    expect(inspector.getSnapshot().connected).toBe(true);
    expect(device.opened).toBe(true);
  });

  it('never restores cleared information from a cancelled firmware query', async () => {
    const { device, inspector } = setup();
    device.reply = false;
    const connecting = inspector.connect();
    await vi.waitFor(() => expect(device.sendReport).toHaveBeenCalledOnce(), { interval: 1 });
    await inspector.disconnect();
    await connecting;
    device.emit(versionReport());
    expect(inspector.getSnapshot()).toMatchObject({ connected: false, device: null, error: null, busy: false });
  });

  it('retains an existing connection when choosing another device fails', async () => {
    const { hid, device, inspector } = setup();
    await inspector.connect();
    const previous = inspector.getSnapshot().device;
    hid.requestDevice.mockRejectedValueOnce(new DOMException('Cancelled', 'NotFoundError'));
    await inspector.connect(true);
    expect(inspector.getSnapshot().device).toBe(previous);
    expect(inspector.getSnapshot().connected).toBe(true);
    expect(device.close).not.toHaveBeenCalled();
  });

  it('allows first-time authorization after a discovery failure', async () => {
    const { hid, inspector } = setup();
    hid.getDevices.mockRejectedValueOnce(new Error('discovery failed'));
    await inspector.restore();
    expect(inspector.getSnapshot()).toMatchObject({ busy: false, error: 'discovery failed' });
    const connecting = inspector.connect();
    expect(hid.requestDevice).toHaveBeenCalledOnce();
    await connecting;
    expect(inspector.getSnapshot()).toMatchObject({ connected: true, error: null });
  });

  it('shows a revoked grant as an error and permits choosing a device again', async () => {
    const { hid, device, inspector } = setup();
    hid.authorized = [device];
    device.open.mockRejectedValueOnce(new DOMException('Permission revoked', 'NotAllowedError'));
    await inspector.restore();
    expect(inspector.getSnapshot()).toMatchObject({ connected: false, busy: false, authorizedCount: 0 });
    expect(inspector.getSnapshot().error).toMatch(/权限/);
    expect(device.sendReport).not.toHaveBeenCalled();
    await inspector.connect();
    expect(hid.requestDevice).toHaveBeenCalledOnce();
    expect(inspector.getSnapshot().connected).toBe(true);
  });

  it('clears partial information and errors when a failed-query device is unplugged', async () => {
    const { hid, device, inspector } = setup();
    device.reply = false;
    await inspector.connect();
    expect(inspector.getSnapshot().device).not.toBeNull();
    expect(inspector.getSnapshot().error).not.toBeNull();
    hid.unplug(device);
    expect(inspector.getSnapshot()).toMatchObject({ device: null, error: null, connected: false });
  });
});
