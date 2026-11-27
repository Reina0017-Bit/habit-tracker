import type { AppData } from "./storageService";
import { isAppData } from "./storageService";

// バックアップデータをJSON文字列に変換する
export function createBackupJson(data: AppData): string {
  return JSON.stringify(data, null, 2);
}

// JSON文字列を読み込み、データ形式を検証する
export function parseBackupJson(json: string): AppData {
  let parsedData: unknown;

  try {
    parsedData = JSON.parse(json);
  } catch {
    throw new Error("JSONファイルの形式が正しくありません。");
  }

  if (!isAppData(parsedData)) {
    throw new Error("バックアップデータの形式が正しくありません。");
  }

  return parsedData;
}
import { getToday } from "../utils/date";

// バックアップJSONをファイルとしてダウンロードする
export function downloadBackup(data: AppData): void {
  const json = createBackupJson(data);

  // JSONデータからファイルを作成
  const blob = new Blob([json], {
    type: "application/json",
  });

  // ダウンロード用URLを作成
  const url = URL.createObjectURL(blob);

  // ダウンロード用のリンクを作成
  const link = document.createElement("a");
  link.href = url;
  link.download = `habit-tracker-backup-${getToday()}.json`;

  // ダウンロードを実行
  document.body.appendChild(link);
  link.click();

  // 使用した要素とURLを破棄
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}