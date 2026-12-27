"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, FileText, Trash2, Upload } from "lucide-react";
import { OnboardingHeader } from "@/components/layouts/OnboardingHeader";
import { PreviewNotice } from "@/components/common/PreviewNotice";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useSession } from "@/context/SessionContext";
import { CredentialFileItem } from "@/types";

interface CredentialUploadViewProps {
  role: "trainer" | "brand";
  inPortal?: boolean;
}

export function CredentialUploadView({ role, inPortal = false }: CredentialUploadViewProps) {
  const router = useRouter();
  const { submitCredentials, currentTrainerProfile, currentBrandProfile } = useSession();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const existingFiles =
    role === "trainer"
      ? currentTrainerProfile?.credentials ?? []
      : currentBrandProfile?.credentials ?? [];

  const [files, setFiles] = useState<CredentialFileItem[]>(existingFiles);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    const added: CredentialFileItem[] = Array.from(fileList).map((f) => ({
      id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: f.name,
      sizeBytes: f.size,
      type: f.type || "application/octet-stream",
      uploadedAt: new Date().toISOString(),
    }));
    setFiles((prev) => [...prev, ...added]);
  };

  const handleSubmit = async () => {
    if (files.length === 0) {
      setError("Please attach at least one credential document before submitting.");
      return;
    }

    setError(null);
    setLoading(true);
    const res = await submitCredentials(role, files);
    setLoading(false);

    if (!res.ok) {
      setError(res.error || "Unable to submit credentials.");
      return;
    }

    router.push("/verification-success");
  };

  const suggestedCopy =
    role === "trainer"
      ? "Suggested: Certified Trainer Certificate, Government ID, Liability Insurance"
      : "Suggested: Business Registration, GST Certificate, Brand Authorization Letter";

  const content = (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF8A00]">
          VERIFY CREDENTIALS
        </p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Credential Upload
        </h1>
        <p className="mt-1 text-xs text-[#B8B0A8]">
          Help keep the FITQORA ecosystem trusted. Upload the documents that support your application.
        </p>
      </div>

      <PreviewNotice message="Files stay in temporary browser state for verification preview. No documents are permanently uploaded without a backend." />

      <Card className="space-y-5">
        <div>
          <h2 className="text-sm font-bold text-white">Your Documents</h2>
          <p className="mt-0.5 text-xs text-[#B8B0A8]">
            Accepted formats: PDF, PNG, JPG. Select files from your device or drop them below.
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.png,.jpg,.jpeg"
          onChange={(e) => handleFilesSelected(e.target.files)}
          className="hidden"
        />

        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFilesSelected(e.dataTransfer.files);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition ${
            dragging
              ? "border-[#FF8A00] bg-[#FF8A00]/10"
              : "border-[#4A3E44] bg-[#101522] hover:border-[#FF8A00]/60"
          }`}
        >
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#FF8A00]/15 text-[#FF8A00]">
            <Upload className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-white">Drag &amp; drop your documents here</p>
          <p className="mt-1 text-xs text-[#B8B0A8]">or click to browse from your computer</p>
        </div>

        {files.length > 0 && (
          <div className="space-y-2">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between rounded-xl border border-[#3B3238] bg-[#101522] px-4 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <FileText className="h-4 w-4 shrink-0 text-[#FF8A00]" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-white">{file.name}</p>
                    <p className="text-[11px] text-[#B8B0A8]">
                      {(file.sizeBytes / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFiles((prev) => prev.filter((item) => item.id !== file.id))}
                  aria-label={`Remove ${file.name}`}
                  className="rounded-lg p-1.5 text-[#B8B0A8] hover:bg-[#392F30] hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <p className="text-[11px] text-[#B8B0A8]">{suggestedCopy}</p>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <Button fullWidth size="lg" loading={loading} onClick={handleSubmit}>
          Submit for verification
          <ArrowRight className="h-4 w-4" />
        </Button>
      </Card>

      <p className="text-[11px] text-[#B8B0A8]">
        Applications are added to your session verification queue for administrative review.
      </p>
    </div>
  );

  if (inPortal) return content;

  return (
    <div className="flex min-h-screen flex-col bg-[#080B16]">
      <OnboardingHeader
        promptText="Return to workspace?"
        actionLabel="Dashboard"
        actionHref={role === "brand" ? "/brand/dashboard" : "/trainer/dashboard"}
      />
      <main className="flex-1 px-6 py-10">{content}</main>
    </div>
  );
}
