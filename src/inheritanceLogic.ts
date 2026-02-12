// inheritanceLogic.ts
// みずほ銀行「相続手続のご案内」に基づく判定ロジック

// 判定結果の型定義
export type DiagnosisResult = {
  requiredDocuments: string[];
  signatories: string[];
  nextAction: string;
  warnings: string[];
};

// ユーザーの回答データ型
export type UserAnswers = {
  hasWill: 'none' | 'notary' | 'handwritten_legal' | 'handwritten_home'; // 遺言書: なし/公正証書/自筆(法務局)/自筆(自宅)
  hasExecuter: boolean; // 遺言執行者の有無
  agreementStatus: 'undecided' | 'agreed_written' | 'court'; // 遺産分割: 未定/協議書あり/調停・審判
  heirs: ('spouse' | 'child' | 'parent' | 'sibling')[]; // 相続人構成
  hasForeignResidency: boolean; // 海外居住者・外国籍の有無 (P13 外為法)
};

export const diagnoseInheritance = (answers: UserAnswers): DiagnosisResult => {
  const docs: string[] = [];
  const warnings: string[] = [];
  let signatories: string[] = ["代表相続人"];

  // ---------------------------------------------------------
  // 1. 遺言書の判定 (PDF P5)
  // ---------------------------------------------------------
  if (answers.hasWill === 'notary') {
    docs.push("遺言書（公正証書遺言の正本または謄本）");
  } else if (answers.hasWill === 'handwritten_legal') {
    docs.push("遺言書情報証明書（法務局発行）");
  } else if (answers.hasWill === 'handwritten_home') {
    docs.push("遺言書（原本）");
    docs.push("遺言検認調書謄本（または検認済証明書）");
    warnings.push("自宅保管の自筆証書遺言は、家庭裁判所での「検認」が必要です。まだの場合は先に裁判所へ。");
  }

  // 遺言執行者の判定 (PDF P5 分岐)
  if (answers.hasWill !== 'none') {
    if (answers.hasExecuter) {
      signatories = ["遺言執行者"];
      docs.push("遺言執行者の印鑑証明書");
      // 執行者がいる場合、他の相続人の印鑑証明は原則不要（みずほ銀行ルール）
    } else {
      signatories = ["受遺者（財産をもらう人）全員"];
      docs.push("受遺者全員の印鑑証明書");
    }
    // 遺言がある場合は死亡記載の戸籍のみでOKな場合が多いが、念のため
    docs.push("被相続人の死亡の記載がある戸籍謄本（または法定相続情報一覧図）");
  }

  // ---------------------------------------------------------
  // 2. 遺言書がない場合の判定 (PDF P4)
  // ---------------------------------------------------------
  if (answers.hasWill === 'none') {
    docs.push("被相続人の出生から死亡までの連続した戸籍謄本");

    if (answers.agreementStatus === 'court') {
      docs.push("調停調書謄本 または 審判書謄本（＋確定証明書）");
      signatories = ["審判等で指定された相続人"];
      docs.push("指定された相続人の印鑑証明書");
    } else if (answers.agreementStatus === 'agreed_written') {
      docs.push("遺産分割協議書（相続人全員の実印押印があるもの）");
      docs.push("相続人全員の印鑑証明書");
      signatories = ["相続人全員（または協議書で指定された代表者）"];
    } else {
      // 未定（法定相続）
      docs.push("相続人全員の印鑑証明書");
      signatories = ["相続人全員"];
    }
  }

  // ---------------------------------------------------------
  // 3. 相続人構成による追加書類 (PDF P6, P18-21)
  // ---------------------------------------------------------
  // 兄弟姉妹が相続人の場合、親の戸籍も必要になるため難易度が高い
  if (answers.heirs.includes('sibling')) {
    docs.push("被相続人のご両親の出生から死亡までの連続した戸籍謄本");
    warnings.push("兄弟姉妹が相続人の場合、集める戸籍の量が非常に多くなります。");
  }
  // 代襲相続（孫など）の判定は簡易化のため割愛していますが、本来は必要です

  // ---------------------------------------------------------
  // 4. 外為法に関する確認 (PDF P13)
  // ---------------------------------------------------------
  if (answers.hasForeignResidency) {
    docs.push("非居住者等の申告書（銀行所定）");
    docs.push("サイン証明書（印鑑証明書の代わり・領事館等で取得）");
    warnings.push("海外居住者がいる場合、郵送のやり取りに時間がかかります。");
  } else {
    // チェックボックスのみ
    docs.push("外為法に基づく確認事項（相続関係届書内のチェック欄）");
  }

  // ---------------------------------------------------------
  // 5. 共通必須書類 (PDF P3)
  // ---------------------------------------------------------
  docs.push("相続関係届書（みずほ銀行指定用紙）");
  docs.push("通帳・証書・キャッシュカード（紛失時は届出書に記載）");
  docs.push("手続きする人の実印");

  return {
    requiredDocuments: Array.from(new Set(docs)), // 重複排除
    signatories,
    nextAction: "上記の書類を揃えて、みずほ銀行 相続オフィス (0120-817-114) へ電話し、専用封筒を取り寄せてください。",
    warnings
  };
};
