export interface HidReportItem {
  reportSize: number;
  reportCount: number;
}

export interface HidReport {
  reportId: number;
  items: HidReportItem[];
}

export interface HidCollection {
  usagePage: number;
  usage: number;
  type: number;
  children: HidCollection[];
  inputReports: HidReport[];
  outputReports: HidReport[];
  featureReports: HidReport[];
}

export interface HidDevice extends EventTarget {
  readonly vendorId: number;
  readonly productId: number;
  readonly productName: string;
  readonly collections: HidCollection[];
  readonly opened: boolean;
  open(): Promise<void>;
  close(): Promise<void>;
  sendReport(reportId: number, data: Uint8Array): Promise<void>;
}

export interface HidAccess extends EventTarget {
  getDevices(): Promise<HidDevice[]>;
  requestDevice(options: {
    filters: { vendorId: number; productId: number; usagePage: number; usage: number }[];
  }): Promise<HidDevice[]>;
}

export interface HidInputEvent extends Event {
  device: HidDevice;
  reportId: number;
  data: DataView;
}

export interface HidConnectionEvent extends Event {
  device: HidDevice;
}
