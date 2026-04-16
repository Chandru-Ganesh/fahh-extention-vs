const path = require('path');
const cp = require('child_process');

const extensionPath = 'C:\\Users\\chand\\fahh-error-sound';
const soundPath = path.join(extensionPath, 'sounds', 'fahh.wav');

console.log('Sound path:', soundPath);

const proc = cp.spawnSync('powershell', [
    '-c',
    `(New-Object Media.SoundPlayer '${soundPath}').PlaySync()`
]);

console.log('stdout:', proc.stdout?.toString());
console.log('stderr:', proc.stderr?.toString());
console.log('status:', proc.status);