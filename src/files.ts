import { getTreasure } from './bridge';
import type { Result } from './result';

export interface FileReference { id: string; name: string; kind: 'file'; }
export interface DirectoryReference { id: string; name: string; kind: 'directory'; }
export interface FileOpenDialogOptions {
  kind: 'file';
  multiple?: boolean;
  title?: string;
  filters?: Array<{ name: string; extensions: string[] }>;
}

export interface DirectoryOpenDialogOptions {
  kind: 'directory';
  title?: string;
}

export type OpenDialogOptions = FileOpenDialogOptions | DirectoryOpenDialogOptions;

/** Options for the native, single-window system "Save As" dialog. */
export interface SaveDialogOptions {
  title?: string;
  /** Suggested filename shown in the system dialog; this is not a path. */
  defaultFileName: string;
  filters?: Array<{ name: string; extensions: string[] }>;
  /** Optional, previously authorized directory used as the initial location. */
  initialDirectory?: DirectoryReference;
}

export type WriteFileInput =
  | { directory: DirectoryReference; fileName: string; data: Uint8Array; file?: never }
  | { file: FileReference; data: Uint8Array; directory?: never; fileName?: never };

/** File primitives only: choose, read the returned file reference, and write under a directory reference. */
function openDialog(options: FileOpenDialogOptions): Promise<Result<FileReference[]>>;
function openDialog(options: DirectoryOpenDialogOptions): Promise<Result<DirectoryReference>>;
function openDialog(options: OpenDialogOptions) {
  return options.kind === 'file'
    ? getTreasure().files.openDialog(options)
    : getTreasure().files.openDialog(options);
}

export const files = {
  openDialog,
  saveDialog: (options: SaveDialogOptions) => getTreasure().files.saveDialog(options),
  readFile: (file: FileReference) => getTreasure().files.readFile(file),
  writeFile: (input: WriteFileInput) => getTreasure().files.writeFile(input),
};
