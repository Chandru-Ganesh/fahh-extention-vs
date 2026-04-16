import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import * as cp from 'child_process';

let isPlaying = false;

function playSound(soundPath: string) {
    if (isPlaying) return;
    isPlaying = true;
    const platform = process.platform;
    let cmd: string;
    if (platform === 'win32') {
        cmd = `powershell -c "Add-Type -AssemblyName presentationCore; $p = New-Object System.Windows.Media.MediaPlayer; $p.Open('${soundPath}'); $p.Play(); Start-Sleep -Milliseconds 2000"`;
    } else if (platform === 'darwin') {
        cmd = `afplay "${soundPath}"`;
    } else {
        // for Linux
        cmd = `aplay "${soundPath}" 2>/dev/null || paplay "${soundPath}" 2>/dev/null || ffplay -nodisp -autoexit "${soundPath}" 2>/dev/null`;
    }
    cp.exec(cmd, () => {
        isPlaying = false;
    });
}

export function activate(context: vscode.ExtensionContext) {
    const platform = process.platform;
    // Cross platform plays.
    const errorSound = platform === 'win32' ? 'fail.mp3' : 'fahh.wav';
    const terminalSound = platform === 'win32' ? 'fahh.wav' : 'fahh.wav';
    const soundPath = path.join(context.extensionPath, 'sounds', errorSound);
    const terminalSoundPath = path.join(context.extensionPath, 'sounds', terminalSound);
    if (!fs.existsSync(soundPath)) {
        vscode.window.showWarningMessage('Missing: ' + soundPath);
        return;
    }
    if (!fs.existsSync(terminalSoundPath)) {
        vscode.window.showWarningMessage('Missing: ' + terminalSoundPath);
        return;
    }
    context.subscriptions.push(
        vscode.workspace.onDidSaveTextDocument((doc) => {
            const diags = vscode.languages.getDiagnostics(doc.uri);
            const hasError = diags.some(d => d.severity === vscode.DiagnosticSeverity.Error);
            if (hasError) {
                playSound(soundPath);
            }
        }),

        vscode.window.onDidEndTerminalShellExecution((event) => {
            if (event.exitCode !== undefined && event.exitCode !== 0) {
                playSound(terminalSoundPath);
            }
        })
    );
}
export function deactivate() {}