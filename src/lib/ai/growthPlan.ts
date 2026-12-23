import { postAiJson } from "@/lib/ai/fetchAi";
import { formatMonth } from "@/lib/months";
import { averageScore } from "@/lib/scores";
import type { GrowthFocusArea, GrowthPlan, Review } from "@/types";

function parseDimension(value: unknown): GrowthFocusArea["dimension"] | null {
  switch (value) {
    case "Output quality":
    case "Attendance":
    case "Teamwork":
    case "Consistency":
      return value;
    default:
      return null;
  }
}

function parsePriority(value: unknown): GrowthFocusArea["priority"] | null {
  switch (value) {
    case "high":
    case "medium":
    case "maintain":
      return value;
    default:
      return null;
  }
}

function roundOne(value: number): number {
  return Math.round(value * 10) / 10;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function validateFocusArea(raw: unknown): GrowthFocusArea | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const dimension = parseDimension(obj.dimension);
  const priority = parsePriority(obj.priority);

  if (
    dimension === null ||
    priority === null ||
    !isNonEmptyString(obj.evidence) ||
    !isNonEmptyString(obj.goal) ||
    !isNonEmptyString(obj.successMeasure) ||
    !Array.isArray(obj.actions)
  ) {
    return null;
  }

  const actions = obj.actions
    .filter((item): item is string => isNonEmptyString(item))
    .map((item) => item.trim())
    .slice(0, 3);

  if (actions.length < 2) {
    return null;
  }

  return {
    dimension,
    priority,
    evidence: obj.evidence.trim(),
    goal: obj.goal.trim(),
    actions,
    successMeasure: obj.successMeasure.trim(),
  };
}

function validateGrowthPlan(
  data: unknown,
  isLimitedHistory: boolean,
): GrowthPlan | null {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return null;
  }
  const obj = data as Record<string, unknown>;

  if (
    !isNonEmptyString(obj.overallGoal) ||
    !isNonEmptyString(obj.strength) ||
    !isNonEmptyString(obj.nextStep) ||
    !Array.isArray(obj.focusAreas)
  ) {
    return null;
  }

  const focusAreas = obj.focusAreas
    .map(validateFocusArea)
    .filter((item): item is GrowthFocusArea => item !== null)
    .slice(0, 2);

  if (focusAreas.length === 0) {
    return null;
  }

  return {
    overallGoal: obj.overallGoal.trim(),
    strength: obj.strength.trim(),
    focusAreas,
    nextStep: obj.nextStep.trim(),
    isLimitedHistory,
  };
}

export async function generateGrowthPlan(
  employeeName: string,
  reviews: Review[],
): Promise<GrowthPlan> {
  if (reviews.length === 0) {
    throw new Error("No reviews available.");
  }

  const recent = [...reviews]
    .sort((a, b) => b.reviewMonth.localeCompare(a.reviewMonth))
    .slice(0, 3);
  const latest = recent[0];
  const oldest = recent[recent.length - 1];
  if (!latest || !oldest) {
    throw new Error("No reviews available.");
  }

  const isLimitedHistory = recent.length === 1;
  const count = recent.length;
  const avgOutput = roundOne(
    recent.reduce((sum, r) => sum + r.outputQuality, 0) / count,
  );
  const avgAttendance = roundOne(
    recent.reduce((sum, r) => sum + r.attendance, 0) / count,
  );
  const avgTeamwork = roundOne(
    recent.reduce((sum, r) => sum + r.teamwork, 0) / count,
  );
  const overallAvg = roundOne(
    recent.reduce((sum, r) => sum + averageScore(r), 0) / count,
  );

  const stats = {
    reviewCountUsed: count,
    isLimitedHistory,
    latestMonth: formatMonth(latest.reviewMonth),
    earliestMonth: formatMonth(oldest.reviewMonth),
    latestAverage: averageScore(latest),
    periodAverage: overallAvg,
    dimensions: {
      outputQuality: {
        latest: latest.outputQuality,
        average: avgOutput,
        change: count >= 2 ? latest.outputQuality - oldest.outputQuality : null,
      },
      attendance: {
        latest: latest.attendance,
        average: avgAttendance,
        change: count >= 2 ? latest.attendance - oldest.attendance : null,
      },
      teamwork: {
        latest: latest.teamwork,
        average: avgTeamwork,
        change: count >= 2 ? latest.teamwork - oldest.teamwork : null,
      },
    },
  };

  const snippets = recent.map((review) => ({
    month: formatMonth(review.reviewMonth),
    outputQuality: review.outputQuality,
    attendance: review.attendance,
    teamwork: review.teamwork,
    comment: review.comment,
  }));

  return postAiJson(
    "/api/ai/growth-plan",
    { employeeName, stats, reviews: snippets },
    (data) => validateGrowthPlan(data, isLimitedHistory),
  );
}
