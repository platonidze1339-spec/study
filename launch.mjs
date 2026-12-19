import {base} from './supabase/functions/generate/provider.mjs';

console.log('ProxyAPI — ' + base);
console.log('Выбор модели в приложении — Настройки → Модель ИИ');
await import('./server.mjs');
