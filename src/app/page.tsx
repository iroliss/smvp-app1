"use client";

import { useState } from "react";
import { diagnoseInheritance } from "@/inheritanceLogic";
import type { UserAnswers } from "@/inheritanceLogic";

type HeirType = "spouse" | "child" | "parent" | "sibling";

const STEPS = [
  { id: 1, label: "遺言書の有無" },
  { id: 2, label: "遺産分割・執行者" },
  { id: 3, label: "相続人の構成" },
  { id: 4, label: "海外居住者" },
];

export default function DiagnosisWizardPage() {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<Partial<UserAnswers>>({
    hasWill: undefined,
    hasExecuter: false,
    agreementStatus: "undecided",
    heirs: [],
    hasForeignResidency: false,
  });

  const hasWill = answers.hasWill;
  const isWillNone = hasWill === "none";
  const isWillSome = hasWill && hasWill !== "none";

  const goNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const goBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const toggleHeir = (h: HeirType) => {
    const current = answers.heirs ?? [];
    const next = current.includes(h)
      ? current.filter((x) => x !== h)
      : [...current, h];
    setAnswers((a) => ({ ...a, heirs: next }));
  };

  const buildFullAnswers = (): UserAnswers => ({
    hasWill: hasWill ?? "none",
    hasExecuter: answers.hasExecuter ?? false,
    agreementStatus: answers.agreementStatus ?? "undecided",
    heirs: answers.heirs ?? [],
    hasForeignResidency: answers.hasForeignResidency ?? false,
  });

  const result = step === 5 ? diagnoseInheritance(buildFullAnswers()) : null;

  return (
    <div className="min-h-screen bg-bank-blue-bg py-8 px-4">
      <div className="mx-auto max-w-2xl">
        {/* ヘッダー */}
        <header className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-bank-blue-dark">
            相続手続 書類診断
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            みずほ銀行の相続手続に必要な書類を案内します
          </p>
        </header>

        {/* ステップインジケータ（結果画面以外） */}
        {step <= 4 && (
          <div className="mb-8 flex justify-center gap-2">
            {STEPS.map((s) => (
              <div
                key={s.id}
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium ${
                  s.id === step
                    ? "bg-bank-blue text-white"
                    : s.id < step
                      ? "bg-bank-blue-light text-bank-blue"
                      : "bg-white text-gray-400 ring-1 ring-gray-200"
                }`}
              >
                {s.id}
              </div>
            ))}
          </div>
        )}

        {/* メインカード */}
        <main className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 sm:p-8">
          {step === 1 && (
            <Step1
              value={hasWill}
              onChange={(v) => setAnswers((a) => ({ ...a, hasWill: v }))}
              onNext={goNext}
              onBack={goBack}
            />
          )}

          {step === 2 && hasWill === undefined && (
            <Step1
              value={undefined}
              onChange={(v) => setAnswers((a) => ({ ...a, hasWill: v }))}
              onNext={goNext}
              onBack={goBack}
            />
          )}
          {step === 2 && isWillNone && (
            <Step2NoWill
              value={answers.agreementStatus ?? "undecided"}
              onChange={(v) =>
                setAnswers((a) => ({ ...a, agreementStatus: v }))
              }
              onNext={goNext}
              onBack={goBack}
            />
          )}

          {step === 2 && isWillSome && (
            <Step2WithWill
              value={answers.hasExecuter ?? false}
              onChange={(v) => setAnswers((a) => ({ ...a, hasExecuter: v }))}
              onNext={goNext}
              onBack={goBack}
            />
          )}

          {step === 3 && (
            <Step3
              selected={answers.heirs ?? []}
              toggleHeir={toggleHeir}
              onNext={goNext}
              onBack={goBack}
            />
          )}

          {step === 4 && (
            <Step4
              value={answers.hasForeignResidency ?? false}
              onChange={(v) =>
                setAnswers((a) => ({ ...a, hasForeignResidency: v }))
              }
              onNext={() => setStep(5)}
              onBack={goBack}
            />
          )}

          {step === 5 && result && (
            <ResultView result={result} onReset={() => setStep(1)} />
          )}
        </main>

        <p className="mt-6 text-center text-xs text-gray-500">
          本診断は目安です。実際の必要書類は窓口でご確認ください。
        </p>
      </div>
    </div>
  );
}

// --- Q1: 遺言書の有無 ---
function Step1({
  value,
  onChange,
  onNext,
  onBack,
}: {
  value: UserAnswers["hasWill"] | undefined;
  onChange: (v: UserAnswers["hasWill"]) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const options: { value: UserAnswers["hasWill"]; label: string }[] = [
    { value: "none", label: "遺言書はない" },
    { value: "notary", label: "公正証書遺言がある" },
    { value: "handwritten_legal", label: "自筆証書遺言（法務局保管）がある" },
    { value: "handwritten_home", label: "自筆証書遺言（自宅保管）がある" },
  ];
  return (
    <StepFrame
      title="遺言書の有無"
      subtitle="該当するものを1つお選びください"
      onNext={onNext}
      onBack={onBack}
      canNext={value !== undefined}
    >
      <ul className="space-y-2">
        {options.map((opt) => (
          <li key={opt.value}>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3 transition hover:border-bank-blue hover:bg-bank-blue-light/30">
              <input
                type="radio"
                name="hasWill"
                value={opt.value}
                checked={value === opt.value}
                onChange={() => onChange(opt.value)}
                className="h-4 w-4 border-gray-300 text-bank-blue focus:ring-bank-blue"
              />
              <span className="text-gray-800">{opt.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </StepFrame>
  );
}

// --- Q2（遺言なし）: 遺産分割の状況 ---
function Step2NoWill({
  value,
  onChange,
  onNext,
  onBack,
}: {
  value: UserAnswers["agreementStatus"];
  onChange: (v: UserAnswers["agreementStatus"]) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const options: { value: UserAnswers["agreementStatus"]; label: string }[] = [
    { value: "undecided", label: "まだ決まっていない（法定相続のまま）" },
    { value: "agreed_written", label: "遺産分割協議書を作成した" },
    { value: "court", label: "調停・審判で決まった" },
  ];
  return (
    <StepFrame title="遺産分割の状況" subtitle="該当するものを1つお選びください" onNext={onNext} onBack={onBack}>
      <ul className="space-y-2">
        {options.map((opt) => (
          <li key={opt.value}>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3 transition hover:border-bank-blue hover:bg-bank-blue-light/30">
              <input
                type="radio"
                name="agreementStatus"
                value={opt.value}
                checked={value === opt.value}
                onChange={() => onChange(opt.value)}
                className="h-4 w-4 border-gray-300 text-bank-blue focus:ring-bank-blue"
              />
              <span className="text-gray-800">{opt.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </StepFrame>
  );
}

// --- Q2（遺言あり）: 執行者の有無 ---
function Step2WithWill({
  value,
  onChange,
  onNext,
  onBack,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <StepFrame title="遺言執行者の有無" subtitle="遺言で執行者が指定されていますか？" onNext={onNext} onBack={onBack}>
      <ul className="space-y-2">
        <li>
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3 transition hover:border-bank-blue hover:bg-bank-blue-light/30">
            <input
              type="radio"
              name="hasExecuter"
              checked={value === true}
              onChange={() => onChange(true)}
              className="h-4 w-4 border-gray-300 text-bank-blue focus:ring-bank-blue"
            />
            <span className="text-gray-800">いる</span>
          </label>
        </li>
        <li>
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3 transition hover:border-bank-blue hover:bg-bank-blue-light/30">
            <input
              type="radio"
              name="hasExecuter"
              checked={value === false}
              onChange={() => onChange(false)}
              className="h-4 w-4 border-gray-300 text-bank-blue focus:ring-bank-blue"
            />
            <span className="text-gray-800">いない</span>
          </label>
        </li>
      </ul>
    </StepFrame>
  );
}

// --- Q3: 相続人の構成 ---
function Step3({
  selected,
  toggleHeir,
  onNext,
  onBack,
}: {
  selected: HeirType[];
  toggleHeir: (h: HeirType) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const options: { value: HeirType; label: string }[] = [
    { value: "spouse", label: "配偶者" },
    { value: "child", label: "子" },
    { value: "parent", label: "親（直系尊属）" },
    { value: "sibling", label: "兄弟姉妹" },
  ];
  return (
    <StepFrame
      title="相続人の構成"
      subtitle="相続人に含まれる方をすべて選んでください（複数可）"
      onNext={onNext}
      onBack={onBack}
      canNext={selected.length > 0}
    >
      <ul className="space-y-2">
        {options.map((opt) => (
          <li key={opt.value}>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3 transition hover:border-bank-blue hover:bg-bank-blue-light/30">
              <input
                type="checkbox"
                checked={selected.includes(opt.value)}
                onChange={() => toggleHeir(opt.value)}
                className="h-4 w-4 rounded border-gray-300 text-bank-blue focus:ring-bank-blue"
              />
              <span className="text-gray-800">{opt.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </StepFrame>
  );
}

// --- Q4: 海外居住者の有無 ---
function Step4({
  value,
  onChange,
  onNext,
  onBack,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <StepFrame
      title="海外居住者・外国籍の有無"
      subtitle="相続人に海外に住んでいる方や外国籍の方はいますか？（外為法の確認）"
      onNext={onNext}
      onBack={onBack}
    >
      <ul className="space-y-2">
        <li>
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3 transition hover:border-bank-blue hover:bg-bank-blue-light/30">
            <input
              type="radio"
              name="hasForeignResidency"
              checked={value === true}
              onChange={() => onChange(true)}
              className="h-4 w-4 border-gray-300 text-bank-blue focus:ring-bank-blue"
            />
            <span className="text-gray-800">いる</span>
          </label>
        </li>
        <li>
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3 transition hover:border-bank-blue hover:bg-bank-blue-light/30">
            <input
              type="radio"
              name="hasForeignResidency"
              checked={value === false}
              onChange={() => onChange(false)}
              className="h-4 w-4 border-gray-300 text-bank-blue focus:ring-bank-blue"
            />
            <span className="text-gray-800">いない</span>
          </label>
        </li>
      </ul>
    </StepFrame>
  );
}

// --- 結果表示 ---
function ResultView({
  result,
  onReset,
}: {
  result: {
    requiredDocuments: string[];
    signatories: string[];
    nextAction: string;
    warnings: string[];
  };
  onReset: () => void;
}) {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-bank-blue-dark">
        ご用意いただく書類
      </h2>

      <section>
        <h3 className="mb-2 text-sm font-semibold text-gray-600">
          必要書類一覧
        </h3>
        <ul className="list-inside list-disc space-y-1 rounded-lg bg-bank-blue-light/40 p-4 text-gray-800">
          {result.requiredDocuments.map((doc, i) => (
            <li key={i}>{doc}</li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold text-gray-600">
          署名・押印する方
        </h3>
        <p className="rounded-lg bg-gray-50 px-4 py-3 text-gray-800">
          {result.signatories.join("、")}
        </p>
      </section>

      {result.warnings.length > 0 && (
        <section>
          <h3 className="mb-2 text-sm font-semibold text-amber-700">
            ご注意
          </h3>
          <ul className="list-inside list-disc space-y-1 rounded-lg bg-amber-50 p-4 text-amber-800">
            {result.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-lg bg-bank-blue-light/60 p-4">
        <h3 className="mb-2 text-sm font-semibold text-bank-blue-dark">
          次のステップ
        </h3>
        <p className="text-gray-800">{result.nextAction}</p>
      </section>

      <div className="flex justify-center pt-4">
        <button
          type="button"
          onClick={onReset}
          className="rounded-lg bg-gray-100 px-6 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-200"
        >
          最初からやり直す
        </button>
      </div>
    </div>
  );
}

// --- 共通ステップフレーム ---
function StepFrame({
  title,
  subtitle,
  children,
  onNext,
  onBack,
  canNext = true,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onNext: () => void;
  onBack: () => void;
  canNext?: boolean;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-bank-blue-dark">{title}</h2>
        {subtitle && (
          <p className="mt-1 text-sm text-gray-600">{subtitle}</p>
        )}
      </div>
      <div>{children}</div>
      <div className="flex justify-between border-t border-gray-100 pt-6">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          戻る
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!canNext}
          className="rounded-lg bg-bank-blue px-5 py-2.5 text-sm font-medium text-white transition hover:bg-bank-blue-dark disabled:opacity-50 disabled:hover:bg-bank-blue"
        >
          次へ
        </button>
      </div>
    </div>
  );
}
