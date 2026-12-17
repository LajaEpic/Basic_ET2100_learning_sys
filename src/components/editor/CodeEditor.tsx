"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import Editor, { type BeforeMount, type OnMount } from "@monaco-editor/react";
import type * as MonacoNS from "monaco-editor";

export interface EditorDiagnostic {
  line: number;
  column?: number;
  message: string;
  severity?: "error" | "warning";
}

export interface LockedRange {
  startLine: number;
  endLine: number;
}

export interface CodeEditorHandle {
  jumpToLine: (line: number, column?: number) => void;
  focus: () => void;
}

export interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRun?: () => void;
  onSubmit?: () => void;
  highlightedLine?: number | null;
  lockedRanges?: LockedRange[];
  enforceEditMarkers?: boolean;
  onLockedEditAttempt?: () => void;
  diagnostics?: EditorDiagnostic[];
  readOnly?: boolean;
}

export function computeEditableRangesFromMarkers(code: string): LockedRange[] {
  const lines = code.split(/\r?\n/);
  const editableSpans: LockedRange[] = [];
  let currentStart: number | null = null;

  for (let i = 0; i < lines.length; i += 1) {
    const lineNum = i + 1;
    const text = lines[i];
    if (text.includes("// [EDIT_START]")) {
      currentStart = lineNum + 1;
    } else if (text.includes("// [EDIT_END]") && currentStart !== null) {
      if (lineNum - 1 >= currentStart) {
        editableSpans.push({ startLine: currentStart, endLine: lineNum - 1 });
      } else {
        editableSpans.push({ startLine: lineNum, endLine: lineNum });
      }
      currentStart = null;
    }
  }

  return editableSpans;
}

export function computeMarkerLines(code: string): number[] {
  const lines = code.split(/\r?\n/);
  const markers: number[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (
      lines[i].includes("// [EDIT_START]") ||
      lines[i].includes("// [EDIT_END]")
    ) {
      markers.push(i + 1);
    }
  }
  return markers;
}

/**
 * Tìm vùng // [EDIT_START] ... // [EDIT_END] và trả về các khoảng dòng bị khóa nằm ngoài vùng đó.
 */
export function computeLockedRangesFromMarkers(code: string): LockedRange[] {
  const lines = code.split(/\r?\n/);
  const editableSpans = computeEditableRangesFromMarkers(code);

  if (editableSpans.length === 0) {
    return [];
  }

  const locked: LockedRange[] = [];
  let cursor = 1;
  for (const span of editableSpans) {
    if (cursor < span.startLine) {
      locked.push({ startLine: cursor, endLine: span.startLine - 1 });
    }
    cursor = Math.max(cursor, span.endLine + 1);
  }
  if (cursor <= lines.length) {
    locked.push({ startLine: cursor, endLine: lines.length });
  }
  return locked;
}

function isRangeOverlappingLocked(
  startLine: number,
  endLine: number,
  lockedRanges: LockedRange[]
): boolean {
  return lockedRanges.some(
    (lock) => startLine <= lock.endLine && endLine >= lock.startLine
  );
}

export const CodeEditor = forwardRef<CodeEditorHandle, CodeEditorProps>(
  function CodeEditor(
    {
      value,
      onChange,
      onRun,
      onSubmit,
      highlightedLine = null,
      lockedRanges,
      enforceEditMarkers = false,
      onLockedEditAttempt,
      diagnostics = [],
      readOnly = false,
    },
    ref
  ) {
    const [editorReady, setEditorReady] = useState(false);

    const editorRef = useRef<MonacoNS.editor.IStandaloneCodeEditor | null>(null);
    const monacoRef = useRef<typeof MonacoNS | null>(null);
    const highlightDecorationIdsRef = useRef<string[]>([]);
    const lockCollectionRef =
      useRef<MonacoNS.editor.IEditorDecorationsCollection | null>(null);

    const onRunRef = useRef(onRun);
    const onSubmitRef = useRef(onSubmit);
    const onChangeRef = useRef(onChange);
    const onLockedEditAttemptRef = useRef(onLockedEditAttempt);
    const isExternalSyncRef = useRef(false);
    const isRevertingLockRef = useRef(false);

    useEffect(() => {
      onRunRef.current = onRun;
    }, [onRun]);

    useEffect(() => {
      onSubmitRef.current = onSubmit;
    }, [onSubmit]);

    useEffect(() => {
      onChangeRef.current = onChange;
    }, [onChange]);

    useEffect(() => {
      onLockedEditAttemptRef.current = onLockedEditAttempt;
    }, [onLockedEditAttempt]);

    const effectiveLockedRanges = useMemo(() => {
      if (lockedRanges && lockedRanges.length > 0) {
        return lockedRanges;
      }
      if (enforceEditMarkers) {
        return computeLockedRangesFromMarkers(value);
      }
      return [];
    }, [lockedRanges, enforceEditMarkers, value]);

    const effectiveEditableRanges = useMemo(() => {
      if (!enforceEditMarkers || (lockedRanges && lockedRanges.length > 0)) {
        return [];
      }
      return computeEditableRangesFromMarkers(value);
    }, [lockedRanges, enforceEditMarkers, value]);

    const effectiveMarkerLines = useMemo(() => {
      if (!enforceEditMarkers || (lockedRanges && lockedRanges.length > 0)) {
        return [];
      }
      return computeMarkerLines(value);
    }, [lockedRanges, enforceEditMarkers, value]);

    const effectiveLockedRangesRef = useRef<LockedRange[]>(effectiveLockedRanges);
    useEffect(() => {
      effectiveLockedRangesRef.current = effectiveLockedRanges;
    }, [effectiveLockedRanges]);

    useImperativeHandle(
      ref,
      () => ({
        jumpToLine: (line: number, column = 1) => {
          const editor = editorRef.current;
          if (!editor) return;
          const model = editor.getModel();
          const maxLine = model ? model.getLineCount() : 1;
          const safeLine = Math.max(1, Math.min(line, maxLine));
          const safeCol = Math.max(1, column);
          editor.revealLineInCenter(safeLine);
          editor.setPosition({ lineNumber: safeLine, column: safeCol });
          editor.focus();
        },
        focus: () => {
          editorRef.current?.focus();
        },
      }),
      []
    );

    const handleBeforeMount: BeforeMount = (monaco) => {
      monaco.editor.defineTheme("et2100-dark", {
        base: "vs-dark",
        inherit: true,
        rules: [
          { token: "comment", foreground: "8B949E", fontStyle: "italic" },
          { token: "keyword", foreground: "FF7B72" },
          { token: "string", foreground: "A5D6FF" },
          { token: "number", foreground: "79C0FF" },
          { token: "type", foreground: "FFA657" },
        ],
        colors: {
          "editor.background": "#0D1117",
          "editor.foreground": "#E6EDF3",
          "editor.lineHighlightBackground": "#161B22",
          "editor.lineHighlightBorder": "#30363D55",
          "editorLineNumber.foreground": "#6E7681",
          "editorLineNumber.activeForeground": "#E6EDF3",
          "editorGutter.background": "#0D1117",
          "editorCursor.foreground": "#38BDF8",
          "editor.selectionBackground": "#1F6FEB44",
          "editor.inactiveSelectionBackground": "#1F6FEB22",
          "editorWidget.background": "#161B22",
          "editorWidget.border": "#30363D",
          "editorIndentGuide.background1": "#21262D",
          "editorIndentGuide.activeBackground1": "#30363D",
        },
      });
    };

    const handleMount: OnMount = (editor, monaco) => {
      editorRef.current = editor;
      monacoRef.current = monaco as unknown as typeof MonacoNS;
      highlightDecorationIdsRef.current = [];
      lockCollectionRef.current = editor.createDecorationsCollection([]);

      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
        onRunRef.current?.();
      });

      editor.addCommand(
        monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter,
        () => {
          onSubmitRef.current?.();
        }
      );

      editor.onDidChangeModelContent((event) => {
        if (isExternalSyncRef.current || isRevertingLockRef.current) {
          return;
        }

        const currentLocks = effectiveLockedRangesRef.current;
        if (currentLocks.length > 0 && !event.isFlush) {
          const touchesLocked = event.changes.some((change) => {
            const start = change.range.startLineNumber;
            const end = change.range.endLineNumber;
            return isRangeOverlappingLocked(start, end, currentLocks);
          });

          if (touchesLocked) {
            isRevertingLockRef.current = true;
            try {
              editor.trigger("et2100-lock", "undo", null);
              onLockedEditAttemptRef.current?.();
            } finally {
              isRevertingLockRef.current = false;
            }
            return;
          }
        }

        const model = editor.getModel();
        if (model) {
          onChangeRef.current(model.getValue());
        }
      });

      setEditorReady(true);
    };

    // Đồng bộ prop value vào Monaco khi đổi bài hoặc nạp code từ bên ngoài
    useEffect(() => {
      if (!editorReady) return;
      const editor = editorRef.current;
      const model = editor?.getModel();
      if (!editor || !model) return;
      if (model.getValue() === value) return;

      isExternalSyncRef.current = true;
      try {
        model.setValue(value);
      } finally {
        isExternalSyncRef.current = false;
      }
    }, [editorReady, value]);

    // Highlight dòng đang chạy (cho Phiên 5 Visual Code)
    useEffect(() => {
      if (!editorReady) return;
      const editor = editorRef.current;
      const model = editor?.getModel();
      if (!editor || !model) return;

      if (
        typeof highlightedLine === "number" &&
        highlightedLine >= 1 &&
        highlightedLine <= model.getLineCount()
      ) {
        highlightDecorationIdsRef.current = editor.deltaDecorations(
          highlightDecorationIdsRef.current,
          [
            {
              range: {
                startLineNumber: highlightedLine,
                startColumn: 1,
                endLineNumber: highlightedLine,
                endColumn: 1,
              },
              options: {
                isWholeLine: true,
                className: "et2100-highlighted-line",
                glyphMarginClassName: "et2100-debug-glyph",
                glyphMarginHoverMessage: {
                  value: `Đang thực thi dòng ${highlightedLine}`,
                },
              },
            },
          ]
        );
        editor.revealLineInCenterIfOutsideViewport(highlightedLine);
      } else {
        highlightDecorationIdsRef.current = editor.deltaDecorations(
          highlightDecorationIdsRef.current,
          []
        );
      }
    }, [editorReady, highlightedLine]);

    // Tô mờ các dòng bị khóa và highlight tinh tế vùng được phép điền (Cấp 1: Điền khuyết)
    useEffect(() => {
      if (!editorReady) return;
      const editor = editorRef.current;
      const collection = lockCollectionRef.current;
      const model = editor?.getModel();
      if (!editor || !collection || !model) return;

      const maxLine = model.getLineCount();
      const markerSet = new Set(effectiveMarkerLines);

      const lockedDecorations = effectiveLockedRanges
        .filter((r) => r.startLine <= maxLine && r.endLine >= 1)
        .map((r) => ({
          range: {
            startLineNumber: Math.max(1, r.startLine),
            startColumn: 1,
            endLineNumber: Math.min(maxLine, r.endLine),
            endColumn: 1,
          },
          options: {
            isWholeLine: true,
            className: "et2100-locked-line",
          },
        }));

      const markerDecorations = effectiveMarkerLines
        .filter((line) => line >= 1 && line <= maxLine)
        .map((line) => ({
          range: {
            startLineNumber: line,
            startColumn: 1,
            endLineNumber: line,
            endColumn: 1,
          },
          options: {
            isWholeLine: true,
            className: "et2100-marker-line",
          },
        }));

      const editableDecorations = effectiveEditableRanges
        .filter((r) => r.startLine <= maxLine && r.endLine >= 1 && !markerSet.has(r.startLine))
        .map((r) => ({
          range: {
            startLineNumber: Math.max(1, r.startLine),
            startColumn: 1,
            endLineNumber: Math.min(maxLine, r.endLine),
            endColumn: 1,
          },
          options: {
            isWholeLine: true,
            className: "et2100-editable-line",
          },
        }));

      collection.set([
        ...lockedDecorations,
        ...markerDecorations,
        ...editableDecorations,
      ]);
    }, [
      editorReady,
      effectiveLockedRanges,
      effectiveEditableRanges,
      effectiveMarkerLines,
      value,
    ]);

    // Gắn squiggly red markers cho lỗi biên dịch C++
    useEffect(() => {
      if (!editorReady) return;
      const editor = editorRef.current;
      const monaco = monacoRef.current;
      const model = editor?.getModel();
      if (!editor || !monaco || !model) return;

      const lineCount = model.getLineCount();
      const markers: MonacoNS.editor.IMarkerData[] = diagnostics.map((diag) => {
        const safeLine = Math.max(1, Math.min(diag.line, lineCount));
        const maxCol = model.getLineMaxColumn(safeLine);
        const startCol = Math.max(
          1,
          Math.min(diag.column ?? 1, Math.max(1, maxCol - 1))
        );
        return {
          severity:
            diag.severity === "warning"
              ? monaco.MarkerSeverity.Warning
              : monaco.MarkerSeverity.Error,
          startLineNumber: safeLine,
          startColumn: startCol,
          endLineNumber: safeLine,
          endColumn: Math.max(startCol + 1, maxCol),
          message: diag.message,
          source: "g++",
        };
      });

      monaco.editor.setModelMarkers(model, "et2100-cpp-compiler", markers);
    }, [editorReady, diagnostics]);

    return (
      <div className="h-full w-full bg-[#0D1117]">
        <Editor
          height="100%"
          defaultLanguage="cpp"
          defaultValue={value}
          theme="et2100-dark"
          beforeMount={handleBeforeMount}
          onMount={handleMount}
          loading={
            <div className="h-full w-full bg-[#0D1117] flex items-center justify-center text-xs font-mono text-[#8B949E]">
              Đang tải Monaco C++ Editor...
            </div>
          }
          options={{
            minimap: { enabled: false },
            glyphMargin: true,
            fontSize: 13,
            fontFamily: "var(--font-mono), Consolas, monospace",
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            insertSpaces: true,
            padding: { top: 10 },
            readOnly,
            renderLineHighlight: "all",
            cursorBlinking: "smooth",
            fixedOverflowWidgets: true,
          }}
        />
      </div>
    );
  }
);
