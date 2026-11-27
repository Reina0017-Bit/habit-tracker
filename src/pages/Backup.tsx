
import { useState } from "react";
import type { ChangeEvent, Dispatch, SetStateAction } from "react";

import type { AppData } from "../services/storageService";
import { saveAppData } from "../services/storageService";
import {
  downloadBackup,
  parseBackupJson,
} from "../services/backupService";

type BackupProps = {
  data: AppData;
  setData: Dispatch<SetStateAction<AppData>>;
};

function Backup({ data, setData }: BackupProps) {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  // バックアップファイルをダウンロード
  const handleDownload = () => {
    try {
      setError(null);
      setMessage(null);

      downloadBackup(data);

      setMessage("バックアップファイルを作成しました。");
    } catch {
      setError("バックアップの作成に失敗しました。");
    }
  };

  // バックアップファイルを読み込む
  const handleFileChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError(null);
    setMessage(null);
    setIsRestoring(true);

    try {
      // ファイルの内容を読み込む
      const json = await file.text();

      // JSONの解析とデータ形式の検証
      const restoredData = parseBackupJson(json);

      // 検証成功後に上書き確認
      const confirmed = window.confirm(
        "現在のデータをすべてバックアップデータで上書きします。\nこの操作は取り消せません。よろしいですか？",
      );

      if (!confirmed) {
        setMessage("復元をキャンセルしました。");
        return;
      }

      // 保存に成功してから画面のデータを更新
      saveAppData(restoredData);
      setData(restoredData);

      setMessage("バックアップデータを復元しました。");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "バックアップの復元に失敗しました。",
      );
    } finally {
      setIsRestoring(false);

      // 同じファイルを再度選択できるようにする
      event.target.value = "";
    }
  };

  return (
    <div className="backup-page">
      <header className="page-header">
        <h1>バックアップ</h1>
        <p>習慣や達成記録を保存・復元できます。</p>
      </header>

      <section className="backup-section">
        <h2>バックアップの作成</h2>
        <p>
          現在の習慣・スケジュール・達成記録を
          JSONファイルとして保存します。
        </p>

        <button
          type="button"
          className="primary-button"
          onClick={handleDownload}
        >
          バックアップをダウンロード
        </button>
      </section>

      <section className="backup-section">
        <h2>バックアップから復元</h2>
        <p>
          保存したJSONファイルを選択して、
          データを復元します。
        </p>

        <p className="backup-warning">
          注意：現在のデータはすべて上書きされます。
        </p>

        <label className="secondary-button backup-file-label">
          {isRestoring ? "読み込み中..." : "ファイルを選択"}
          <input
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            disabled={isRestoring}
            hidden
          />
        </label>
      </section>

      {error && <p className="error-message">{error}</p>}
      {message && <p className="success-message">{message}</p>}
    </div>
  );
}

export default Backup;
