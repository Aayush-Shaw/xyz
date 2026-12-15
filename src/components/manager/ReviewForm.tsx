"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { ConsistencyWarning } from "@/components/manager/ConsistencyWarning";
import { FeedbackCoachPanel } from "@/components/manager/FeedbackCoachPanel";
import { Button } from "@/components/ui/Button";
import { ScoreSelector } from "@/components/ui/ScoreSelector";
import { Textarea } from "@/components/ui/Textarea";
import { checkConsistency } from "@/lib/ai/consistencyCheck";
import { DuplicateReviewError } from "@/lib/data/errors";
import { createReview } from "@/lib/data/reviews";
import type { Score, User } from "@/types";

type Props = {
  employee: User;
  month: string;
  managerId: number;
  onCancel: () => void;
  onSaved: (employeeName: string) => void;
};

type ScoreField = "outputQuality" | "attendance" | "teamwork";
type ScoresState = Record<ScoreField, Score | null>;
type FieldErrors = Partial<Record<ScoreField | "comment", string>>;

const SCORE_DIMENSIONS: Array<{ key: ScoreField; label: string }> = [
  { key: "outputQuality", label: "Output quality" },
  { key: "attendance", label: "Attendance" },
  { key: "teamwork", label: "Teamwork" },
];

export function ReviewForm({
  employee,
  month,
  managerId,
  onCancel,
  onSaved,
}: Props) {
  const [scores, setScores] = useState<ScoresState>({
    outputQuality: null,
    attendance: null,
    teamwork: null,
  });
  const [comment, setComment] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [consistencyWarning, setConsistencyWarning] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function saveValidatedReview(
    outputQuality: Score,
    attendance: Score,
    teamwork: Score,
    trimmedComment: string,
  ) {
    setIsSaving(true);
    setSubmitError(null);

    try {
      await createReview({
        employeeId: employee.id,
        managerId,
        reviewMonth: month,
        outputQuality,
        attendance,
        teamwork,
        comment: trimmedComment,
      });
      onSaved(employee.name);
    } catch (err: unknown) {
      if (err instanceof DuplicateReviewError) {
        setSubmitError(
          "A review for this employee and month already exists. Close and reload to view it.",
        );
      } else {
        setSubmitError("Couldn't save review. Try again.");
      }
      setIsSaving(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) {
      return;
    }
    const trimmedComment = comment.trim();
    const errors: FieldErrors = {};

    for (const dim of SCORE_DIMENSIONS) {
      if (scores[dim.key] === null) {
        errors[dim.key] = "Select a score from 1 to 5.";
      }
    }
    if (trimmedComment.length < 10) {
      errors.comment = "Write at least 10 characters.";
    } else if (trimmedComment.length > 500) {
      errors.comment = "Keep comment within 500 characters.";
    }

    const { outputQuality, attendance, teamwork } = scores;
    if (
      Object.keys(errors).length > 0 ||
      outputQuality === null ||
      attendance === null ||
      teamwork === null
    ) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setIsSaving(true);

    try {
      const check = await checkConsistency({
        outputQuality,
        attendance,
        teamwork,
        comment: trimmedComment,
      });
      if (!check.isConsistent && check.message) {
        setConsistencyWarning(check.message);
        setIsSaving(false);
        return;
      }
    } catch {
      // Fail soft if the consistency check errors so saving is never blocked.
    }

    await saveValidatedReview(outputQuality, attendance, teamwork, trimmedComment);
  }

  function handleSaveAnyway() {
    if (isSaving) {
      return;
    }
    const { outputQuality, attendance, teamwork } = scores;
    if (outputQuality === null || attendance === null || teamwork === null) {
      return;
    }
    void saveValidatedReview(outputQuality, attendance, teamwork, comment.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {SCORE_DIMENSIONS.map((dim) => (
        <ScoreSelector
          key={dim.key}
          label={dim.label}
          value={scores[dim.key]}
          disabled={isSaving}
          error={fieldErrors[dim.key]}
          onChange={(score) => {
            setScores((prev) => ({ ...prev, [dim.key]: score }));
            setConsistencyWarning(null);
            setFieldErrors((prev) => ({ ...prev, [dim.key]: undefined }));
          }}
        />
      ))}

      <Textarea
        label="Comment"
        labelRight={
          <span className="text-xs tabular-nums text-muted">
            {comment.length} / 500
          </span>
        }
        placeholder="Specific feedback on output, habits, and next month's focus"
        maxLength={500}
        disabled={isSaving}
        value={comment}
        error={fieldErrors.comment}
        onChange={(event) => {
          setComment(event.target.value);
          setConsistencyWarning(null);
          if (fieldErrors.comment) {
            setFieldErrors((prev) => ({ ...prev, comment: undefined }));
          }
        }}
      />

      <FeedbackCoachPanel
        employeeName={employee.name}
        outputQuality={scores.outputQuality}
        attendance={scores.attendance}
        teamwork={scores.teamwork}
        comment={comment}
        isFormBusy={isSaving}
        onUseComment={(text) => {
          setComment(text);
          setConsistencyWarning(null);
          setFieldErrors((prev) => ({ ...prev, comment: undefined }));
        }}
      />

      {consistencyWarning ? (
        <ConsistencyWarning
          message={consistencyWarning}
          isSaving={isSaving}
          onEdit={() => setConsistencyWarning(null)}
          onSaveAnyway={handleSaveAnyway}
        />
      ) : null}

      {submitError ? (
        <p
          role="alert"
          className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger"
        >
          {submitError}
        </p>
      ) : null}

      {!consistencyWarning ? (
        <div className="grid grid-cols-2 gap-2 pt-1 md:flex md:justify-end">
          <Button variant="secondary" disabled={isSaving} onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSaving}>
            Save review
          </Button>
        </div>
      ) : null}
    </form>
  );
}
