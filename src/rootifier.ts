export class SROSRootifier {
    private configStack: string[] = ['/configure'];
    private rootifiedConfig: string[] = [];
    private previousIndentLevel: number = 0;

    public rootify(inputConfig: string): string {
        const configLines = inputConfig.split('\n');
        this.configStack = ['/configure'];
        this.rootifiedConfig = [];
        this.previousIndentLevel = 0;

        const cleanConfig = this.removeInsignificantLines(configLines);

        for (let i = 0; i < cleanConfig.length; i++) {
            const line = cleanConfig[i];

            if (line.trim() === 'exit') {
                this.configStack.pop();
                this.previousIndentLevel -= 4;
                continue;
            }

            const currentIndentLevel = this.getIndentLevel(line);

            this.processIndentLevel(currentIndentLevel);

            this.configStack.push(line.trim());
            this.previousIndentLevel = currentIndentLevel;

            if (this.shouldOutputLine(i, cleanConfig)) {
                this.rootifiedConfig.push(this.configStack.join(' '));
            }
        }

        return this.rootifiedConfig.join('\n');
    }

    private removeInsignificantLines(config: string[]): string[] {
        return config.filter(line => this.isConfigStatement(line));
    }

    private isConfigStatement(line: string): boolean {
        if (line.trim() === '' || line.trim() === 'configure') {
            return false;
        }
        return line.startsWith('    ') || line.trim() === 'exit';
    }

    private getIndentLevel(line: string): number {
        return line.length - line.trimStart().length;
    }

    private processIndentLevel(currentLevel: number): void {
        if (currentLevel > this.previousIndentLevel) {
            this.handleSpecialCases();
        } else if (currentLevel < this.previousIndentLevel) {
            const levelDiff = (this.previousIndentLevel - currentLevel) / 4;
            for (let i = 0; i < levelDiff; i++) {
                this.configStack.pop();
            }
        } else if (currentLevel === this.previousIndentLevel && this.configStack.length > 1) {
            this.configStack.pop();
        }
    }

    private handleSpecialCases(): void {
        if (this.configStack.length === 0) return;
        
        const lastCommand = this.configStack[this.configStack.length - 1];

        if (/\screate$/.test(lastCommand)) {
            this.rootifiedConfig.push(this.configStack.join(' '));
            this.configStack[this.configStack.length - 1] = lastCommand
                .replace(/\screate$/, '')
                .replace(/\sname\s"[^"]*"/, '')
                .replace(/router\sBase/, 'router');
        }
    }

    private shouldOutputLine(index: number, config: string[]): boolean {
        if (index === config.length - 1) return true;

        const nextLine = config[index + 1];
        if (nextLine.trim() === 'exit') return true;

        const currentIndentLevel = this.getIndentLevel(config[index]);
        const nextIndentLevel = this.getIndentLevel(nextLine);
        
        return nextIndentLevel <= currentIndentLevel;
    }
}

export interface RootifierResult {
    success: boolean;
    result?: string;
    error?: string;
}

export function rootifyConfig(input: string): RootifierResult {
    try {
        const rootifier = new SROSRootifier();
        const result = rootifier.rootify(input);
        return { success: true, result };
    } catch (error) {
        return { 
            success: false, 
            error: error instanceof Error ? error.message : 'Unknown error occurred'
        };
    }
}