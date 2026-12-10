import { useSyncExternalStore } from 'react';
import { hexId } from './device-info';
import type { DeviceInfo } from './device-info';
import type { DeviceInspector } from './inspector';

interface Props {
  inspector: DeviceInspector;
  environmentError: string | null;
}

function InfoField({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="info-field"><dt>{label}</dt><dd>{children}</dd></div>;
}

function DeviceDetails({ device }: { device: DeviceInfo }) {
  const firmware = device.firmware;
  const directionNames = { input: '输入', output: '输出', feature: '特征' };
  return <>
    <section className="information-section" aria-labelledby="parameters-title">
      <div className="section-heading"><h3 id="parameters-title">设备参数</h3><span>USB 描述符 / F9 版本查询</span></div>
      <dl className="information-grid">
        <InfoField label="USB 设备名称">{device.productName || '设备未提供'}</InfoField>
        <InfoField label="识别型号">{device.model || (firmware ? '待识别' : '等待固件响应')}</InfoField>
        <InfoField label="厂商 ID"><code>{hexId(device.vendorId)}</code></InfoField>
        <InfoField label="产品 ID"><code>{hexId(device.productId)}</code></InfoField>
        <InfoField label="设备系列"><code>{firmware?.family || '等待响应'}</code></InfoField>
        <InfoField label="固件版本"><code className="version-value">{firmware?.version || '等待响应'}</code></InfoField>
        <InfoField label="额外版本字段"><code>{firmware?.extraFields.join(' · ') || '—'}</code></InfoField>
        <InfoField label="顶层 Collection">{device.collections.length} 个</InfoField>
        <InfoField label="配置接口">{device.configurationInterface ? '已匹配 64 字节配置接口' : '报告格式待支持'}</InfoField>
        <InfoField label="完整版本响应"><code>{firmware?.raw || '等待响应'}</code></InfoField>
      </dl>
      {firmware?.extraFields.length ? <p className="field-note">额外字段按设备原文显示，具体含义待核实。</p> : null}
    </section>

    <section className="information-section" aria-labelledby="reports-title">
      <div className="section-heading"><h3 id="reports-title">HID 接口与报告</h3><span>{device.reports.length} 个报告描述</span></div>
      <div className="table-scroll" tabIndex={0} aria-label="HID 报告信息，可横向滚动">
        <table>
          <thead><tr><th>Collection</th><th>Usage Page / Usage</th><th>方向</th><th>Report ID</th><th>载荷大小</th></tr></thead>
          <tbody>{device.reports.map((report, index) => <tr key={index}>
            <td><code>{report.collection}</code></td>
            <td><code>{hexId(report.usagePage)} / {hexId(report.usage)}</code></td>
            <td>{directionNames[report.direction]}</td>
            <td><code>{report.reportId}</code></td>
            <td>{report.bits % 8 === 0 ? `${report.bits / 8} 字节` : `${report.bits} 位`}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <details className="raw-details">
        <summary>查看完整描述符与原始版本报文</summary>
        <pre>{JSON.stringify({
          usb: { vendorId: device.vendorId, productId: device.productId, productName: device.productName },
          firmware, collections: device.collections,
        }, null, 2)}</pre>
      </details>
    </section>
  </>;
}

export function App({ inspector, environmentError }: Props) {
  const state = useSyncExternalStore(inspector.subscribe, inspector.getSnapshot);
  const device = state.device;
  const status = state.progress || (state.connected ? '已连接' : state.error ? '连接未完成' : '未连接');
  const connectionHint = state.authorizedCount === 1
    ? '已授权的键盘可直接连接，无需再次选择。'
    : state.authorizedCount > 1
      ? `发现 ${state.authorizedCount} 台已授权键盘，请选择要连接的设备。`
      : '使用 USB 数据线连接键盘，首次授权时设备可能显示为 Program。';
  const deviceTitle = device?.model || device?.firmware?.family || device?.productName || '设备信息';

  return <div className="app-shell">
    <header className="site-header">
      <div className="header-title">
        <a className="brand" href="./" aria-label="nizweb 首页">niz<span>web</span><span className="brand-dot" aria-hidden="true" /></a>
        <h1>设备信息</h1>
      </div>
      <a className="source-link" href="https://github.com/typochecker/nizweb" target="_blank" rel="noreferrer">GitHub 源码</a>
    </header>

    <main>
      <section className="connection-panel" aria-label="连接键盘">
        <div className="connection-copy">
          <div className="connection-status" role="status" aria-live="polite">
            <span className={`status-light ${state.connected ? 'connected' : ''} ${state.busy ? 'busy' : ''}`} aria-hidden="true" />
            <strong>{status}</strong>
          </div>
          {!state.connected && <p>{connectionHint}</p>}
        </div>
        <div className="connection-actions">
          {state.connected ? <>
            <button className="button primary" disabled={state.busy} onClick={() => { void inspector.refresh(); }}>重新探测</button>
            <button className="button secondary" onClick={() => { void inspector.disconnect(); }}>断开连接</button>
          </> : <button className="button primary" disabled={state.busy || Boolean(environmentError)} onClick={() => { void inspector.connect(); }}>
            {state.busy ? '正在连接…' : device ? '重新连接设备' : '连接设备'}
          </button>}
          {state.authorizedCount > 0 && <button className="button secondary" disabled={state.busy || Boolean(environmentError)} onClick={() => { void inspector.connect(true); }}>更换设备</button>}
          {!state.connected && device && !state.busy && <button className="button secondary" onClick={() => { void inspector.disconnect(); }}>清空信息</button>}
          {!state.connected && state.busy && <button className="button secondary" onClick={() => { void inspector.disconnect(); }}>取消连接</button>}
        </div>
      </section>

      {environmentError && <div className="notice" role="status"><strong>当前浏览器环境需要调整</strong><p>{environmentError}</p></div>}
      {state.error && <div className="notice error" role="alert"><strong>探测未完成</strong><p>{state.error}</p></div>}

      {device ? <article className="device-panel" aria-label="设备探测结果" aria-busy={state.busy}>
        <header className="device-header">
          <div className="device-title"><h2>{deviceTitle}</h2><p className="panel-label">{state.connected ? '当前设备' : '本次探测信息'}</p></div>
          {device.queriedAt && <p className="query-time">上次探测 <time dateTime={device.queriedAt}>{new Date(device.queriedAt).toLocaleString('zh-CN')}</time></p>}
        </header>
        <DeviceDetails device={device} />
      </article> : <section className="empty-panel" aria-label="连接准备">
        <div><h2>准备好你的 NiZ 键盘</h2><p>连接后，设备的 USB 信息与固件查询结果会显示在这里。</p></div>
        <dl className="requirements">
          <div><dt>连接方式</dt><dd>USB 数据线</dd></div>
          <div><dt>浏览器</dt><dd>桌面版 Chrome / Edge</dd></div>
          <div><dt>首批适配</dt><dd>ATOM68 · 原有 68EC 系列</dd></div>
        </dl>
      </section>}

      <footer className="site-footer"><p>浏览器直接访问你的 USB 设备，探测数据保留在当前页面。</p><span>nizweb</span></footer>
    </main>
  </div>;
}
