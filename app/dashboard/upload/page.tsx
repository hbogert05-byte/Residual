"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { formatFileSize } from "@/lib/utils";
import {
  Upload,
  X,
  FileText,
  Loader2,
  CheckCircle,
  AlertCircle,
  Info,
} from "lucide-react";

interface FileEntry {
  file: File;
  periodLabel: string;
  id: string;
}

type UploadPhase = "idle" | "uploading" | "analyzing" | "done" | "error";

export default function UploadPage() {
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<FileEntry[]>([]);
  const [phase, setPhase] = useState<UploadPhase>("idle");
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const addFiles = useCallback((newFiles: File[]) => {
    const pdfs = newFiles.filter((f) => f.type === "application/pdf" || f.name.endsWith(".pdf"));
    if (pdfs.length !== newFiles.length) {
      toast({ title: "Only PDF files are supported", variant: "destructive" });
    }
    setFiles((prev) => {
      const combined = [
        ...prev,
        ...pdfs.map((f) => ({
          file: f,
          periodLabel: "",
          id: `${f.name}-${Date.now()}-${Math.random()}`,
        })),
      ];
      if (combined.length > 6) {
        toast({ title: "Maximum 6 statements per audit", variant: "destructive" });
        return combined.slice(0, 6);
      }
      return combined;
    });
  }, [toast]);

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const updatePeriodLabel = (id: string, label: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, periodLabel: label } : f))
    );
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      addFiles(Array.from(e.dataTransfer.files));
    },
    [addFiles]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(Array.from(e.target.files));
    }
    e.target.value = "";
  };

  const handleSubmit = async () => {
    if (files.length === 0) return;

    try {
      setPhase("uploading");
      setProgress(10);
      setStatusMessage("Uploading PDFs…");

      const formData = new FormData();
      files.forEach((entry) => {
        formData.append("files", entry.file);
        formData.append("period_labels", entry.periodLabel);
      });

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        const err = await uploadRes.json();
        throw new Error(err.error || "Upload failed");
      }

      const { statements } = await uploadRes.json();
      const statementIds = statements.map((s: { id: string }) => s.id);

      setProgress(40);
      setPhase("analyzing");
      setStatusMessage("Extracting and analyzing statement data with AI…");

      // Poll progress simulation
      const progressInterval = setInterval(() => {
        setProgress((p) => Math.min(p + 3, 85));
      }, 800);

      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statement_ids: statementIds }),
      });

      clearInterval(progressInterval);

      if (!analyzeRes.ok) {
        const err = await analyzeRes.json();
        throw new Error(err.error || "Analysis failed");
      }

      const { audit } = await analyzeRes.json();

      setProgress(100);
      setPhase("done");
      setStatusMessage("Analysis complete! Redirecting…");

      setTimeout(() => {
        router.push(`/dashboard/audit/${audit.id}`);
      }, 1200);
    } catch (err) {
      setPhase("error");
      setProgress(0);
      const message = err instanceof Error ? err.message : "Something went wrong";
      setStatusMessage(message);
      toast({ title: "Audit failed", description: message, variant: "destructive" });
    }
  };

  const isProcessing = phase === "uploading" || phase === "analyzing";

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">New Audit</h1>
        <p className="text-gray-500">
          Upload 1–6 months of merchant processing statements to begin.
        </p>
      </div>

      {/* Drop zone */}
      <Card className="mb-6">
        <CardContent className="p-0">
          <div
            className={`relative border-2 border-dashed rounded-lg p-10 text-center transition-colors cursor-pointer ${
              isDragging
                ? "border-emerald-500 bg-emerald-50"
                : "border-gray-200 hover:border-emerald-300 hover:bg-gray-50"
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              multiple
              className="hidden"
              onChange={handleFileInput}
            />
            <Upload className="h-10 w-10 text-gray-400 mx-auto mb-3" />
            <p className="font-semibold text-gray-700 mb-1">
              Drop PDFs here or click to browse
            </p>
            <p className="text-sm text-gray-500">PDF only · Up to 6 files · 20 MB each</p>
          </div>
        </CardContent>
      </Card>

      {/* File list */}
      {files.length > 0 && (
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              Files ({files.length}/6)
            </CardTitle>
            <CardDescription>
              Add a period label to help identify each statement (optional but recommended)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {files.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
              >
                <FileText className="h-5 w-5 text-emerald-600 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {entry.file.name}
                  </p>
                  <p className="text-xs text-gray-500">{formatFileSize(entry.file.size)}</p>
                </div>
                <Input
                  placeholder="e.g. January 2024"
                  value={entry.periodLabel}
                  onChange={(e) => updatePeriodLabel(entry.id, e.target.value)}
                  className="w-36 h-8 text-xs"
                />
                <button
                  onClick={() => removeFile(entry.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors shrink-0"
                  aria-label="Remove file"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Info box */}
      <div className="flex gap-3 bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
        <div className="text-sm text-blue-800">
          <p className="font-medium mb-1">What happens next</p>
          <p>
            We extract text from your PDFs and send it to Claude AI for analysis.
            The audit typically takes 1–3 minutes. You&apos;ll get an email when it&apos;s done.
          </p>
        </div>
      </div>

      {/* Progress */}
      {isProcessing && (
        <Card className="mb-6">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <Loader2 className="h-5 w-5 text-emerald-600 animate-spin shrink-0" />
              <p className="text-sm font-medium text-gray-900">{statusMessage}</p>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-gray-500 mt-2">This may take 1–3 minutes</p>
          </CardContent>
        </Card>
      )}

      {phase === "done" && (
        <Card className="mb-6 border-emerald-200 bg-emerald-50">
          <CardContent className="p-5 flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-emerald-600" />
            <p className="text-sm font-medium text-emerald-800">Analysis complete! Opening your report…</p>
          </CardContent>
        </Card>
      )}

      {phase === "error" && (
        <Card className="mb-6 border-red-200 bg-red-50">
          <CardContent className="p-5 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <p className="text-sm text-red-800">{statusMessage}</p>
          </CardContent>
        </Card>
      )}

      {/* Submit */}
      <Button
        onClick={handleSubmit}
        disabled={files.length === 0 || isProcessing || phase === "done"}
        className="w-full bg-emerald-600 hover:bg-emerald-700"
        size="lg"
      >
        {isProcessing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {phase === "uploading" ? "Uploading…" : "Analyzing…"}
          </>
        ) : phase === "done" ? (
          <>
            <CheckCircle className="h-4 w-4" />
            Done!
          </>
        ) : (
          <>
            <Upload className="h-4 w-4" />
            Start Audit ({files.length} file{files.length !== 1 ? "s" : ""})
          </>
        )}
      </Button>
    </div>
  );
}
