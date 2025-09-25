import * as monaco from 'monaco-editor';
import './input.css';
import { rootifyConfig } from './rootifier';

// Monaco Editor instances
let originalEditor: monaco.editor.IStandaloneCodeEditor;
let rootifiedEditor: monaco.editor.IStandaloneCodeEditor;

const monacoFontSize = 12
const monacoTabSize = 4
const monacoTheme = "vs-dark"
const monacoLineNumbers = "on"
const monacoWordWrap = "off"

document.addEventListener('DOMContentLoaded', () => {
    initializeEditors();
    
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    const copyBtn = document.getElementById('copyBtn') as HTMLButtonElement;
    const downloadBtn = document.getElementById('downloadBtn') as HTMLButtonElement;
    const leftLineCount = document.getElementById('leftLineCount') as HTMLDivElement;
    const rightLineCount = document.getElementById('rightLineCount') as HTMLDivElement;

    let autoRootifyTimer: NodeJS.Timeout | null = null;


    function initializeEditors(): void {

        originalEditor = monaco.editor.create(document.getElementById('originalEditor')!, {
            value: '',
            language: 'plaintext',
            theme: monacoTheme,
            fontSize: monacoFontSize,
            tabSize: monacoTabSize,
            lineNumbers: monacoLineNumbers,
            wordWrap: monacoWordWrap,
            scrollBeyondLastLine: false,
            minimap: { enabled: true },
            automaticLayout: true,
            folding: true,
            renderWhitespace: 'boundary',
            insertSpaces: true,
            bracketPairColorization: { enabled: true },
            smoothScrolling: true,
            cursorSmoothCaretAnimation: 'on',
            contextmenu: true,
            selectOnLineNumbers: true,
            scrollbar: {
                vertical: 'auto',
                horizontal: 'visible'
            }
        });

        rootifiedEditor = monaco.editor.create(document.getElementById('rootifiedEditor')!, {
            value: '',
            readOnly: true, // READ ONLY
            language: 'plaintext',
            theme: monacoTheme,
            fontSize: monacoFontSize,
            tabSize: monacoTabSize,
            lineNumbers: monacoLineNumbers,
            wordWrap: monacoWordWrap,
            scrollBeyondLastLine: false,
            minimap: { enabled: true },
            automaticLayout: true,
            folding: true,
            renderWhitespace: 'boundary',
            insertSpaces: true,
            bracketPairColorization: { enabled: true },
            smoothScrolling: true,
            cursorSmoothCaretAnimation: 'on',
            contextmenu: true,
            selectOnLineNumbers: true,
            scrollbar: {
                vertical: 'auto',
                horizontal: 'auto'
            }
        });

        originalEditor.onDidChangeModelContent(() => {
            updateLineCounts();
            if (autoRootifyTimer) {
                clearTimeout(autoRootifyTimer);
            }
            autoRootifyTimer = setTimeout(() => {
                performRootify();
            }, 300);
        });
    }


    function updateLineCounts(): void {
        const leftLines = originalEditor.getValue().split('\n').length;
        const rightLines = rootifiedEditor.getValue().split('\n').length;
        
        leftLineCount.textContent = `Lines: ${leftLines}`;
        rightLineCount.textContent = `Lines: ${rightLines}`;
    }

    function performRootify(): void {
        const input = originalEditor.getValue().trim();
        
        if (!input) {
            rootifiedEditor.setValue('');
            updateLineCounts();
            return;
        }

        try {
            const result = rootifyConfig(input);
            
            if (result.success && result.result) {
                rootifiedEditor.setValue(result.result);
                updateLineCounts();
            } else {
                rootifiedEditor.setValue('');
                updateLineCounts();
            }
        } catch (error) {
            rootifiedEditor.setValue('');
            updateLineCounts();
        }
    }

    fileInput.addEventListener('change', (event) => {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            originalEditor.setValue(content);
            performRootify();
        };
        reader.readAsText(file);
    });

    copyBtn.addEventListener('click', async () => {
        const content = rootifiedEditor.getValue().trim();
        if (!content) return;
        await navigator.clipboard.writeText(content);
    });

    downloadBtn.addEventListener('click', () => {
        const content = rootifiedEditor.getValue().trim();
        if (!content) return;

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'rootified.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    updateLineCounts();
    
    if (originalEditor && originalEditor.getValue().trim()) {
        performRootify();
    }
});