import { createRoot } from 'react-dom/client';
import { App } from './App';
import { DeviceInspector } from './inspector';
import type { HidAccess } from './hid-types';
import './styles.css';

const hid = (navigator as Navigator & { hid?: HidAccess }).hid ?? null;
const policyDocument = document as Document & {
  permissionsPolicy?: { allowsFeature(feature: string): boolean };
  featurePolicy?: { allowsFeature(feature: string): boolean };
};
const policy = policyDocument.permissionsPolicy ?? policyDocument.featurePolicy;
let environmentError: string | null = null;
if (!window.isSecureContext) environmentError = '请通过 HTTPS 网站或 localhost 本地服务打开此页面。';
else if (!hid) environmentError = '请在桌面版 Chrome 或 Edge 中打开此页面，以使用 WebHID 连接键盘。';
else if (policy && !policy.allowsFeature('hid')) environmentError = '此页面的 USB 权限受到嵌入环境限制，请在 Chrome 或 Edge 的独立标签页中打开。';

const inspector = new DeviceInspector(hid);
createRoot(document.getElementById('root')!).render(<App inspector={inspector} environmentError={environmentError} />);
if (!environmentError) void inspector.restore();
