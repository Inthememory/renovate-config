export type PackageManager = 'bun' | 'npm' | 'pnpm' | 'yarn';
export type Run = (
  command: string,
  args: ReadonlyArray<string>,
  cwd: string,
) => void;

export function detectPackageManager(cwd: string): PackageManager | undefined;
export function installCommand(
  packageManager: PackageManager,
  cwd: string,
): readonly [string, ReadonlyArray<string>];
export function installDependencies(cwd: string, run: Run): void;
export function main(
  argv: ReadonlyArray<string>,
  cwd: string,
  run?: Run,
): number;
export const runInherited: Run;
export const tasks: Record<string, (cwd: string, run: Run) => void>;
